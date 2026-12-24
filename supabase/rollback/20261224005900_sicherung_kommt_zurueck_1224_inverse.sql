-- Retour de 20261224005900 : le plan, la tranche et la nuit reprennent leur texte d'hier ; les fonctions nouvelles et le job partent. Aucune donnée touchée.
do $job$ begin if to_regprocedure('cron.unschedule(text)') is not null and exists (select 1 from cron.job where jobname = 'sicherung-waechter') then perform cron.unschedule('sicherung-waechter'); end if; end $job$;
CREATE OR REPLACE FUNCTION public.sicherung_export_plan()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare t text; f jsonb; res jsonb := '[]'::jsonb; v_schema text;
begin
  select max(version) into v_schema from supabase_migrations.schema_migrations;
  for t in select * from public.sicherung_export_tabellen() loop
    execute format(
      'select jsonb_build_object(''tabelle'', %L, ''anzahl'', count(*),
              ''md5'', md5(coalesce(string_agg(x, chr(10) order by x), '''')),
              ''bytes'', coalesce(sum(octet_length(x)), 0), ''groesste'', coalesce(max(octet_length(x)), 0))
         from (select to_jsonb(t)::text x from public.%I t) q', t, t) into f;
    res := res || jsonb_build_array(f);
  end loop;
  return jsonb_build_object('format', 'josan-sicherung-plan', 'version', 1,
                            'erstellt_am', now(), 'schema', v_schema, 'tabellen', res);
end $function$

;
CREATE OR REPLACE FUNCTION public.sicherung_export_scheibe(p_tabelle text, p_nach tid, p_grenze integer)
 RETURNS TABLE(zeilen text, n integer, bytes bigint, letzter tid, fertig boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare c tid; x text; teile text[] := '{}'; b bigint := 0;
begin
  if p_tabelle is null or not exists (select 1 from public.sicherung_export_tabellen() e where e = p_tabelle) then
    raise exception 'T18: Tabelle nicht im Export' using errcode = '42501';
  end if;
  if p_nach is null or p_grenze is null or p_grenze < 1 then
    raise exception 'T18: Scheibe ungültig (nach, grenze)' using errcode = '22023';
  end if;
  letzter := p_nach; fertig := true;
  for c in execute format('select t.ctid from public.%I t where t.ctid > $1 order by t.ctid', p_tabelle) using p_nach loop
    execute format('select to_jsonb(t)::text from public.%I t where t.ctid = $1', p_tabelle) into x using c;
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
end $function$

;
CREATE OR REPLACE FUNCTION public.sicherung_taeglich(p_tag date DEFAULT ((now() AT TIME ZONE 'Europe/Berlin'::text))::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$

;
CREATE OR REPLACE FUNCTION public.sicherung_einstellungen_schreiben(p_sicherung_id uuid)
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
       and k.tabelle !~ '^(sicherung|kv_zeilen|kv_lese_(form|teil|wert|abweichungen)|kv_kollision|kv_spiegel_fehler|app_state$|app_state_(signal|datei_|ma_zellen)|dokumente_kopf|geo_cache$|audit_kette$|netz_wort_memo|jumeau_katalog)'
       and k.tabelle !~ '(_uhr$|geheim)'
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
end $function$
;
drop function if exists public.sicherung_waechter(timestamptz);
drop function if exists public.wiederherstellung_abgleich(uuid, text[], boolean);
drop function if exists public.sicherung_tabelle_summe(text);
drop function if exists public.sicherung_export_stuecke();
