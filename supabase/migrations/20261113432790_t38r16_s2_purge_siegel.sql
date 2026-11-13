-- =============================================================================
-- 20261113432380 (A.mig …mzgu) · T38/R16 · R2 — LA RÉTENTION S2 NE CASSE PLUS LA CHAÎNE (relecture M2.chef-serveur-2 …g7x0 ; porteur M1.ba-19, M1 05:58Z)
--   s2_aufbewahrung_purgen (20261103180320, posée) détache et supprime les partitions d'event_log de plus de
--   6 mois et efface les lignes trop vieilles de la partition par défaut. audit_kette (431110) gardait les
--   maillons de ces événements : audit_kette_pruefen rendait « fehlt » (depuis R10) ou « reprise » (sceau de
--   432340) — un faux bruch chaque mois, dès db:pflichten EIN.
-- ① audit_kette accepte art = 'purge' (contrainte refaite ; aucune ligne mise à jour, la garde « nur anhängen » reste).
-- ② UN SCEAU, DEUX CAUSES : reprise (T25, 432340) et purge (S2) écrivent un maillon qui scelle l'event_log restant :
--    sha256(« <tête> | nombre | empreintes des événements, dans l'ordre (id, am) »), sur les événements d'id ≤ event_id
--    qui n'ont PAS de maillon « ereignis » écrit après le sceau (un événement dont la transaction a fini après le
--    sceau garde son propre maillon : pas de faux bruch). Tête : « T25-REPRISE|<sicherung_id> » (inchangée, 432340) ou
--    « S2-PURGE|<limite en µs UTC> ». Le maillon purge porte la limite dans event_am.
-- ③ s2_aufbewahrung_purgen : create or replace, corps de 180320 À L'IDENTIQUE, plus le bloc « T38/R16 R2 » (sceau
--    seulement si des événements sont partis, et si db:pflichten est EIN ou si la chaîne a des maillons). Droits : les
--    mêmes (ni public, ni anon, ni authenticated, ni service_role ; cron).
-- ④ audit_kette_pruefen : toute la chaîne (« kette ») ; le contenu à partir du DERNIER sceau (grund = son art :
--    « reprise » ou « purge ») ; après lui, comme avant (« fehlt », « inhalt »).
-- ⑤ audit_kette_reprise_inhalt(uuid, bigint) (432340) : même résultat à l'écriture, réécrit sur le sceau commun.
-- 432340 n'est pas modifiée. 180320 et 431110 ne sont pas réécrites.
-- ROLLBACK (sans DELETE) : rejouer 20261103180320 (s2_aufbewahrung_purgen) puis 20261113432340 (audit_kette_pruefen,
--    audit_kette_reprise_inhalt) ; la contrainte reste (une ligne « purge » ne se retire pas : ajout seul).
-- Banc : src/__tests__/t38-1112/t38r16-s2-purge-siegel-pglite.test.js
-- =============================================================================

-- ① art « purge »
do $$ begin
  if exists (select 1 from pg_constraint where conname = 'audit_kette_art_check' and conrelid = 'public.audit_kette'::regclass) then
    alter table public.audit_kette drop constraint audit_kette_art_check;
  end if;
  alter table public.audit_kette add constraint audit_kette_art_check check (
    (art = 'ereignis' and sicherung_id is null) or (art = 'reprise' and sicherung_id is not null) or (art = 'purge' and sicherung_id is null));
end $$;
comment on column public.audit_kette.art is 'ereignis = ein Glied je event_log-Zeile ; reprise = eine Wiederherstellung (T25, nennt die Sicherung) ; purge = die Aufbewahrung S2 (event_am = Grenze). reprise und purge versiegeln das verbleibende event_log (T38/R16).';

-- ② le sceau commun
create or replace function public.audit_kette_siegel_inhalt(p_kopf text, p_bis_id bigint, p_nach_seq bigint)
returns text
language sql
stable
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
  select encode(extensions.digest(convert_to(
           p_kopf || '|' || count(*)::text || '|'
           || coalesce(string_agg(public.audit_kette_inhalt(to_jsonb(e)), ',' order by e.id, e.am), ''),
         'UTF8'), 'sha256'), 'hex')
    from public.event_log e
   where e.id <= p_bis_id
     and not exists (select 1 from public.audit_kette k
                      where k.seq > p_nach_seq and k.art = 'ereignis' and k.event_id = e.id and k.event_am = e.am)
$$;
revoke all on function public.audit_kette_siegel_inhalt(text, bigint, bigint) from public, anon, authenticated;

