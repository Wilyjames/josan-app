-- =============================================================================
-- INVERSE de 20261130030000_perf_timeouts.sql — M3, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Rend les trois fonctions À L'IDENTIQUE de leur dernière définition d'avant (corps recopiés octet pour
-- octet, revoke/grant compris) — et seulement là où le corps en place est celui de 20261130030000 :
--   dokumente_ablauf_pruefen()                  ← 20261111301000_sante_prod_ablauf_berliner_tag.sql
--   event_log_partitionen_vorbereiten(integer)  ← 20260717000003_event_log.sql
--   app_state_datei_waisen_berechnen()          ← 20261113432750_app_state_datei_waise_marke.sql
-- Aucune donnée touchée. Rejouable.
-- =============================================================================
do $retour$
declare
  v_neu text;
begin
  -- public.dokumente_ablauf_pruefen() ← 20261111301000_sante_prod_ablauf_berliner_tag.sql
  select p.prosrc into v_neu from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_ablauf_pruefen()');
  if v_neu is not null and position('PERF 30.11.2026 (20261130030000)' in v_neu) > 0 then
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
    perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $$;
$def$;
    execute 'revoke execute on function public.dokumente_ablauf_pruefen() from public';
    execute 'grant execute on function public.dokumente_ablauf_pruefen() to service_role';
  end if;

  -- public.event_log_partitionen_vorbereiten(integer) ← 20260717000003_event_log.sql
  select p.prosrc into v_neu from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.event_log_partitionen_vorbereiten(integer)');
  if v_neu is not null and position('PERF 30.11.2026 (20261130030000)' in v_neu) > 0 then
    execute $def$
create or replace function public.event_log_partitionen_vorbereiten(p_monate int default 3)
returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare i int;
begin
  for i in 0..p_monate loop
    perform public.event_log_partition_anlegen((date_trunc('month', now()) + make_interval(months => i))::date);
  end loop;
end $$;
$def$;
    execute 'revoke execute on function public.event_log_partitionen_vorbereiten(int) from public';
    execute 'grant execute on function public.event_log_partitionen_vorbereiten(int) to service_role';
  end if;

  -- public.app_state_datei_waisen_berechnen() ← 20261113432750_app_state_datei_waise_marke.sql
  select p.prosrc into v_neu from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.app_state_datei_waisen_berechnen()');
  if v_neu is not null and position('PERF 30.11.2026 (20261130030000)' in v_neu) > 0 then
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
    select coalesce(array_agg(f.id), '{}') into v_treffer
      from unnest(v_offen) f(id)
     where exists (select 1 from public.app_state a
                    where a.key not like 'file:%' and a.key not like 'demo:file:%'
                      and a.key not in ('state:fileindex', 'demo:state:fileindex')
                      and a.value is not null and strpos(a.value::text, f.id) > 0);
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
    execute format(
      'select coalesce(array_agg(f.id), ''{}'') from unnest($1) f(id) where exists (select 1 from public.%I x where strpos(x.%I::text, f.id) > 0 and x.%I::text not in (''file:'' || f.id, ''demo:file:'' || f.id))',
      v_quelle.table_name, v_quelle.column_name, v_quelle.column_name)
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
$retour$;
