-- =============================================================================
-- 20261130030000 · M3 PERF-TIMEOUTS (30.11.2026) — TROIS CORPS PLUS RAPIDES, MÊMES RÉSULTATS.
-- =============================================================================
-- CONSTAT (prod, lecture seule, 30.11.2026 ; pg_stat_statements depuis le 22.10, cron.job_run_details) :
--  le rôle authenticated coupe à 8 s (57014, non compté par pg_stat_statements). Les deux crons lourds
--  occupent la base pendant que les postes lisent et écrivent :
--   · waechter_uhr_ticken (toutes les 5 min, postgres, sans délai) : 10,8–10,9 s en moyenne du 26 au 29.11
--     (288/288 passages par jour au-dessus de 8 s ; 46 s à 00:00Z le 30.11). Mesuré par sous-tâche :
--     ① dokumente_ablauf_pruefen ≈ 11,8 s : mitarbeiter_planbar_setzen appelé une fois PAR PIÈCE datée
--       (398 pièces, 83 Mitarbeiter) ; ma_gesperrte_funktionen 20 ms et ma_voraussetzung_offen 5,6 ms par
--       appel (EXPLAIN ANALYZE des SELECT STABLE sur les 457 pièces : 9 288 ms + 2 569 ms) ;
--     ② erinnerungen_verarbeiten : 3 lignes actives, négligeable ;
--     ③ event_log_partitionen_vorbereiten : 4 × « alter table … enable row level security » sur des
--       partitions déjà prêtes — un verrou ACCESS EXCLUSIVE par partition (dont celle du mois, où écrit
--       log_event) pris à la fin d'un tick de 11 s : la file des écrivains attend derrière.
--   · app_state_datei_waisen_berechnen (horaire) : 10–13 s. Passage a. = 9,1 s (165 ids candidats, chacun
--     relit et décompresse les 417 valeurs app_state, 52 Mo, jusqu'à sa première référence) ; passages
--     b/c/d = 3,4 s (566 colonnes, la colonne convertie en texte une fois PAR id).
--  Les lectures des postes (app_state_eigen_lesen / _viele_lesen, kv_tabellen_lesen / _versioniert,
--  dokumente_ketten_der_ids) et les écritures de state:dokumente ne sont PAS touchées ici : elles profitent
--  d'une base moins occupée ; leurs coûts propres sont mesurés dans le rapport M3 du 30.11.
-- CE QUE FAIT LA MIGRATION (corps de départ = la dernière définition du dépôt, md5 de prosrc vérifié contre
--  la prod le 30.11 ; un corps différent n'est PAS remplacé, un avertissement le dit) :
--   ① dokumente_ablauf_pruefen : planbar une fois par Mitarbeiter et par passage, à sa première pièce datée.
--   ② event_log_partitionen_vorbereiten : n'appelle plus event_log_partition_anlegen pour un mois dont la
--     partition est déjà là avec RLS et policy, et SEULEMENT si anlegen est le corps connu (prod 30.11).
--   ③ app_state_datei_waisen_berechnen : chaque ligne lue une fois (passage a.), chaque colonne convertie
--     une fois par ligne (b/c/d) ; mêmes strpos, même ordre des ids, mêmes marques.
-- CE QUI NE CHANGE PAS : aucun résultat, aucun effet (cloches, journal, planbar, marques), aucun droit
--  (revoke/grant re-émis à l'identique), aucun interrupteur, aucune table, aucun index, aucun déclencheur,
--  aucun cron, statement_timeout inchangé. Aucune donnée touchée.
-- GAIN MESURÉ / ESTIMÉ (prod) : ① 11,8 s → ≈ 2,1 s (83 appels au lieu de 398) ; ② plus de verrou ACCESS
--  EXCLUSIVE en régime établi ; ③ a. 9,1 s → 1,1 s, b/c/d 3,4 s → 0,8 s (mêmes ids restants, vérifié en
--  prod par SELECT).
-- ROLLBACK : supabase/rollback/20261130030000_perf_timeouts_inverse.sql (les trois corps d'avant).
-- BANC : src/__tests__/m3-perf-timeouts-1130/perf-timeouts-pglite.test.js (avant / après, même résultat).
-- =============================================================================
do $perf$
declare
  v_md5 text;
begin
  -- ① public.dokumente_ablauf_pruefen() — corps de départ : 20261111301000_sante_prod_ablauf_berliner_tag.sql (= prod 30.11, md5 de prosrc sans \r)
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.dokumente_ablauf_pruefen()');
  if v_md5 is null then
    raise notice 'PERF-TIMEOUTS : public.dokumente_ablauf_pruefen() absente — rien à faire';
  elsif v_md5 <> '866d0bb31f4ec7096214836814ffbfdd' then
    raise warning 'PERF-TIMEOUTS : public.dokumente_ablauf_pruefen() n''est pas le corps attendu (md5 %) — laissée telle quelle', v_md5;
  else
    execute $def$
create or replace function public.dokumente_ablauf_pruefen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
  v_ma_gesehen uuid[] := '{}';   -- PERF 30.11.2026 (20261130030000) : les Mitarbeiter déjà réévalués dans CE passage
begin
  -- DROITS-FUITES Ma-2 (06.11.2026), T4 Ma-6 : le texte de l'Einsatzleiter ne nomme JAMAIS le type.
  -- SANTE-PROD S1 (d) (06.11.2026) : la cloche du bureau ne double plus celle du navigateur.
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name,
           coalesce(nullif(d.source_key, ''), d.id::text) as kv_id,          -- SANTE-PROD S1 (d) : l'id du KV
           case when jsonb_typeof(d.daten -> 'ablaufAm') = 'string' then d.daten ->> 'ablaufAm' end as kv_ablauf
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - (now() at time zone 'Europe/Berlin')::date;   -- décision n°32 (11.11.2026) : le jour de BERLIN, comme le reste du tick

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          -- SANTE-PROD S1 (d) : le bureau, sous la clé de SA cloche (dok-ablauf:<id KV>:<ablaufAm>:<palier>,
          -- verwaltung/repository.js:2658), et seulement si elle n'est pas déjà posée — jamais un jumeau.
          perform set_config('josan.intern', 'on', true);
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, ref_tabelle, ref_id, quelle_id, absender_id)
          select e, 'dispo:verwaltung', 'dokument_ablauf', 'wichtig'::public.notification_prioritaet,
                 'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',   -- le texte de 120510 ①, inchangé
                 '{"view":"dokumente"}'::jsonb, 'ma_dokumente', r.id,
                 left('dok-ablauf:' || r.kv_id || ':' || coalesce(nullif(r.kv_ablauf, ''), r.ablauf_am::text) || ':' || w::text, 160),
                 null
            from public.glocke_empfaenger('dispo:verwaltung') e
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing;
          perform set_config('josan.intern', '', true);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', 'Ein Nachweis läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    -- PERF 30.11.2026 (20261130030000) : UNE fois par Mitarbeiter et par passage, à sa PREMIÈRE pièce datée,
    -- là où le premier appel avait lieu. Les appels suivants ne changeaient rien : planbar ne lit ni le statut
    -- ni ce que ce passage écrit (cloches, journal, erinnerungen), now() est celui de la transaction, et après
    -- le premier appel planbar / gesperrte_funktionen sont déjà à la valeur recalculée. Le déclencheur
    -- trg_60_planbar d'une pièce dont le statut change reste tel quel.
    if r.mitarbeiter_id is null or not (r.mitarbeiter_id = any (v_ma_gesehen)) then
      perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
      if r.mitarbeiter_id is not null then
        v_ma_gesehen := v_ma_gesehen || r.mitarbeiter_id;
      end if;
    end if;
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $$;
$def$;
    execute 'revoke execute on function public.dokumente_ablauf_pruefen() from public';
    execute 'grant execute on function public.dokumente_ablauf_pruefen() to service_role';
  end if;

  -- ② public.event_log_partitionen_vorbereiten(integer) — corps de départ : 20260717000003_event_log.sql (= prod 30.11, md5 de prosrc sans \r)
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.event_log_partitionen_vorbereiten(integer)');
  if v_md5 is null then
    raise notice 'PERF-TIMEOUTS : public.event_log_partitionen_vorbereiten(integer) absente — rien à faire';
  elsif v_md5 <> 'cc7ee98da9da841509198f124c15971b' then
    raise warning 'PERF-TIMEOUTS : public.event_log_partitionen_vorbereiten(integer) n''est pas le corps attendu (md5 %) — laissée telle quelle', v_md5;
  else
    execute $def$
create or replace function public.event_log_partitionen_vorbereiten(p_monate int default 3)
returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  i         int;
  v_tag     date;
  v_name    text;
  -- PERF 30.11.2026 (20261130030000) : event_log_partition_anlegen tel qu'il est en prod (corps relu le 30.11,
  -- md5 sans les \r : 121adf4ba9ee11e3b7b92353769b7100) ne fait que ① create table if not exists, ② alter table
  -- … enable row level security, ③ la policy event_log_select si elle manque. Sur une partition où les trois
  -- sont déjà là, son seul effet était ② : un verrou ACCESS EXCLUSIVE sur la partition (et une écriture de
  -- pg_class) toutes les 5 minutes, dans la transaction du tick. Ce cas-là seul est sauté ; tout autre corps
  -- d'anlegen (greffé, changé) est appelé comme avant, à chaque mois.
  v_bekannt boolean := coalesce((select md5(replace(p.prosrc, E'\r', '')) = '121adf4ba9ee11e3b7b92353769b7100'
                                   from pg_catalog.pg_proc p
                                  where p.oid = to_regprocedure('public.event_log_partition_anlegen(date)')), false);
begin
  for i in 0..p_monate loop
    v_tag := (date_trunc('month', now()) + make_interval(months => i))::date;
    if v_bekannt then
      v_name := format('event_log_%s', to_char(date_trunc('month', v_tag)::date, 'YYYY_MM'));
      if exists (select 1 from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace
                  where n.nspname = 'public' and c.relname = v_name and c.relkind in ('r', 'p') and c.relrowsecurity)
         and exists (select 1 from pg_catalog.pg_policies
                      where schemaname = 'public' and tablename = v_name and policyname = 'event_log_select') then
        continue;
      end if;
    end if;
    perform public.event_log_partition_anlegen(v_tag);
  end loop;
end $$;
$def$;
    execute 'revoke execute on function public.event_log_partitionen_vorbereiten(int) from public';
    execute 'grant execute on function public.event_log_partitionen_vorbereiten(int) to service_role';
  end if;

  -- ③ public.app_state_datei_waisen_berechnen() — corps de départ : 20261113432750_app_state_datei_waise_marke.sql (= prod 30.11, md5 de prosrc sans \r)
  select md5(replace(p.prosrc, E'\r', '')) into v_md5 from pg_catalog.pg_proc p
   where p.oid = to_regprocedure('public.app_state_datei_waisen_berechnen()');
  if v_md5 is null then
    raise notice 'PERF-TIMEOUTS : public.app_state_datei_waisen_berechnen() absente — rien à faire';
  elsif v_md5 <> 'f2c7b11c61666200f3afc105acea3592' then
    raise warning 'PERF-TIMEOUTS : public.app_state_datei_waisen_berechnen() n''est pas le corps attendu (md5 %) — laissée telle quelle', v_md5;
  else
    execute $def$
create or replace function public.app_state_datei_waisen_berechnen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_offen   text[];        -- ids (sans « file: ») encore sans référence trouvée
  v_quelle  record;
  v_treffer text[];
  v_rest    text[];        -- PERF 30.11.2026 : les ids sans référence après le passage a.
  v_owner   text;
  v_markiert int := 0; v_neu int := 0; v_demarkiert int := 0; v_ohne_autor int := 0; v_geprueft int := 0;
begin
  -- candidats : file:* (et demo:file:*) non vides, de plus d'1 h
  select coalesce(array_agg(substring(public.app_state_grundschluessel(a.key) from 6)), '{}')
    into v_offen
    from public.app_state a
   where (a.key like 'file:%' or a.key like 'demo:file:%')
     and a.value is not null and a.value::text <> 'null'
     and a.updated_at < now() - interval '1 hour';
  v_geprueft := coalesce(array_length(v_offen, 1), 0);

  -- a. les autres valeurs app_state
  if array_length(v_offen, 1) > 0 then
    -- PERF 30.11.2026 (20261130030000) : avant, CHAQUE id relisait (et décompressait) toutes les valeurs
    -- jusqu'à sa première référence — 165 ids × 52 Mo en prod, 9,1 s. Ici chaque ligne est lue UNE fois, dans la
    -- même requête (même instantané), et seuls les ids encore sans référence y sont cherchés (même strpos).
    -- Les lignes passent de la plus petite à la plus grande. v_treffer = les ids trouvés ; le filtre de
    -- v_offen est la ligne d'avant, mot pour mot.
    with recursive z as materialized (
      select row_number() over (order by octet_length(a.value), a.key) as n, a.key
        from public.app_state a
       where a.key not like 'file:%' and a.key not like 'demo:file:%'
         and a.key not in ('state:fileindex', 'demo:state:fileindex')
         and a.value is not null
    ), r as (
      select 0::bigint as i, v_offen as rest
      union all
      select r.i + 1, array(select x from unnest(r.rest) x where x is null or strpos(t.v, x) = 0)
        from r
        join z on z.n = r.i + 1
        cross join lateral (select a.value::text || '' as v from public.app_state a where a.key = z.key offset 0) t
       where cardinality(r.rest) > 0
    )
    select r.rest into v_rest from r order by r.i desc limit 1;
    select coalesce(array_agg(f.id), '{}') into v_treffer
      from unnest(v_offen) f(id)
     where f.id is not null and not exists (select 1 from unnest(v_rest) y where y = f.id);
    v_offen := array(select x from unnest(v_offen) x where not (x = any(v_treffer)));
  end if;

  -- b + c + d : les colonnes des tables (registre, colonnes de fichier, filet « kv »)
  for v_quelle in
    select distinct c.table_name, c.column_name
      from information_schema.columns c
      join information_schema.tables t
        on t.table_schema = c.table_schema and t.table_name = c.table_name and t.table_type = 'BASE TABLE'
     where c.table_schema = 'public'
       and c.table_name not in ('app_state', 'app_state_datei_waise', 'app_state_ma_dateiautor')
       and c.table_name not like 'event_log%'
       and (
             -- b. registre : les tables citées par kv_lese_quellen (eigen) et kv_zeilen (kv4)
             --    (une ligne peut citer deux tables : « fuhrpark_kv_eintraege + fahrzeuge »)
             ((c.table_name in (select trim(x) from public.kv_lese_quellen q,
                                       regexp_split_to_table(q.tabelle, '\+') x)
               or c.table_name = 'kv_zeilen')
               and c.data_type in ('jsonb', 'json', 'text', 'character varying', 'ARRAY', 'uuid'))
             -- c. toutes les tables : les colonnes au nom de fichier
          or (c.column_name ~* '(datei|file|foto|bild|beleg|anhang|scan|pdf|signatur)'
               and c.data_type in ('text', 'character varying', 'uuid', 'ARRAY', 'jsonb', 'json'))
             -- d. filet : les tables au nom en « kv »
          or (c.table_name like '%kv%' and c.data_type in ('jsonb', 'json', 'text', 'character varying'))
           )
  loop
    exit when coalesce(array_length(v_offen, 1), 0) = 0;
    -- PERF 30.11.2026 (20261130030000) : la colonne convertie en texte UNE fois par ligne (avant : une fois par
    -- ligne ET par id) ; même strpos, même exclusion « file:<id> » / « demo:file:<id> ».
    execute format(
      'select coalesce(array_agg(distinct h.id), ''{}'') from (select x.%I::text || '''' as t from public.%I x where x.%I is not null offset 0) s cross join lateral (select f.id from unnest($1) f(id) where strpos(s.t, f.id) > 0 and s.t not in (''file:'' || f.id, ''demo:file:'' || f.id)) h',
      v_quelle.column_name, v_quelle.table_name, v_quelle.column_name)
      into v_treffer using v_offen;
    if array_length(v_treffer, 1) > 0 then
      v_offen := array(select x from unnest(v_offen) x where not (x = any(v_treffer)));
    end if;
  end loop;

  -- marquer les orphelins (seit gardé s'ils l'étaient déjà)
  for v_quelle in
    select a.key, substring(public.app_state_grundschluessel(a.key) from 6) as id
      from public.app_state a
     where (a.key like 'file:%' or a.key like 'demo:file:%')
       and substring(public.app_state_grundschluessel(a.key) from 6) = any(v_offen)
  loop
    v_owner := null;
    if to_regclass('storage.objects') is not null and exists (
         select 1 from information_schema.columns
          where table_schema = 'storage' and table_name = 'objects' and column_name = 'owner') then
      execute 'select o.owner::text from storage.objects o where o.bucket_id = ''kv-dateien'' and o.name = $1 and o.owner is not null limit 1'
        into v_owner using v_quelle.key;
    end if;
    insert into public.app_state_datei_waise as w (key, waise, seit, geprueft_am, autor, autor_quelle)
    select v_quelle.key, true, now(), now(),
           coalesce(d.profil, v_owner::uuid),
           case when d.profil is not null then 'ma_dateiautor' when v_owner is not null then 'storage_owner' end
      from (select 1) z left join public.app_state_ma_dateiautor d on d.key = v_quelle.key
    on conflict (key) do update
       set seit = case when w.waise then w.seit else now() end,
           waise = true, geprueft_am = now(),
           autor = excluded.autor, autor_quelle = excluded.autor_quelle;
    v_markiert := v_markiert + 1;
  end loop;

  -- démarquer ce qui n'est plus orphelin (UPDATE, jamais DELETE)
  update public.app_state_datei_waise w
     set waise = false, geprueft_am = now()
   where w.waise
     and not (substring(public.app_state_grundschluessel(w.key) from 6) = any(v_offen));
  get diagnostics v_demarkiert = row_count;

  select count(*) filter (where waise and autor is null) into v_ohne_autor from public.app_state_datei_waise;
  return jsonb_build_object('geprueft', v_geprueft, 'markiert', v_markiert, 'demarkiert', v_demarkiert,
                            'markiert_ohne_autor', v_ohne_autor);
end;
$$;
$def$;
    execute 'revoke all on function public.app_state_datei_waisen_berechnen() from public, anon, authenticated';
    execute 'grant execute on function public.app_state_datei_waisen_berechnen() to service_role';
  end if;

end
$perf$;
