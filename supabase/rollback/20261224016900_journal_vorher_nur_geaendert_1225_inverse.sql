-- Rückweg zu 20261224016900 : neue Änderungen schreiben wieder die ganze alte Zeile.
-- audit_payload_voll, audit_payload_ganz, audit_zeile_verlauf und die zwei Leser bleiben : sie lesen beide Formen, und die
-- schlank geschriebenen Zeilen brauchen sie weiter.
do $$
declare
  v_def text := pg_get_functiondef('public.audit_zeile()'::regprocedure);
  v_neu text := replace(v_def, 'v_payload := public.audit_payload_schlank(to_jsonb(old), v_zeile);   -- 1225 : nur geändert',
                  'v_payload := jsonb_build_object(''alt'', to_jsonb(old), ''neu'', to_jsonb(new));');
begin
  if position('1225' in v_def) = 0 then return; end if;
  if v_neu = v_def then raise exception 'JOURNAL 1225 : Stelle in audit_zeile nicht gefunden'; end if;
  execute v_neu;
end $$;
