-- =============================================================================
-- HOTFIX SAUVEGARDE (A.mig, 15.11.2026, ordre M4 dl16 01:19Z) — UNE TABLE
-- TROP GRANDE POUR UN SEUL jsonb EST PHOTOGRAPHIÉE EN PARTS.
-- =============================================================================
-- CONSTAT (M4, cron.job_run_details, 15.11 01:17Z) : sicherung-taeglich a
--  ÉCHOUÉ : « total size of jsonb array elements exceeds the maximum of
--  268435455 bytes », dans sicherung_tabellen_schreiben_intern(uuid) l.15
--  (select jsonb_agg(to_jsonb(t)) from public.event_log t), appelée par
--  sicherung_taeglich(date) l.12. Tout est annulé dans la même transaction :
--  aucune photo « taeglich » dans public.sicherungen.
-- CAUSE : une photo de table = UNE valeur jsonb (sicherung_tabellen.zeilen).
--  Un jsonb ne dépasse jamais 256 Mo (limite du format, pas un réglage). Dès
--  que event_log dépasse cette taille en jsonb, AUCUNE photo de tables n'est
--  plus possible : ni la quotidienne (cron), ni la manuelle
--  (sicherung_tabellen_schreiben, src/lib/backup.js tabellenFotografieren),
--  et donc ni Werksreset ni restauration depuis le navigateur, qui exigent une
--  photo d'abord (backup.js, « la photo échoue → le geste est refusé »).
--
-- CE QUE FAIT CE FICHIER (aucune donnée métier touchée, AUCUN DELETE AJOUTÉ : le
--  seul « delete from » du fichier est celui de la restauration de 20261113432340,
--  recopiée à l'identique en ④ ; banc ⑨) :
--  ① table public.sicherung_tabellen_teile (sicherung_id, tabelle, teil,
--     anzahl, zeilen) : les parts d'une photo de table. Classe `system`
--     (jamais photographiée, jamais vidée par une restauration), RLS sans
--     policy, fermée à anon et authenticated : comme sicherung_tabellen.
--     Colonne sicherung_tabellen.teile (int, NULL = forme d'avant).
--  ② public.sicherung_tabelle_ablegen(p_sicherung_id, p_tabelle) : la photo
--     d'UNE table. Taille mesurée d'abord (somme des pg_column_size des
--     lignes en jsonb). Jusqu'à la borne : EXACTEMENT la forme d'avant (une
--     ligne de sicherung_tabellen, zeilen = jsonb_agg, teile NULL). Au-delà :
--     la ligne de sicherung_tabellen porte zeilen = [], anzahl = toutes les
--     lignes, teile = nombre de parts ; les lignes vont dans
--     sicherung_tabellen_teile, parts 0..teile-1 d'au plus la borne (+ une
--     ligne ; parts numérotées sans trou). Borne : 64 Mo (le quart de la limite), réglable pour le banc par
--     le paramètre de session josan.sicherung_teil_bytes.
--  ③ sicherung_tabellen_schreiben_intern (cron) et sicherung_tabellen_schreiben
--     (navigateur, garde config.write inchangée) : même boucle, même ordre,
--     même rendu {tabellen, zeilen, sicherung_id}, la photo de chaque table
--     passe par ②.
--  ④ wiederherstellung_tabellen : corps de 20261113432340 à l'identique, plus
--     les lignes « 433820 » : une table en parts est remise part par part
--     (même insert, mêmes colonnes) ; une photo dont une part manque est
--     REFUSÉE avant de vider quoi que ce soit (23514).
--  ⑤ wiederherstellung_pruefen : corps de 20261112431310 à l'identique ; ses
--     deux lectures de photo passent par sicherung_tabelle_zeilen (parts
--     recollées), pour que le contrôle des mois clos et des Freigaben ne lise
--     jamais [] à la place d'une table en parts.
--  ⑥ sicherung_archiv_leeren : corps de 20261113432690 à l'identique, plus le
--     vidage des parts (UPDATE zeilen = [], anzahl = 0, comme la ligne mère).
--  ⑦ sicherung_export_tabellen : exclut aussi sicherung_tabellen_teile (une
--     photo ne part pas dans l'export R2).
--
-- SANS INTERRUPTEUR, ET POURQUOI : sous la borne, la photo est la même qu'avant
--  (même ligne, même jsonb ; banc ②) ; les parts ne servent QUE là où l'ancien
--  code lève. Rien d'autre ne change de comportement. Décision M4.
-- LIMITES DITES (hors de ce fichier, à trancher par M4) :
--  · sicherung_export_buendel (export R2, Worker) agrège TOUTES les tables dans
--    UN jsonb : il dépasse la même limite (et avant event_log seul). Il faut un
--    export par table et par part (fonction neuve + scripts/sicherung/
--    exportieren.mjs) : autre lot.
--  · Volume : chaque photo quotidienne copie event_log en entier ; 30
--    quotidiennes + 12 mensuelles gardées. Mesurer la place avant d'allumer
--    quoi que ce soit (kit de lecture joint au RENDU).
--  · Rôle sicherung_robot : statement_timeout 10 min ; une photo d'event_log en
--    parts peut durer plus. Le cron (postgres) n'a pas cette borne.
--
-- DROITS : fonctions neuves fermées à public, anon, authenticated ;
--  service_role seul (sicherung_tabelle_zeilen, sicherung_tabelle_ablegen).
--  Droits des fonctions redéfinies : inchangés (rejoués ci-dessous à l'identique).
-- REJOUABLE : if not exists / create or replace / on conflict.
-- RÜCKWEG (0 DELETE) : rejouer les corps de 20261113432690 (sicherung_tabellen_
--  schreiben_intern, sicherung_archiv_leeren, sicherung_export_tabellen),
--  20260912320000 (sicherung_tabellen_schreiben), 20261113432340
--  (wiederherstellung_tabellen), 20261112431310 (wiederherstellung_pruefen).
--  La table des parts et la colonne teile restent (on archive, on ne retire
--  pas) ; ATTENTION : une photo déjà prise en parts n'est alors plus
--  restaurable par l'ancien corps (il remettrait [] pour cette table) — ne
--  revenir en arrière qu'avant la première photo en parts.
-- Banc : src/__tests__/a-mig-1115/sicherung-teile-pglite.test.js
-- =============================================================================

-- ① la table des parts ------------------------------------------------------------
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('sicherung_tabellen_teile', 'system',
   'Hotfix 433820 (15.11.2026) : Teile einer Tabellen-Sicherung (eine Tabelle zu groß für ein jsonb). Wie sicherung_tabellen : nie gesichert, nie wiederhergestellt.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

create table if not exists public.sicherung_tabellen_teile (
  sicherung_id uuid not null references public.sicherungen(id) on delete cascade,
  tabelle      text not null references public.tabellen_klassen(tabelle),
  teil         int  not null check (teil >= 0),
  anzahl       int  not null,
  zeilen       jsonb not null,
  erstellt_am  timestamptz not null default now(),
  primary key (sicherung_id, tabelle, teil)
);
comment on table public.sicherung_tabellen_teile is
  'Hotfix 433820 : parts d''une photo de table (sicherung_tabellen.teile = leur nombre). Lue seulement par les fonctions de sauvegarde et de restauration.';
alter table public.sicherung_tabellen_teile enable row level security;
revoke all on public.sicherung_tabellen_teile from anon, authenticated;

alter table public.sicherung_tabellen add column if not exists teile int;
comment on column public.sicherung_tabellen.teile is
  'Hotfix 433820 : NULL = la photo est dans zeilen (forme d''avant). Sinon zeilen = [] et les lignes sont dans sicherung_tabellen_teile, parts 0..teile-1.';

-- ② la photo d'une table ------------------------------------------------------------
create or replace function public.sicherung_tabelle_ablegen(p_sicherung_id uuid, p_tabelle text)
returns bigint
language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_grenze bigint := coalesce(nullif(current_setting('josan.sicherung_teil_bytes', true), '')::bigint, 67108864);
  v_n bigint; v_bytes bigint; v jsonb; v_teile int;
begin
  if p_sicherung_id is null then
    raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514';
  end if;
  if v_grenze < 1 then v_grenze := 67108864; end if;
  execute format('select count(*), coalesce(sum(pg_column_size(to_jsonb(t))), 0) from public.%I t', p_tabelle)
     into v_n, v_bytes;
  if v_n = 0 then return 0; end if;

  if v_bytes <= v_grenze then
    -- la forme d'avant, à l'identique
    execute format('select jsonb_agg(to_jsonb(t)) from public.%I t', p_tabelle) into v;
    if v is null or jsonb_array_length(v) = 0 then return 0; end if;
    insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl)
    values (p_sicherung_id, p_tabelle, v, jsonb_array_length(v))
    on conflict (sicherung_id, tabelle) do update
      set zeilen = excluded.zeilen, anzahl = excluded.anzahl, teile = null;
    return jsonb_array_length(v);
  end if;

  -- en parts : chaque part reste sous la borne (+ une ligne)
  execute format($f$
    insert into public.sicherung_tabellen_teile (sicherung_id, tabelle, teil, zeilen, anzahl)
    select $1, $2, (dense_rank() over (order by c.roh) - 1)::int, c.zeilen, c.anzahl
      from (select b.roh, jsonb_agg(b.j order by b.o) as zeilen, count(*) as anzahl
              from (select a.j, a.o, (sum(pg_column_size(a.j)) over (order by a.o) - 1) / $3 as roh
                      from (select to_jsonb(t) as j, row_number() over () as o from public.%I t) a) b
             group by b.roh) c
    on conflict (sicherung_id, tabelle, teil) do update
      set zeilen = excluded.zeilen, anzahl = excluded.anzahl$f$, p_tabelle)
    using p_sicherung_id, p_tabelle, v_grenze;
  select coalesce(max(teil) + 1, 0) into v_teile
    from public.sicherung_tabellen_teile where sicherung_id = p_sicherung_id and tabelle = p_tabelle;
  insert into public.sicherung_tabellen (sicherung_id, tabelle, zeilen, anzahl, teile)
  values (p_sicherung_id, p_tabelle, '[]'::jsonb, v_n, v_teile)
  on conflict (sicherung_id, tabelle) do update
    set zeilen = excluded.zeilen, anzahl = excluded.anzahl, teile = excluded.teile;
  return v_n;
end $$;

-- les lignes d'une photo de table, parts recollées (petites tables seulement :
-- le recollage est lui-même un jsonb, borné à 256 Mo)
create or replace function public.sicherung_tabelle_zeilen(p_sicherung_id uuid, p_tabelle text)
returns jsonb
language sql stable security definer set search_path = public, pg_temp
as $$
  select case when st.teile is null then st.zeilen
              else (select coalesce(jsonb_agg(x.e order by tz.teil, x.o), '[]'::jsonb)
                      from public.sicherung_tabellen_teile tz
                      cross join lateral jsonb_array_elements(tz.zeilen) with ordinality x(e, o)
                     where tz.sicherung_id = st.sicherung_id and tz.tabelle = st.tabelle and tz.teil < st.teile)
         end
    from public.sicherung_tabellen st
   where st.sicherung_id = p_sicherung_id and st.tabelle = p_tabelle
$$;

revoke all on function public.sicherung_tabelle_ablegen(uuid, text) from public, anon, authenticated;
revoke all on function public.sicherung_tabelle_zeilen(uuid, text) from public, anon, authenticated;
grant execute on function public.sicherung_tabelle_ablegen(uuid, text) to service_role;
grant execute on function public.sicherung_tabelle_zeilen(uuid, text) to service_role;

-- ③ les deux écrivains de photo ---------------------------------------------------
create or replace function public.sicherung_tabellen_schreiben_intern(p_sicherung_id uuid)
returns jsonb
language plpgsql security definer set search_path = public, pg_temp
as $$
declare r record; n_tab int := 0; n_zeilen bigint := 0; n bigint;
begin
  if p_sicherung_id is null then
    raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514';
  end if;
  for r in
    select k.tabelle from public.tabellen_klassen k
     where k.klasse in ('betrieb', 'gemischt')
       and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                    where ns.nspname = 'public' and c.relname = k.tabelle
                      and c.relkind in ('r','p') and not c.relispartition)
     order by k.tabelle
  loop
    n := public.sicherung_tabelle_ablegen(p_sicherung_id, r.tabelle);   -- 433820
    if n = 0 then continue; end if;
    n_tab := n_tab + 1;
    n_zeilen := n_zeilen + n;
  end loop;
  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen, 'sicherung_id', p_sicherung_id);
