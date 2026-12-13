-- =============================================================================
-- N5 · 20261213500100 · LA SAUVEGARDE QUOTIDIENNE REVIENT, SANS LE JOURNAL, BORNÉE (Z1, lot N5, 13.12.2026)
-- =============================================================================
-- CONSTAT (serveur-1213.md §1) : `sicherung-taeglich` est éteint (active = false) en prod et en staging ;
--  public.sicherungen ne porte aucune photo `taeglich`. Cause (en-tête de 20261113433820) : event_log dépasse
--  256 Mo en jsonb ; 433820 le photographie en parts, mais chaque quotidienne copierait alors tout le journal
--  (≈ 284 Mo au 15.11, davantage aujourd'hui) et la rétention 7 + 12 (433830) ne libère rien tant que l'export
--  R2 est cassé (le vidage exige la preuve R2). Le job est donc resté éteint.
-- CE QUE FAIT CE FICHIER (additif ; aucune donnée métier lue pour être changée ; AUCUN DELETE ajouté : le seul
--  « delete from » est celui de la restauration de 432340/433820, recopiée à l'identique en ⑤) :
--  ① sicherungen.ausgelassen (text[]) et ausgelassen_grund (jsonb) : les tables qu'une photo n'a pas prises.
--  ② sicherung_tabellen_schreiben_schlank(id) : la photo de toutes les tables de saisie (betrieb, gemischt)
--     SAUF event_log (le journal ; append-only, scellé par audit_kette), dans un BUDGET de 256 Mo de place de
--     tables (pg_table_size, des plus petites aux plus grandes ; réglable au banc par
--     josan.sicherung_schlank_budget). Une table hors budget est nommée dans ausgelassen (« budget »), jamais
--     tronquée. buero_monatsabschluss et lohn_freigaben sont toujours prises (wiederherstellung_pruefen les lit).
--     Chaque table passe par sicherung_tabelle_ablegen (433820 : forme d'avant, ou en parts au-delà de 64 Mo).
--     gewicht_bytes = la place réelle de la photo (somme des pg_column_size des jsonb rangés).
--  ③ sicherung_schlank_rotieren(tag, 7, 2) : VIDE par UPDATE (zeilen = [], anzahl = 0, geleert_am posé, comme
--     sicherung_archiv_leeren) les quotidiennes « schlank » hors rétention : on garde les 7 derniers jours et la
--     première photo du mois courant et du mois précédent ⇒ au plus 9 photos pleines. Ne touche QUE les
--     photos art = taeglich ET ausgelassen non NULL ET jamais prouvées sur R2 : jamais une manuelle, un filet
--     (admin_reset, werksreset), une quotidienne d'avant, ni une photo prouvée sur R2 (celle-là suit la règle du
--     12.11 : 433830 l'archive, sicherung_archiv_leeren la vide après la preuve). Aucune ligne ne disparaît.
--     ÉCART ASSUMÉ (à valider par Z1/la propriétaire) : une photo JAMAIS prouvée sur R2 est vidée sans preuve,
--     sinon le disque (quota 8 Go) se remplit tant que l'export R2 est cassé.
--  ④ sicherung_taeglich(tag) : même signature (cron et Worker sicherung_robot), même rendu (+ bytes,
--     ausgelassen, geleert) ; la photo est « schlank », puis 433830 marque, puis ③ vide.
--  ⑤ wiederherstellung_tabellen : corps de 433820 à l'identique, plus les lignes « N5 20261213500100 » :
--     · une photo VIDÉE (geleert_am) est refusée (23514) AVANT de vider quoi que ce soit — avant ce fichier,
--       restaurer une photo vidée aurait vidé toutes les tables sans rien remettre ;
--     · les tables de sicherungen.ausgelassen ne sont ni vidées ni remises (event_log garde tout son passé).
--  ⑥ le job sicherung-taeglich est rallumé (cron.alter_job ; recréé à 01:17 UTC s'il manque).
-- DROITS : fonctions neuves fermées à public, anon, authenticated ; service_role seul. sicherung_taeglich :
--  service_role et sicherung_robot (inchangé). wiederherstellung_tabellen : droits rejoués à l'identique
--  (authenticated, garde config.write inchangée). RLS : aucune table neuve.
-- REJOUABLE : if not exists / create or replace ; le job déjà allumé reste allumé.
-- RÜCKWEG (0 DELETE) : supabase/rollback/20261213500100_n5_sicherung_schlank_inverse.sql (job éteint comme
--  avant, corps d'avant de sicherung_taeglich et wiederherstellung_tabellen ; colonnes et photos restent).
-- BANC : src/__tests__/n5-serveur-1213/sicherung-schlank-pglite.test.js
-- =============================================================================

-- ① deux colonnes neuves de sicherungen (rien n'est réécrit) -------------------------------------------
alter table public.sicherungen add column if not exists ausgelassen text[];
comment on column public.sicherungen.ausgelassen is
  'N5 20261213500100 : tables que la photo n''a PAS prises (photo « schlank »). NULL = forme d''avant (toutes). '
  'La restauration (wiederherstellung_tabellen) ne vide ni ne remet ces tables : elles gardent leur contenu du jour.';
alter table public.sicherungen add column if not exists ausgelassen_grund jsonb;
comment on column public.sicherungen.ausgelassen_grund is
  'N5 20261213500100 : pourquoi chaque table de ausgelassen manque : {"event_log":"journal","x":"budget"}.';

-- ② la photo « schlank » : toutes les tables de saisie (betrieb, gemischt), SAUF le journal event_log,
--    dans un budget (somme des pg_table_size, des plus petites aux plus grandes). Chaque table passe par
--    sicherung_tabelle_ablegen (433820 : forme d'avant sous 64 Mo, en parts au-delà).
create or replace function public.sicherung_tabellen_schreiben_schlank(p_sicherung_id uuid)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  -- budget sur la place des tables (tas + TOAST, sans index) ; réglable pour le banc
  v_budget  bigint := coalesce(nullif(current_setting('josan.sicherung_schlank_budget', true), '')::bigint, 268435456);
  -- toujours prises : wiederherstellung_pruefen les lit (mois clos, Lohnfreigaben)
  v_immer   constant text[] := array['buero_monatsabschluss', 'lohn_freigaben'];
  -- jamais prises : le journal (plus de 256 Mo en jsonb, cause de l'arrêt du 15.11)
  v_ohne    constant text[] := array['event_log'];
  r record; n bigint; n_tab int := 0; n_zeilen bigint := 0; v_summe bigint := 0;
  v_aus text[] := '{}'; v_grund jsonb := '{}'::jsonb; v_bytes bigint;
begin
  if p_sicherung_id is null then
    raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514';
  end if;
  if v_budget < 1 then v_budget := 268435456; end if;
  for r in
    select k.tabelle, pg_table_size(c.oid) as groesse
      from public.tabellen_klassen k
      join pg_class c on c.relname = k.tabelle
      join pg_namespace ns on ns.oid = c.relnamespace and ns.nspname = 'public'
     where k.klasse in ('betrieb', 'gemischt')
       and c.relkind in ('r','p') and not c.relispartition
     order by (k.tabelle = any (v_immer)) desc, pg_table_size(c.oid), k.tabelle
  loop
    if r.tabelle = any (v_ohne) then
      v_aus := v_aus || r.tabelle; v_grund := v_grund || jsonb_build_object(r.tabelle, 'journal');
      continue;
    end if;
    -- une table partitionnée : pg_table_size du parent vaut 0, on compte ses partitions
    v_bytes := case when (select c2.relkind from pg_class c2 where c2.oid = format('public.%I', r.tabelle)::regclass) = 'p'
                    then coalesce((select sum(pg_table_size(i.inhrelid)) from pg_inherits i
                                    where i.inhparent = format('public.%I', r.tabelle)::regclass), 0)
                    else r.groesse end;
    if not (r.tabelle = any (v_immer)) and v_summe + v_bytes > v_budget then
      v_aus := v_aus || r.tabelle; v_grund := v_grund || jsonb_build_object(r.tabelle, 'budget');
      continue;
    end if;
    v_summe := v_summe + v_bytes;
    n := public.sicherung_tabelle_ablegen(p_sicherung_id, r.tabelle);
    if n = 0 then continue; end if;
    n_tab := n_tab + 1;
    n_zeilen := n_zeilen + n;
  end loop;
  select coalesce(sum(pg_column_size(st.zeilen)), 0)
         + coalesce((select sum(pg_column_size(tz.zeilen)) from public.sicherung_tabellen_teile tz where tz.sicherung_id = p_sicherung_id), 0)
    into v_bytes
    from public.sicherung_tabellen st where st.sicherung_id = p_sicherung_id;
  update public.sicherungen
     set ausgelassen = (select coalesce(array_agg(x order by x), '{}') from unnest(v_aus) x),
         ausgelassen_grund = v_grund,
         gewicht_bytes = v_bytes
   where id = p_sicherung_id;
  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen, 'sicherung_id', p_sicherung_id,
                            'bytes', v_bytes, 'tabellen_bytes', v_summe, 'budget', v_budget,
                            'ausgelassen', v_grund);
end $$;

-- ③ la rotation : vide (UPDATE, jamais DELETE) les photos « schlank » quotidiennes hors rétention.
--    Garde : les p_tage derniers jours ET la première photo de chacun des p_monate derniers mois (mois
--    courant compris). Ne touche QUE art = taeglich, source_key taeglich|…, ausgelassen non NULL (photos
--    « schlank ») : jamais une photo manuelle, un filet (admin_reset, werksreset…) ni une quotidienne
--    d'avant. Les lignes restent (sicherungen, sicherung_tabellen, parts) : zeilen = [], anzahl = 0,
--    geleert_am posé, comme sicherung_archiv_leeren. Aucune donnée métier n'est lue ni écrite.
create or replace function public.sicherung_schlank_rotieren(
  p_tag date default (now() at time zone 'Europe/Berlin')::date, p_tage int default 7, p_monate int default 2)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare n int := 0; r record;
begin
  if p_tag is null or coalesce(p_tage, 0) < 1 or coalesce(p_monate, -1) < 0 then
    raise exception 'Aufbewahrung ungültig (Tage >= 1, Monate >= 0)' using errcode = '22023';
  end if;
  for r in
    with schlank as (
      select s.id, split_part(s.source_key, '|', 2)::date as tag
        from public.sicherungen s
       where s.art::text = 'taeglich' and s.source_key like 'taeglich|%'
         and s.ausgelassen is not null and s.geleert_am is null
         and s.r2_geprueft_am is null          -- prouvée sur R2 : la règle R2 du 12.11 (433830 + sicherung_archiv_leeren)
    ), behalten as (
      select id from schlank where tag > p_tag - p_tage and tag <= p_tag
      union
      select id from (
        select distinct on (date_trunc('month', tag)) id, tag from schlank
         where p_monate > 0 and tag >= (date_trunc('month', p_tag) - make_interval(months => p_monate - 1))::date and tag <= p_tag
         order by date_trunc('month', tag), tag
      ) m
    )
    select s.id from schlank s
     where s.tag <= p_tag and not exists (select 1 from behalten b where b.id = s.id)
     order by s.tag
  loop
    update public.sicherung_tabellen set zeilen = '[]'::jsonb, anzahl = 0 where sicherung_id = r.id;
    update public.sicherung_tabellen_teile set zeilen = '[]'::jsonb, anzahl = 0 where sicherung_id = r.id;
    update public.sicherungen set geleert_am = now(), archiviert_am = coalesce(archiviert_am, now()) where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ④ la photo du jour (cron 01:17 UTC et Worker) : même signature, même rendu (+ clés), photo « schlank »
create or replace function public.sicherung_taeglich(
  p_tag date default (now() at time zone 'Europe/Berlin')::date)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare v_id uuid; v jsonb;
begin
  insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt, source_key, ausgelassen)
  values ('taeglich', 'real', 'cron', 'cron', 'N5 taegliche Sicherung (ohne Journal)', '{}'::jsonb, 'taeglich|' || p_tag::text, '{}')
  on conflict (source_key) do nothing
  returning id into v_id;
  if v_id is null then
    return jsonb_build_object('tag', p_tag, 'uebersprungen', 'schon_vorhanden',
                              'archiviert', public.sicherung_aufbewahrung_markieren(p_tag),
                              'geleert', public.sicherung_schlank_rotieren(p_tag));
  end if;
  v := public.sicherung_tabellen_schreiben_schlank(v_id);
  return v || jsonb_build_object('tag', p_tag, 'archiviert', public.sicherung_aufbewahrung_markieren(p_tag),
                                 'geleert', public.sicherung_schlank_rotieren(p_tag));
end $$;

revoke all on function public.sicherung_tabellen_schreiben_schlank(uuid) from public, anon, authenticated;
revoke all on function public.sicherung_schlank_rotieren(date, int, int) from public, anon, authenticated;
revoke all on function public.sicherung_taeglich(date) from public, anon, authenticated;
grant execute on function public.sicherung_tabellen_schreiben_schlank(uuid) to service_role;
grant execute on function public.sicherung_schlank_rotieren(date, int, int) to service_role;
grant execute on function public.sicherung_taeglich(date) to service_role;
do $r$ begin
  if exists (select 1 from pg_roles where rolname = 'sicherung_robot') then
    execute 'grant execute on function public.sicherung_taeglich(date) to sicherung_robot';
  end if;
end $r$;

-- ⑤ la restauration (corps de 433820 à l'identique, plus les lignes « N5 20261213500100 ») ----------------
create or replace function public.wiederherstellung_tabellen(p_sicherung_id uuid, p_bestaetigt boolean default false)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  r record; k record; n int; spalten text; pruefung jsonb; rest text[]; runde int := 0; fortschritt boolean := true;
  n_tab int := 0; n_zeilen bigint := 0; n_geloescht bigint := 0;
  v_vorher text; v_inhalt text; v_bis bigint; v_am timestamptz; v_reprise bigint;   -- T38/R16
  p record; m int; v_luecke text;                                                   -- 433820
  v_aus text[]; v_geleert timestamptz;                                               -- N5 20261213500100
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;
  -- N5 20261213500100 : une photo VIDÉE par la rotation ne se restaure pas (elle viderait tout sans rien remettre) ;
  -- les tables qu'une photo « schlank » n'a pas prises (sicherungen.ausgelassen) ne sont ni vidées ni remises.
  select s.ausgelassen, s.geleert_am into v_aus, v_geleert from public.sicherungen s where s.id = p_sicherung_id;
  if v_geleert is not null then
    raise exception 'Diese Sicherung wurde geleert (Aufbewahrung) und ist nicht wiederherstellbar' using errcode = '23514';
  end if;
  v_aus := coalesce(v_aus, '{}'::text[]);
  -- 433820 : une photo en parts doit être COMPLÈTE, sinon rien n'est vidé
  select string_agg(st.tabelle, ', ' order by st.tabelle) into v_luecke
    from public.sicherung_tabellen st
   where st.sicherung_id = p_sicherung_id and st.teile is not null
     and (select count(*) from public.sicherung_tabellen_teile tz
           where tz.sicherung_id = st.sicherung_id and tz.tabelle = st.tabelle and tz.teil < st.teile) <> st.teile;
  if v_luecke is not null then
    raise exception 'Diese Sicherung ist unvollständig (Teile fehlen: %)', v_luecke using errcode = '23514';
  end if;

  pruefung := public.wiederherstellung_pruefen(p_sicherung_id);
  if (pruefung ->> 'bestaetigung_noetig')::boolean and not coalesce(p_bestaetigt, false) then
    raise exception 'Wiederherstellung braucht eine Bestätigung: % Monat(e) würden wieder geöffnet, % Lohnfreigabe(n) zurückgenommen',
      jsonb_array_length(pruefung -> 'monate_geoeffnet'), jsonb_array_length(pruefung -> 'freigaben_entfernt')
      using errcode = '55000', detail = pruefung::text;
  end if;

  perform set_config('josan.t25_reprise', 'an', true);   -- T38/R16 : trg_98 se tait jusqu'à la reprise

  while fortschritt and runde < 8 loop
    fortschritt := false;
    runde := runde + 1;
    for k in
      select kl.tabelle from public.tabellen_klassen kl
       where kl.klasse in ('betrieb', 'gemischt')
         and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                      where ns.nspname = 'public' and c.relname = kl.tabelle
                        and c.relkind in ('r', 'p') and not c.relispartition)
         and not (kl.tabelle = any (v_aus))                                         -- N5 20261213500100
       order by kl.ordnung desc, kl.tabelle
    loop
      begin
        execute format('delete from public.%I', k.tabelle);
        get diagnostics n = row_count;
        if n > 0 then n_geloescht := n_geloescht + n; fortschritt := true; end if;
      exception when foreign_key_violation then
        null;
      end;
    end loop;
  end loop;

  select coalesce(array_agg(tabelle order by tabelle), '{}') into rest
    from public.sicherung_tabellen where sicherung_id = p_sicherung_id
     and not (tabelle = any (v_aus));                                               -- N5 20261213500100
  fortschritt := true; runde := 0;
  while fortschritt and cardinality(rest) > 0 loop
    fortschritt := false;
    runde := runde + 1;
    for r in
      select st.tabelle, st.zeilen, st.teile from public.sicherung_tabellen st
       where st.sicherung_id = p_sicherung_id and st.tabelle = any(rest)
         and (st.tabelle not in ('buero_monatsabschluss', 'lohn_freigaben')
              or not exists (select 1 from unnest(rest) x(t) where x.t not in ('buero_monatsabschluss', 'lohn_freigaben')))
       order by (st.tabelle in ('buero_monatsabschluss', 'lohn_freigaben')), st.tabelle
    loop
      begin
        select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into spalten
          from pg_attribute a
         where a.attrelid = format('public.%I', r.tabelle)::regclass
           and a.attnum > 0 and not a.attisdropped and a.attgenerated = '';
        if r.teile is null then                                                     -- 433820
          execute format(
            'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
            r.tabelle, spalten) using r.zeilen;
          get diagnostics n = row_count;
        else                                                                        -- 433820 : part par part
          n := 0;
          for p in select tz.zeilen from public.sicherung_tabellen_teile tz
                    where tz.sicherung_id = p_sicherung_id and tz.tabelle = r.tabelle and tz.teil < r.teile
                    order by tz.teil
          loop
            execute format(
              'insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) on conflict do nothing',
              r.tabelle, spalten) using p.zeilen;
            get diagnostics m = row_count;
            n := n + m;
          end loop;
        end if;
        n_tab := n_tab + 1; n_zeilen := n_zeilen + n;
        rest := array_remove(rest, r.tabelle);
        fortschritt := true;
      exception
        when foreign_key_violation then
          null;
        when others then
          raise exception 'Wiederherstellung: % abgelehnt (%)', r.tabelle, sqlerrm using errcode = sqlstate;
      end;
    end loop;
  end loop;
  if cardinality(rest) > 0 then
    raise exception 'Wiederherstellung: % nicht wiederherstellbar (Fremdschlüssel)', array_to_string(rest, ', ') using errcode = '23503';
  end if;

  -- T38/R16 : le maillon « reprise », qui nomme la sauvegarde remise et scelle l'event_log remis
  perform set_config('josan.t25_reprise', '', true);
  if public.db_pflichten_an() or exists (select 1 from public.audit_kette) then
    perform pg_advisory_xact_lock(hashtext('t38_r10_audit_kette'));
    select k2.hash into v_vorher from public.audit_kette k2 order by k2.seq desc limit 1;
    v_vorher := coalesce(v_vorher, 'T38-R10-ANFANG');
    select coalesce(max(e.id), 0) into v_bis from public.event_log e;
    v_am := clock_timestamp();
    v_inhalt := public.audit_kette_reprise_inhalt(p_sicherung_id, v_bis);
    insert into public.audit_kette (event_id, event_am, inhalt_hash, vorher_hash, hash, art, sicherung_id)
    values (v_bis, v_am, v_inhalt, v_vorher, public.audit_kette_glied(v_vorher, v_inhalt, v_bis, v_am), 'reprise', p_sicherung_id)
    returning seq into v_reprise;
  end if;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen,
                            'geloescht', n_geloescht, 'runden', runde,
                            'sicherung_id', p_sicherung_id, 'reprise_seq', v_reprise);
end $$;

revoke all on function public.wiederherstellung_tabellen(uuid, boolean) from public, anon;
grant execute on function public.wiederherstellung_tabellen(uuid, boolean) to authenticated, service_role;

-- ⑥ le job se rallume (il a été éteint à la main en prod et en staging : active = false) --------------------
--    pg_cron : cron.alter_job(job_id, active => true) ; sans pg_cron complet (banc) : la ligne de cron.job.
--    Absent : recréé comme en 432690 (01:17 UTC). Commande inchangée : select public.sicherung_taeglich().
do $cron$
declare v_job bigint;
begin
  if to_regclass('cron.job') is null then
    raise notice 'N5 20261213500100 : pas de pg_cron, aucun job à rallumer';
    return;
  end if;
  select jobid into v_job from cron.job where jobname = 'sicherung-taeglich';
  if v_job is null then
    perform cron.schedule('sicherung-taeglich', '17 1 * * *', 'select public.sicherung_taeglich()');
  elsif to_regprocedure('cron.alter_job(bigint,text,text,text,text,boolean)') is not null then
    execute 'select cron.alter_job(job_id => $1, active => true)' using v_job;
  else
    update cron.job set active = true where jobid = v_job;
  end if;
end
$cron$;
