-- INVERSE de 20261223600000_tagesbericht_voraus_zuruecknehmen (SRV1-FEHLER, 23.12.2026). Idempotent ; aucune donnée touchée.
do $do$
declare
  v_def text := pg_get_functiondef('public.tagesbericht_tag_schreiben(date, jsonb, integer)'::regprocedure);
begin
  if strpos(v_def, '/* 600000 */') = 0 then return; end if;
  execute replace(v_def,
    '((v_status is null and not exists (select 1 from public.tagesbericht_tage g0 where g0.profil_id = ich and g0.datum = p_datum and g0.archiviert_am is null)) /* 600000 */ or v_status not in (''urlaub'', ''frei'') or v_von is not null',
    '(v_status is null or v_status not in (''urlaub'', ''frei'') or v_von is not null');
end
$do$;