create or replace function public.audit_kette_purge_kopf(p_grenze timestamptz)
returns text
language sql
immutable
set search_path = public, pg_temp
as $$ select 'S2-PURGE|' || floor(extract(epoch from p_grenze) * 1000000)::bigint::text $$;
revoke all on function public.audit_kette_purge_kopf(timestamptz) from public, anon, authenticated;

-- ⑤ la reprise de 432340 sur le sceau commun (à l'écriture, aucun maillon n'est après : même empreinte)
create or replace function public.audit_kette_reprise_inhalt(p_sicherung_id uuid, p_bis_id bigint)
returns text
language sql
stable
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
  select public.audit_kette_siegel_inhalt('T25-REPRISE|' || p_sicherung_id::text, p_bis_id,
           coalesce((select max(seq) from public.audit_kette), 0))
$$;
revoke all on function public.audit_kette_reprise_inhalt(uuid, bigint) from public, anon, authenticated;

-- ④ le contrôle
create or replace function public.audit_kette_pruefen()
returns table (geprueft bigint, bruch_seq bigint, bruch_event_id bigint, grund text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
set timezone = 'UTC'
as $$
declare
  k        record;
  v_vorher text := 'T38-R10-ANFANG';
  v_n      bigint := 0;
  v_zeile  jsonb;
  v_siegel bigint;
  v_kopf   text;
begin
  if auth.uid() is not null and not public.authorize('verlauf.select') then
    raise exception 'audit_kette_pruefen: verlauf.select fehlt' using errcode = '42501';
  end if;
  select max(seq) into v_siegel from public.audit_kette where art in ('reprise', 'purge');
  for k in select * from public.audit_kette order by seq loop
    v_n := v_n + 1;
    if k.vorher_hash <> v_vorher or k.hash <> public.audit_kette_glied(k.vorher_hash, k.inhalt_hash, k.event_id, k.event_am) then
      return query select v_n, k.seq, k.event_id, 'kette'::text; return;
    end if;
    if v_siegel is not null and k.seq < v_siegel then
      null;   -- avant le dernier sceau : restauration ou rétention ont remplacé ou retiré ces événements (le sceau le nomme)
    elsif k.art in ('reprise', 'purge') then
      v_kopf := case k.art when 'reprise' then 'T25-REPRISE|' || k.sicherung_id::text else public.audit_kette_purge_kopf(k.event_am) end;
      if public.audit_kette_siegel_inhalt(v_kopf, k.event_id, k.seq) <> k.inhalt_hash then
        return query select v_n, k.seq, k.event_id, k.art; return;
      end if;
    else
      select to_jsonb(e) into v_zeile from public.event_log e where e.id = k.event_id and e.am = k.event_am;
      if v_zeile is null then
        return query select v_n, k.seq, k.event_id, 'fehlt'::text; return;
      end if;
      if public.audit_kette_inhalt(v_zeile) <> k.inhalt_hash then
        return query select v_n, k.seq, k.event_id, 'inhalt'::text; return;
      end if;
    end if;
    v_vorher := k.hash;
  end loop;
  return query select v_n, null::bigint, null::bigint, null::text;
end $$;
revoke all on function public.audit_kette_pruefen() from public, anon;
grant execute on function public.audit_kette_pruefen() to authenticated, service_role;
comment on function public.audit_kette_pruefen() is
  'T38 R10 (12.11.2026) + T38/R16 (13.11.2026) : rechnet die ganze Hash-Kette nach ; den Inhalt ab dem letzten Siegel (reprise : Wiederherstellung T25 ; purge : Aufbewahrung S2). Erster Bruch (kette / fehlt / inhalt / reprise / purge) oder bruch_seq = null. Nur Zahlen.';

-- ③ S2 : le corps de 180320, plus le sceau
create or replace function public.s2_aufbewahrung_purgen(p_anwenden boolean default true,
                                                         p_stichtag timestamptz default now())
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_grenze timestamptz := p_stichtag - interval '6 months';
  r record;
  v_bis timestamptz;
  v_tag date;
  v_n bigint;
  v_partitionen jsonb := '[]';
  v_tabellen jsonb := '[]';
  v_ohne_datum jsonb := '[]';
  v_default bigint := 0;
  v_notif bigint := 0;
  v_aus jsonb;
  v_vorher text; v_inhalt text; v_bis_id bigint; v_siegel_nach bigint;   -- T38/R16 R2
begin
  -- event_log : ganze Partitionen
  for r in
    select c.oid, c.relname, pg_get_expr(c.relpartbound, c.oid) grenze
      from pg_inherits i join pg_class c on c.oid = i.inhrelid
     where i.inhparent = 'public.event_log'::regclass
     order by c.relname
  loop
    if r.grenze = 'DEFAULT' then
      if p_anwenden then
        execute format('delete from public.%I where am < $1', r.relname) using v_grenze;
        get diagnostics v_default = row_count;
      else
        execute format('select count(*) from public.%I where am < $1', r.relname) into v_default using v_grenze;
      end if;
      continue;
    end if;
    v_bis := (substring(r.grenze from 'TO \(''([^'']+)''\)'))::timestamptz;
    if v_bis is not null and v_bis <= v_grenze then
      execute format('select count(*) from public.%I', r.relname) into v_n;
      v_partitionen := v_partitionen || jsonb_build_object('partition', r.relname, 'bis', v_bis, 'zeilen', v_n);
      if p_anwenden then
        execute format('alter table public.event_log detach partition public.%I', r.relname);
        execute format('drop table public.%I', r.relname);
      end if;
    end if;
  end loop;

  -- notifications
  if p_anwenden then
    delete from public.notifications where created_at < v_grenze;
    get diagnostics v_notif = row_count;
  else
    select count(*) into v_notif from public.notifications where created_at < v_grenze;
  end if;

  -- interne Sicherungen : nur mit Datum im Namen
  for r in
    select n.nspname s, c.relname t, substring(c.relname from '_(20[0-9]{6})(?:_|$)') d
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname in ('s0x_sicherung', 'sicherung', 'befaehigung_sicherung')
       and c.relkind in ('r', 'p') and not c.relispartition
     order by 1, 2
  loop
    if r.d is null then
      v_ohne_datum := v_ohne_datum || to_jsonb(r.s || '.' || r.t);
      continue;
    end if;
    begin
      v_tag := to_date(r.d, 'YYYYMMDD');
    exception when others then
      v_ohne_datum := v_ohne_datum || to_jsonb(r.s || '.' || r.t);
      continue;
    end;
    if v_tag < v_grenze::date then
      v_tabellen := v_tabellen || to_jsonb(r.s || '.' || r.t);
      if p_anwenden then
        execute format('drop table %I.%I', r.s, r.t);
      end if;
    end if;
  end loop;

  v_aus := jsonb_build_object('angewendet', p_anwenden, 'grenze', v_grenze,
    'event_log_partitionen', v_partitionen, 'event_log_default_zeilen', v_default,
    'notifications', v_notif, 'sicherungen', v_tabellen, 'sicherungen_ohne_datum', v_ohne_datum);

  -- T38/R16 R2 : des événements ont quitté event_log → un maillon « purge » nomme la limite et scelle le reste
  if p_anwenden and (jsonb_array_length(v_partitionen) > 0 or v_default > 0)
     and (public.db_pflichten_an() or exists (select 1 from public.audit_kette)) then
    perform pg_advisory_xact_lock(hashtext('t38_r10_audit_kette'));
    select k.hash, k.seq into v_vorher, v_siegel_nach from public.audit_kette k order by k.seq desc limit 1;
    v_vorher := coalesce(v_vorher, 'T38-R10-ANFANG');
    select coalesce(max(e.id), 0) into v_bis_id from public.event_log e;
    v_inhalt := public.audit_kette_siegel_inhalt(public.audit_kette_purge_kopf(v_grenze), v_bis_id, coalesce(v_siegel_nach, 0));
    insert into public.audit_kette (event_id, event_am, inhalt_hash, vorher_hash, hash, art)
    values (v_bis_id, v_grenze, v_inhalt, v_vorher, public.audit_kette_glied(v_vorher, v_inhalt, v_bis_id, v_grenze), 'purge');
  end if;

  if p_anwenden and (jsonb_array_length(v_partitionen) > 0 or v_default > 0 or v_notif > 0
                     or jsonb_array_length(v_tabellen) > 0) then
    insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
    values (now(), 'sicherheit.aufbewahrung', 'system', 'aufbewahrung_purge', 'Server (S2)',
            'Aufbewahrung 6 Monate (Entscheid Inhaber 03.11.2026)', v_aus, false, 's2_aufbewahrung');
  end if;
  return v_aus;
end $$;

revoke all on function public.s2_aufbewahrung_purgen(boolean, timestamptz) from public, anon, authenticated, service_role;
