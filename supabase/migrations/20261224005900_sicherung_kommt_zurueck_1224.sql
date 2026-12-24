-- =============================================================================
-- 20261224005900 · A4 (24.12.2026), audit du serveur G1 — LA SAUVEGARDE REVIENT EN ENTIER, ET QUELQU'UN EST PRÉVENU SI ELLE RATE.
-- CONSTAT (banc PostgreSQL 17, monde inventé de taille réelle, base vidée puis remise ; chiffres dans AUDIT-SERVEUR-1224.md, « Résultats ») :
--   1. la copie extérieure échouait dès que le journal (event_log) couvre plusieurs mois : les tranches avançaient par ctid, et un ctid n'est
--      unique que dans UN morceau de table (une partition). Des lignes manquaient, la nuit s'arrêtait, rien n'était confirmé ;
--   2. l'empreinte md5 d'une table se calcule sur UNE valeur (1 Go au plus) : le journal y arrive un jour ;
--   3. les compteurs (séquences) qui ne sont pas liés à une colonne ne revenaient pas ; les tables du schéma archiv n'étaient dans aucune copie ;
--   4. comptes, droits et réglages sont dans la photo de nuit, mais aucun outil ne les remettait (« à la main ») ;
--   5. personne n'était prévenu : ni photo absente, ni table laissée de côté (trop grosse), ni table sans classe.
-- CE QU'IL FAIT :
--   · sicherung_export_stuecke() : chaque table à copier et ses morceaux ; le plan porte « stuecke », « summe » (au-delà de 256 Mo, à la place du
--     md5) et « sequenzen » ; la tranche se lit morceau par morceau ;
--   · sicherung_tabelle_summe(table) : compte et somme, dans n'importe quel ordre, sans valeur géante (contrôle après la remise) ;
--   · wiederherstellung_abgleich(photo, tables, montrer) : compare, ou remet, les comptes, droits et réglages de la photo ; après
--     wiederherstellung_tabellen, ramène aussi les tables à la photo exacte (les déclencheurs changent « geändert am / von ») ; n'efface rien ;
--     l'état du moment est gardé d'abord dans une photo « vor_wiederherstellung » ;
--   · la photo de nuit prend aussi l'état des automates (tables « _uhr »), kv_zeilen_domaenen et le catalogue des Abläufe ;
--   · sicherung_taeglich : un réglage trop gros pour la photo est noté dans la photo (il n'était que dans le rendu du job) ;
--   · sicherung_waechter() + job « sicherung-waechter » (04:47 UTC) : une Glocke par jour aux comptes qui portent « config.write ».
-- DROITS : aucun droit existant ne change. Les fonctions nouvelles : service_role seulement (postgres, propriétaire) ; le robot garde ses cinq.
-- RETOUR : supabase/rollback/20261224005900_sicherung_kommt_zurueck_1224_inverse.sql
-- BANC : src/__tests__/g1-sicherung-1224/
-- =============================================================================

-- ① les tables à copier et leurs morceaux (feuilles des tables partagées), plus les tables du schéma archiv (nommées « archiv.x »)
create or replace function public.sicherung_export_stuecke()
returns table (tabelle text, stueck text, rel oid)
language sql stable security definer set search_path to 'public', 'pg_temp' as $$
  with t as (
    select e as tabelle, format('public.%I', e)::regclass as r from public.sicherung_export_tabellen() e
    union all
    select 'archiv.' || c.relname, c.oid::regclass from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'archiv' and c.relkind in ('r', 'p') and not c.relispartition
  )
  select t.tabelle, b.relid::regclass::text, b.relid::oid
    from t cross join lateral (
      select p.relid from pg_partition_tree(t.r) p where p.isleaf and exists (select 1 from pg_class k where k.oid = t.r and k.relkind = 'p')
      union all
      select t.r where exists (select 1 from pg_class k where k.oid = t.r and k.relkind = 'r')
    ) b
$$;

create or replace function public.sicherung_tabelle_summe(p_tabelle text)
returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare v jsonb; v_rel text;
begin
  v_rel := case when p_tabelle like 'archiv.%' then format('archiv.%I', substr(p_tabelle, 8)) else format('public.%I', p_tabelle) end;
  -- chaque ligne donne deux nombres de 60 bits (moitiés de son md5) ; leurs sommes ne dépendent pas de l'ordre
  execute format(
    'select jsonb_build_object(''anzahl'', count(*), ''summe'', coalesce(sum((''x'' || substr(h, 1, 15))::bit(60)::bigint), 0)::text || ''-''
              || coalesce(sum((''x'' || substr(h, 17, 15))::bit(60)::bigint), 0)::text)
       from (select md5(to_jsonb(t)::text) h from %s t) q', v_rel) into v;
  return v;
end $$;

create or replace function public.sicherung_export_plan()
returns jsonb language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare t record; s record; f jsonb; res jsonb := '[]'::jsonb; v_schema text; v_seq jsonb := '[]'::jsonb; v_wert bigint; v_ruf boolean; v_rel text;
begin
  select max(version) into v_schema from supabase_migrations.schema_migrations;
  for t in select e.tabelle, array_agg(e.stueck order by e.stueck) as stuecke, sum(pg_table_size(e.rel)) as groesse
             from public.sicherung_export_stuecke() e group by e.tabelle order by e.tabelle loop
    v_rel := case when t.tabelle like 'archiv.%' then format('archiv.%I', substr(t.tabelle, 8)) else format('public.%I', t.tabelle) end;
    -- petite table : une seule lecture ; grosse : d'abord le poids, puis md5 (jusqu'à 256 Mo) ou somme (au-delà)
    if t.groesse > 33554432 then
      execute format('select jsonb_build_object(''anzahl'', count(*), ''bytes'', coalesce(sum(octet_length(x)), 0), ''groesste'', coalesce(max(octet_length(x)), 0))
                        from (select to_jsonb(t)::text x from %s t) q', v_rel) into f;
    else f := '{"bytes": 0}'::jsonb; end if;
    if (f ->> 'bytes')::bigint > 268435456 then
      f := f || public.sicherung_tabelle_summe(t.tabelle);
    else
      execute format(
        'select jsonb_build_object(''anzahl'', count(*), ''md5'', md5(coalesce(string_agg(x, chr(10) order by x), '''')),
                ''bytes'', coalesce(sum(octet_length(x)), 0), ''groesste'', coalesce(max(octet_length(x)), 0))
           from (select to_jsonb(t)::text x from %s t) q', v_rel) into f;
    end if;
    res := res || jsonb_build_array(jsonb_build_object('tabelle', t.tabelle, 'stuecke', to_jsonb(t.stuecke)) || f);
  end loop;
  -- tous les compteurs, liés à une colonne ou non
  for s in select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
            where c.relkind = 'S' and n.nspname in ('public', 'archiv') order by 1, 2 loop
    execute format('select last_value, is_called from %I.%I', s.nspname, s.relname) into v_wert, v_ruf;
    v_seq := v_seq || jsonb_build_array(jsonb_build_object('name', format('%I.%I', s.nspname, s.relname), 'wert', v_wert::text, 'gerufen', v_ruf));
  end loop;
  return jsonb_build_object('format', 'josan-sicherung-plan', 'version', 1,
                            'erstellt_am', now(), 'schema', v_schema, 'tabellen', res, 'sequenzen', v_seq);
end $$;

-- la tranche : une table entière, ou UN morceau d'une table partagée (p_tabelle = nom rendu par le plan, « stuecke »)
create or replace function public.sicherung_export_scheibe(p_tabelle text, p_nach tid, p_grenze int)
returns table (zeilen text, n int, bytes bigint, letzter tid, fertig boolean)
language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare c tid; x text; teile text[] := '{}'; b bigint := 0; v_rel oid;
begin
  select e.rel into v_rel from public.sicherung_export_stuecke() e where e.stueck = p_tabelle or e.tabelle = p_tabelle
   order by (e.stueck = p_tabelle) desc limit 1;
  if p_tabelle is null or v_rel is null then
    raise exception 'T18: Tabelle nicht im Export' using errcode = '42501';
  end if;
  if p_nach is null or p_grenze is null or p_grenze < 1 then
    raise exception 'T18: Scheibe ungültig (nach, grenze)' using errcode = '22023';
  end if;
  if (select count(*) from public.sicherung_export_stuecke() e where e.tabelle = p_tabelle) > 1 then
    raise exception 'T18: % hat mehrere Stücke, jedes einzeln lesen', p_tabelle using errcode = '22023';
  end if;
  letzter := p_nach; fertig := true;
  for c in execute format('select t.ctid from %s t where t.ctid > $1 order by t.ctid', v_rel::regclass) using p_nach loop
    execute format('select to_jsonb(t)::text from %s t where t.ctid = $1', v_rel::regclass) into x using c;
    if cardinality(teile) > 0 and b + octet_length(x) + 1 > p_grenze then
      fertig := false;
      exit;
    end if;
    teile := teile || x;
    b := b + octet_length(x) + case when cardinality(teile) > 1 then 1 else 0 end;
    letzter := c;
  end loop;
  zeilen := array_to_string(teile, chr(10)); n := cardinality(teile); bytes := b;
  return next;
end $$;

-- ② remettre comptes, droits et réglages d'une photo, et ramener les tables à la photo exacte
create or replace function public.wiederherstellung_abgleich(p_sicherung_id uuid, p_tabellen text[] default null, p_zeigen boolean default true)
returns table (tabelle text, teil text, foto int, fehlt int, anders int, nur_heute int, geschrieben int)
language plpgsql security definer set search_path to '' as $$
#variable_conflict use_column
declare v_t jsonb; r record; p record; v_gem text[]; v_pk text[]; v_auf text; v_spalten text; v_set text; v_vor uuid; v_rolle text; m int; f_n int; f_f int; f_a int; v_heute int;
        v_tab text[]; v_foto jsonb; v_zu boolean;
begin
  select k.tabellen into v_t from public.sicherung_kv k join public.sicherungen s on s.id = k.sicherung_id
   where k.sicherung_id = p_sicherung_id and s.geleert_am is null;
  v_t := coalesce(v_t, '{}'::jsonb);
  select coalesce(array_agg(st.tabelle), '{}') into v_tab from public.sicherung_tabellen st join public.sicherungen s on s.id = st.sicherung_id
   where st.sicherung_id = p_sicherung_id and s.geleert_am is null and not coalesce(st.tabelle = any (s.ausgelassen), false);
  if v_t = '{}'::jsonb and cardinality(v_tab) = 0 then
    raise exception 'Diese Sicherung trägt nichts zum Abgleichen (oder wurde geleert)' using errcode = '23514';
  end if;
  if exists (select 1 from unnest(p_tabellen) x where not v_t ? x and not x = any (v_tab)) then
    raise exception 'Tabelle nicht in dieser Sicherung: %', (select string_agg(x, ', ') from unnest(p_tabellen) x where not v_t ? x and not x = any (v_tab)) using errcode = '22023';
  end if;
  if not p_zeigen then
    if exists (select 1 from jsonb_each(v_t) e left join public.sicherung_kv_werte w on w.sha = e.value ->> 's'
                where (p_tabellen is null or e.key = any (p_tabellen)) and w.wert is null) then
      raise exception 'Ein Wert dieser Sicherung fehlt — nichts geschrieben' using errcode = '23514';
    end if;
    -- les tables de saisie passent par la même porte que wiederherstellung_tabellen : le droit « config.write », et aucun mois clos à rouvrir,
    -- aucune Lohnfreigabe à retirer (après elle, il n'en reste pas). Porte fermée : elles ne s'écrivent pas ; nommées exprès : refus.
    if exists (select 1 from unnest(v_tab) x where p_tabellen is null or x = any (p_tabellen)) then
      begin
        v_zu := (public.wiederherstellung_pruefen(p_sicherung_id) ->> 'bestaetigung_noetig')::boolean;
      exception when insufficient_privilege then v_zu := true;
      end;
      if v_zu and p_tabellen is not null then
        raise exception 'Zuerst wiederherstellung_tabellen(%), mit dem Recht config.write — dann gleicht dieses Werkzeug die Tabellen ab', p_sicherung_id using errcode = '55000';
      end if;
      if v_zu then v_tab := '{}'; end if;
    end if;
    insert into public.sicherungen (art, welt, wer, quelle, grund, inhalt)
    values ('vor_wiederherstellung', 'real', 'server', 'wiederherstellung_abgleich', 'Stand vor dem Zurückholen aus ' || p_sicherung_id::text, '{}'::jsonb)
    returning id into v_vor;
    perform public.sicherung_einstellungen_schreiben(v_vor);
    -- les comptes citent des Mitarbeiter que les tables ne remettent qu'ensuite, et un déclencheur changerait « geändert am / von » :
    -- ni clés étrangères ni déclencheurs pendant l'écriture (comme restore.sql)
    v_rolle := current_setting('session_replication_role');
    perform set_config('session_replication_role', 'replica', true);
  end if;
  for r in select e.key as t, 'einstellung' as a from jsonb_each(v_t) e where p_tabellen is null or e.key = any (p_tabellen)
           union all select x, 'tabelle' from unnest(v_tab) x where p_tabellen is null or x = any (p_tabellen) order by 2, 1 loop
    tabelle := r.t; teil := r.a; foto := null; fehlt := null; anders := null; nur_heute := null; geschrieben := 0;
    if to_regclass(format('public.%I', r.t)) is null then return next; continue; end if;   -- table disparue depuis : seulement nommée
    foto := 0; fehlt := 0; anders := 0;
    execute format('select count(*) from public.%I', r.t) into v_heute;
    for p in select public.sicherung_einstellung_lesen(p_sicherung_id, r.t) as z where r.a = 'einstellung'
             union all select st.zeilen from public.sicherung_tabellen st where r.a = 'tabelle' and st.sicherung_id = p_sicherung_id and st.tabelle = r.t and st.teile is null
             union all select tz.zeilen from public.sicherung_tabellen_teile tz join public.sicherung_tabellen st on st.sicherung_id = tz.sicherung_id and st.tabelle = tz.tabelle
                        where r.a = 'tabelle' and tz.sicherung_id = p_sicherung_id and tz.tabelle = r.t and tz.teil < st.teile loop
      v_foto := p.z;
      if coalesce(jsonb_array_length(v_foto), 0) = 0 then continue; end if;
      -- seules les colonnes connues des deux côtés se comparent et s'écrivent
      select array_agg(a.attname::text order by a.attnum) into v_gem from pg_catalog.pg_attribute a
       where a.attrelid = format('public.%I', r.t)::regclass and a.attnum > 0 and not a.attisdropped and a.attgenerated = '' and (v_foto -> 0) ? a.attname::text;
      select array_agg(a.attname::text) into v_pk from pg_catalog.pg_index i join pg_catalog.pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
       where i.indrelid = format('public.%I', r.t)::regclass and i.indisprimary;
      if v_pk is null then select string_agg(format('md5(f.%1$I::text) is not distinct from md5(h.%1$I::text)', x), ' and ') into v_auf from unnest(v_gem) x;
      else select string_agg(format('f.%1$I = h.%1$I', x), ' and ') into v_auf from unnest(v_pk) x; end if;
      select string_agg(quote_ident(x), ', '), string_agg(format('%1$I = f.%1$I', x), ', ') into v_spalten, v_set from unnest(v_gem) x;
      execute format($q$
        with f as materialized (select * from jsonb_populate_recordset(null::public.%1$I, $1))
        select (select count(*) from f), (select count(*) from f where not exists (select 1 from public.%1$I h where %2$s)),
               (select count(*) from f join public.%1$I h on %2$s where (select row(%3$s)::text) is distinct from (select row(%4$s)::text))$q$,
        r.t, v_auf, (select string_agg(format('f.%I', x), ', ') from unnest(v_gem) x), (select string_agg(format('h.%I', x), ', ') from unnest(v_gem) x)) into f_n, f_f, f_a using v_foto;
      foto := foto + f_n; fehlt := fehlt + f_f; anders := anders + f_a;
      if not p_zeigen and f_a > 0 then
        execute format('update public.%1$I h set %2$s from jsonb_populate_recordset(null::public.%1$I, $1) f where %3$s and row(%4$s)::text is distinct from row(%5$s)::text',
          r.t, v_set, v_auf, (select string_agg(format('f.%I', x), ', ') from unnest(v_gem) x), (select string_agg(format('h.%I', x), ', ') from unnest(v_gem) x)) using v_foto;
        get diagnostics m = row_count; geschrieben := geschrieben + m;
      end if;
      if not p_zeigen and f_f > 0 then
        execute format('insert into public.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::public.%1$I, $1) f where not exists (select 1 from public.%1$I h where %3$s)',
          r.t, v_spalten, v_auf) using v_foto;
        get diagnostics m = row_count; geschrieben := geschrieben + m;
      end if;
    end loop;
    nur_heute := v_heute - (foto - fehlt);
    return next;
  end loop;
  if not p_zeigen then perform set_config('session_replication_role', v_rolle, true); end if;
end $$;

-- ③ la nuit : un réglage trop gros est noté dans la photo elle-même (texte d'hier, plus les lignes « G1 »)
create or replace function public.sicherung_taeglich(p_tag date default ((now() at time zone 'Europe/Berlin'::text))::date)
returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_id uuid; v jsonb; v_kv jsonb; v_ein jsonb; v_leer int;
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
  begin
    v_kv := public.sicherung_kv_schreiben(v_id);
  exception when query_canceled or others then
    v_kv := jsonb_build_object('fehler', left(sqlerrm, 200));
    update public.sicherungen s
       set ausgelassen = array_append(coalesce(s.ausgelassen, '{}'), 'app_state'),
           ausgelassen_grund = coalesce(s.ausgelassen_grund, '{}'::jsonb) || jsonb_build_object('app_state', 'fehler: ' || left(sqlerrm, 200))
     where s.id = v_id;
  end;
  begin
    v_ein := public.sicherung_einstellungen_schreiben(v_id);
    if jsonb_array_length(coalesce(v_ein -> 'zu_gross', '[]'::jsonb)) > 0 then                                                    -- G1
      update public.sicherungen s
         set ausgelassen_grund = coalesce(s.ausgelassen_grund, '{}'::jsonb)
             || (select jsonb_object_agg(z, 'einstellung zu gross') from jsonb_array_elements_text(v_ein -> 'zu_gross') z)
       where s.id = v_id;
    end if;                                                                                                                       -- G1 ende
  exception when query_canceled or others then
    v_ein := jsonb_build_object('fehler', left(sqlerrm, 200));
    update public.sicherungen s
       set ausgelassen_grund = coalesce(s.ausgelassen_grund, '{}'::jsonb) || jsonb_build_object('einstellungen', 'fehler: ' || left(sqlerrm, 200))
     where s.id = v_id;
  end;
  v := v || jsonb_build_object('einstellungen', v_ein, 'tag', p_tag, 'archiviert', public.sicherung_aufbewahrung_markieren(p_tag),
                               'geleert', public.sicherung_schlank_rotieren(p_tag));
  begin
    v_leer := public.sicherung_kv_ausduennen();
  exception when query_canceled or others then v_leer := null;
  end;
  return v || jsonb_build_object('kv', v_kv || jsonb_build_object('werte_geleert', v_leer));
end $$;

-- l'état des automates (« _uhr » : allumé ou non, depuis quand, quelle adresse), l'inscription des domaines (kv_zeilen_domaenen) et le catalogue
-- des Abläufe entrent aussi dans la photo : ils ne se reconstruisent pas tout seuls. Le reste du texte est celui d'hier.
create or replace function public.sicherung_einstellungen_schreiben(p_sicherung_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare r record; v text; n int; h text; v_t jsonb := '{}'::jsonb; v_ohne text[] := '{}'; v_b bigint := 0;
begin
  for r in
    select k.tabelle, pg_table_size(c.oid) as groesse
      from public.tabellen_klassen k join pg_class c on c.relname = k.tabelle and c.relnamespace = 'public'::regnamespace
     where k.klasse::text in ('referenz', 'system') and c.relkind in ('r', 'p') and not c.relispartition
       and k.tabelle !~ '^(sicherung|kv_zeilen($|_form|_domaene_index)|kv_lese_(form|teil|wert|abweichungen)|kv_kollision|kv_spiegel_fehler|app_state$|app_state_(signal|datei_|ma_zellen)|dokumente_kopf|geo_cache$|audit_kette$|netz_wort_memo)'
       and k.tabelle !~ 'geheim'
     order by k.tabelle
  loop
    if r.groesse > 16777216 then v_ohne := v_ohne || r.tabelle; continue; end if;
    execute format('select count(*), (jsonb_agg(z.j order by z.j::text))::text from (select to_jsonb(t) j from public.%I t) z', r.tabelle) into n, v;
    if n = 0 then continue; end if;
    h := encode(sha256(convert_to(v, 'UTF8')), 'hex');
    insert into public.sicherung_kv_werte as w (sha, wert, bytes) values (h, v, octet_length(v))
      on conflict (sha) do update set wert = excluded.wert where w.wert is null;
    v_t := v_t || jsonb_build_object(r.tabelle, jsonb_build_object('s', h, 'n', n));
    v_b := v_b + octet_length(v);
  end loop;
  insert into public.sicherung_kv (sicherung_id, tabellen) values (p_sicherung_id, v_t)
    on conflict (sicherung_id) do update set tabellen = excluded.tabellen;
  return jsonb_build_object('tabellen', (select count(*) from jsonb_object_keys(v_t)), 'bytes', v_b, 'zu_gross', to_jsonb(v_ohne));
end $function$;

-- ④ le contrôle du matin
create or replace function public.sicherung_waechter(p_jetzt timestamptz default now())
returns jsonb language plpgsql security definer set search_path to '' as $$
declare v_tag date := (p_jetzt at time zone 'Europe/Berlin')::date; s public.sicherungen%rowtype; v_grund text[] := '{}'; v_weg text[] := '{}'; v_letzte date; v_r2 timestamptz;
        v_titel text; r record; v_da boolean; v_ohne text[] := '{}'; v_n int := 0; e uuid;
begin
  select * into s from public.sicherungen x where x.source_key = 'taeglich|' || v_tag::text;
  if s.id is null then
    select max(right(x.source_key, 10)::date) into v_letzte from public.sicherungen x where x.source_key ~ '^taeglich\|\d{4}-\d{2}-\d{2}$';
    v_grund := array['Die Sicherung dieser Nacht fehlt. Letzte Sicherung: ' || coalesce(to_char(v_letzte, 'DD.MM.YYYY'), 'keine') || '.'];
  else
    -- le journal (event_log) reste hors de la photo exprès, une table vide ne manque à personne ; tout autre nom est une donnée qui manque
    for r in select distinct x from (select unnest(s.ausgelassen) x union all select jsonb_object_keys(coalesce(s.ausgelassen_grund, '{}'::jsonb))) q
              where x <> 'event_log' and s.ausgelassen_grund ->> x is distinct from 'journal' order by 1 loop
      v_da := true;
      if r.x not in ('app_state', 'einstellungen') and to_regclass(format('public.%I', r.x)) is not null then execute format('select exists (select 1 from public.%I)', r.x) into v_da; end if;
      if v_da then v_weg := v_weg || case r.x when 'app_state' then 'der alte Speicher (LN, Projekte, Lohn, Stammdaten)' when 'einstellungen' then 'Konten, Rechte und Einstellungen' else r.x end; end if;
    end loop;
    if cardinality(v_weg) > 0 then
      v_grund := v_grund || ('Nicht gesichert (zu groß oder Fehler): ' || array_to_string(v_weg[1:8], ', ') || case when cardinality(v_weg) > 8 then ' und ' || cardinality(v_weg) - 8 || ' weitere' else '' end || '.');
    else
      if not exists (select 1 from public.sicherung_tabellen t where t.sicherung_id = s.id) then v_grund := v_grund || 'Die Tabellen fehlen in der Sicherung.'::text; end if;
      if not exists (select 1 from public.sicherung_kv k where k.sicherung_id = s.id and k.anzahl > 0) then v_grund := v_grund || 'Der alte Speicher (LN, Projekte, Lohn, Stammdaten) fehlt in der Sicherung.'::text; end if;
    end if;
  end if;
  -- une table remplie que personne n'a classée n'entre dans aucune photo
  for r in select c.relname from pg_catalog.pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p') and not c.relispartition
              and not exists (select 1 from public.tabellen_klassen k where k.tabelle = c.relname) order by 1 loop
    execute format('select exists (select 1 from public.%I)', r.relname) into v_da;
    if v_da then v_ohne := v_ohne || r.relname::text; end if;
  end loop;
  if cardinality(v_ohne) > 0 then v_grund := v_grund || ('In keiner Sicherung: ' || array_to_string(v_ohne, ', ') || '.'); end if;
  -- la copie extérieure : seulement si elle a déjà marché une fois
  select max(x.r2_geprueft_am) into v_r2 from public.sicherungen x;
  if v_r2 < p_jetzt - interval '2 days' then
    v_grund := v_grund || ('Die Kopie außerhalb der Datenbank fehlt seit dem ' || to_char(v_r2 at time zone 'Europe/Berlin', 'DD.MM.YYYY') || '.'); end if;
  if cardinality(v_grund) = 0 then return jsonb_build_object('tag', v_tag, 'ergebnis', 'gut'); end if;
  v_titel := case when s.id is null then 'Sicherung der Nacht fehlt' else 'Sicherung der Nacht unvollständig' end;
  for e in select p.id from public.profiles p where p.aktiv and p.rolle in (select rp.rolle from public.role_permissions rp where rp.permission = 'config.write') order by 1 loop
    perform public.notification_upsert(e, 'sicherung_nacht', 'wichtig'::public.notification_prioritaet, v_titel, left(array_to_string(v_grund, ' '), 500),
      '{"view":"diagnose"}'::jsonb, 'sicherung-nacht:' || v_tag::text);
    v_n := v_n + 1;
  end loop;
  return jsonb_build_object('tag', v_tag, 'ergebnis', 'alarm', 'gruende', to_jsonb(v_grund), 'empfaenger', v_n);
end $$;

revoke all on function public.sicherung_export_stuecke() from public, anon, authenticated;
revoke all on function public.sicherung_tabelle_summe(text) from public, anon, authenticated;
revoke all on function public.wiederherstellung_abgleich(uuid, text[], boolean) from public, anon, authenticated;
revoke all on function public.sicherung_waechter(timestamptz) from public, anon, authenticated;
grant execute on function public.sicherung_export_stuecke() to service_role;
grant execute on function public.sicherung_tabelle_summe(text) to service_role;
grant execute on function public.wiederherstellung_abgleich(uuid, text[], boolean) to service_role;
grant execute on function public.sicherung_waechter(timestamptz) to service_role;

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('sicherung-waechter', '47 4 * * *', $c$ select public.sicherung_waechter() $c$);
  else
    raise notice 'pg_cron fehlt — Lauf « sicherung-waechter » von Hand einplanen.';
  end if;
end
$job$;
