-- INVERSE de 20261223650000_sicherung_altes_magasin_1223 (SRV3-GRUND). N'EFFACE RIEN : sicherung_taeglich et
-- sicherung_export_tabellen reprennent leur corps d'avant ; les fonctions neuves sont fermées ; les photos déjà prises
-- (sicherung_kv, sicherung_kv_werte) RESTENT, sans droit pour personne sauf le propriétaire de la base.
CREATE OR REPLACE FUNCTION public.sicherung_taeglich(p_tag date DEFAULT ((now() AT TIME ZONE 'Europe/Berlin'::text))::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION public.sicherung_export_tabellen()
 RETURNS SETOF text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select c.relname::text
    from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
   where ns.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition
     and c.relname not in ('sicherungen', 'sicherung_tabellen', 'sicherung_tabellen_teile')
   order by 1
$function$
;
revoke all on function public.sicherung_einstellungen_schreiben(uuid), public.sicherung_einstellung_lesen(uuid, text), public.sicherung_kv_schreiben(uuid, text[]), public.sicherung_kv_ausduennen(), public.wiederherstellung_kv(uuid, text[], boolean) from public, anon, authenticated, service_role;