end $$;

create or replace function public.sicherung_tabellen_schreiben(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare r record; n_tab int := 0; n_zeilen bigint := 0; n bigint;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen-Sicherung schreiben' using errcode = '42501';
  end if;
  if p_sicherung_id is null then
    raise exception 'Sicherungs-Id ist Pflicht' using errcode = '23514';
  end if;

  -- On ne photographie QUE la saisie. Le paramétrage survit à tout geste, donc
  -- le photographier gonflerait la photo sans rien protéger de plus.
  for r in
    select k.tabelle from public.tabellen_klassen k
     where k.klasse in ('betrieb', 'gemischt')
       and exists (select 1 from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
                    where ns.nspname = 'public' and c.relname = k.tabelle
                      and c.relkind in ('r','p') and not c.relispartition)
     order by k.tabelle
  loop
    n := public.sicherung_tabelle_ablegen(p_sicherung_id, r.tabelle);   -- 433820
    if n = 0 then continue; end if;
    n_tab := n_tab + 1;
    n_zeilen := n_zeilen + n;
  end loop;

  return jsonb_build_object('tabellen', n_tab, 'zeilen', n_zeilen, 'sicherung_id', p_sicherung_id);
end $$;

-- ⑤ le contrôle avant restauration (431310, deux lectures de photo seulement) -------
create or replace function public.wiederherstellung_pruefen(p_sicherung_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  foto_ab jsonb; foto_fr jsonb; monate jsonb := '[]'::jsonb; freigaben jsonb := '[]'::jsonb;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;
  foto_ab := public.sicherung_tabelle_zeilen(p_sicherung_id, 'buero_monatsabschluss');   -- 433820
  foto_fr := public.sicherung_tabelle_zeilen(p_sicherung_id, 'lohn_freigaben');          -- 433820

  -- Un mois CLOS aujourd'hui que la photo ne porte pas clos : la restauration le rouvrirait.
  -- (Seulement si la table est vidée par ① : classe betrieb/gemischt.)
  if exists (select 1 from public.tabellen_klassen where tabelle = 'buero_monatsabschluss' and klasse in ('betrieb', 'gemischt')) then
    select coalesce(jsonb_agg(jsonb_build_object('monat', a.monat, 'heute', a.status::text, 'foto', f.status) order by a.monat), '[]'::jsonb)
      into monate
      from public.buero_monatsabschluss a
      left join lateral (select x ->> 'status' as status from jsonb_array_elements(coalesce(foto_ab, '[]'::jsonb)) x
                          where x ->> 'monat' = a.monat limit 1) f on true
     where a.status = 'geschlossen' and f.status is distinct from 'geschlossen';
  end if;

  -- Une Freigabe EN VIGUEUR aujourd'hui que la photo ne porte pas en vigueur : la restauration la retirerait.
  if exists (select 1 from public.tabellen_klassen where tabelle = 'lohn_freigaben' and klasse in ('betrieb', 'gemischt')) then
    select coalesce(jsonb_agg(jsonb_build_object('monat', l.monat, 'mitarbeiter_ref', l.mitarbeiter_ref, 'name', l.name,
                                                 'heute', l.status::text, 'foto', f.status) order by l.monat, l.mitarbeiter_ref), '[]'::jsonb)
      into freigaben
      from public.lohn_freigaben l
      left join lateral (select x ->> 'status' as status from jsonb_array_elements(coalesce(foto_fr, '[]'::jsonb)) x
                          where x ->> 'monat' = l.monat and x ->> 'mitarbeiter_ref' = l.mitarbeiter_ref limit 1) f on true
     where l.status = 'freigegeben' and f.status is distinct from 'freigegeben';
  end if;

  return jsonb_build_object('sicherung_id', p_sicherung_id,
                            'monate_geoeffnet', monate, 'freigaben_entfernt', freigaben,
                            'bestaetigung_noetig', jsonb_array_length(monate) + jsonb_array_length(freigaben) > 0);
end $$;
revoke all on function public.wiederherstellung_pruefen(uuid) from public, anon;
grant execute on function public.wiederherstellung_pruefen(uuid) to authenticated, service_role;

-- ④ la restauration (432340, plus les lignes « 433820 ») ------------------------------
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
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Tabellen wiederherstellen' using errcode = '42501';
  end if;
  if not exists (select 1 from public.sicherung_tabellen where sicherung_id = p_sicherung_id) then
    raise exception 'Diese Sicherung traegt keine Tabellen' using errcode = '23514';
  end if;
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
    from public.sicherung_tabellen where sicherung_id = p_sicherung_id;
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

-- ⑥ la sortie d'une photo archivée (432690, plus les parts) ---------------------------
create or replace function public.sicherung_archiv_leeren(p_sicherung_id uuid, p_r2_pruefsumme text)
returns int
language plpgsql security definer set search_path = public, pg_temp
as $$
declare s public.sicherungen%rowtype; n int;
begin
  select * into s from public.sicherungen where id = p_sicherung_id for update;
  if not found then
    raise exception 'Sicherung unbekannt' using errcode = '22023';
  end if;
  if s.art::text <> 'taeglich' or s.source_key not like 'taeglich|%' then
    raise exception 'Nur tägliche Sicherungen werden geleert' using errcode = '42501';
  end if;
  if s.archiviert_am is null then
    raise exception 'Sicherung nicht archiviert — bleibt' using errcode = '22023';
  end if;
  if s.r2_geprueft_am is null or s.r2_pruefsumme is null
     or p_r2_pruefsumme is null or s.r2_pruefsumme <> p_r2_pruefsumme then
    raise exception 'Keine Bestätigung von R2 für diese Sicherung — bleibt' using errcode = '22023';
  end if;
  if s.geleert_am is not null then
    return 0;
  end if;
  update public.sicherung_tabellen set zeilen = '[]'::jsonb, anzahl = 0
   where sicherung_id = p_sicherung_id;
  get diagnostics n = row_count;
  update public.sicherung_tabellen_teile set zeilen = '[]'::jsonb, anzahl = 0   -- 433820
   where sicherung_id = p_sicherung_id;
  update public.sicherungen set geleert_am = now() where id = p_sicherung_id;
  return n;
end $$;

-- ⑦ l'export R2 ne prend pas les parts -------------------------------------------------
create or replace function public.sicherung_export_tabellen()
returns setof text
language sql stable security definer set search_path = public, pg_temp
as $$
  select c.relname::text
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and c.relname not in ('sicherungen', 'sicherung_tabellen', 'sicherung_tabellen_teile')
   order by 1
$$;

revoke all on function public.sicherung_tabellen_schreiben_intern(uuid) from public, anon, authenticated;
revoke all on function public.sicherung_archiv_leeren(uuid, text) from public, anon, authenticated;
revoke all on function public.sicherung_export_tabellen() from public, anon, authenticated;
grant execute on function public.sicherung_tabellen_schreiben_intern(uuid) to service_role;
grant execute on function public.sicherung_archiv_leeren(uuid, text) to service_role;
grant execute on function public.sicherung_export_tabellen() to service_role;
