-- INVERSE de 20261223625000 : netz_motor_schutz reprend le corps de 20261222125200, au caractère. Rejouable. Aucune donnée.
do $srv2$
begin
  if position('SRV2 20261223625000' in coalesce((select p.prosrc from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')), '')) = 0 then return; end if;
  execute $srv2alt$CREATE OR REPLACE FUNCTION public.netz_motor_schutz(p_ablauf text, p_nr integer, p_signal text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_stempel text := statement_timestamp()::text || '|' || coalesce(current_setting('netz.echt_alles', true), '') || '|' || coalesce((
    select string_agg(coalesce(pg_catalog.pg_stat_get_xact_tuples_inserted(t) + pg_catalog.pg_stat_get_xact_tuples_updated(t) + pg_catalog.pg_stat_get_xact_tuples_deleted(t), 0)::text, ',' order by o)
      from unnest(array[to_regclass('public.tagesbericht_ablaeufe'), to_regclass('public.netz_schutz_klassen'), to_regclass('public.netz_motor_einstellungen'),
                        to_regclass('public.app_config'), to_regclass('public.netz_echt_alles'), to_regclass('public.netz_steuerung_versionen')]) with ordinality u(t, o)), '');
  v_k text := 'josan.nms_' || md5(coalesce(p_ablauf, '') || chr(1) || coalesce(p_nr::text, '') || chr(1) || coalesce(p_signal, '') || chr(1)
                                   || (p_ablauf is null)::text || (p_nr is null)::text || (p_signal is null)::text);
  v_m text := current_setting(v_k, true);
  v_r text;
begin
  if v_m is not null and split_part(v_m, chr(2), 1) = v_stempel and strpos(v_m, chr(2)) > 0 then
    return nullif(split_part(v_m, chr(2), 2), chr(3));
  end if;
  -- C2-VITESSE-SERVEUR 1222 : la clé lue UNE fois par instruction, même empreinte v_stempel (relue dès que la transaction écrit app_config)
  if split_part(coalesce(current_setting('josan.nms_wort_1222', true), ''), chr(2), 1) is distinct from v_stempel then
    perform set_config('josan.nms_wort_1222', v_stempel || chr(2) || public.perf_netz_schutz_wort_1222_an()::text, true);
  end if;
  if split_part(current_setting('josan.nms_wort_1222', true), chr(2), 2) = 'true' then v_r := public.schutz_urteil_kern_1222(p_ablauf, p_nr, p_signal); else   -- C2-VITESSE-SERVEUR 1222
  v_r := public.schutz_urteil_kern_1214(p_ablauf, p_nr, p_signal);
  end if;   -- C2-VITESSE-SERVEUR 1222
  perform set_config(v_k, v_stempel || chr(2) || coalesce(v_r, chr(3)), true);
  return v_r;
end;
$function$$srv2alt$;
end
$srv2$;
