-- INVERSE de 20261223152100_ablauf_glocken_sperre_1223 : les quatre corps d'avant, au bit près ; la question disparaît. Les cloches déjà parties restent.
do $flick$
declare
  v_def text;
  v_fn regprocedure;
begin
  v_def := pg_get_functiondef('public.erinnerungen_verarbeiten()'::regprocedure);
  if position('dokument_ablauf_sperrt' in v_def) > 0 then
    v_def := replace(v_def, '(case when r.typ = ''dokument_ablauf'' and not public.dokument_ablauf_sperrt(r.ref_id) then ''wichtig'' else ''kritisch'' end)::public.notification_prioritaet,', '''kritisch'',');
    v_def := replace(v_def, 'case when r.typ <> ''dokument_ablauf'' then ''Keine Reaktion trotz Erinnerung — bitte übernehmen.''
             when public.dokument_ablauf_sperrt(r.ref_id) then ''Nach dem Ablauf gesperrt, weil die Sperre für dieses Dokument eingeschaltet ist — bitte erneuern lassen.''
             else ''Bitte erneuern lassen. Erinnerung, kein Sperrgrund.'' end,', '''Keine Reaktion trotz Erinnerung — bitte übernehmen.'',');
    if position('dokument_ablauf_sperrt' in v_def) > 0 then raise exception 'inverse 20261223152100 : erinnerungen_verarbeiten, corps inattendu'; end if;
    execute v_def;
  end if;
  v_def := pg_get_functiondef('public.dok_ablauf_ma_soll(date)'::regprocedure);
  if position('dokument_ablauf_sperrt' in v_def) > 0 then
    v_def := replace(v_def, ''' · '' || case when exists (select 1 from public.ma_dokumente x where coalesce(nullif(x.source_key, ''''), x.id::text) = public.uk_js_text(d -> ''id'') and public.dokument_ablauf_sperrt(x.id)) then ''nicht mehr planbar'' else ''Bitte lade das neue Dokument in deiner Personalakte hoch.'' end', ''' · nicht mehr planbar''');
    v_def := replace(v_def, 'jsonb_build_object(''t'', substr(text, length(v_typname || '' — abgelaufen seit '' || v_datum || '' · '') + 1))', 'jsonb_build_object(''t'', ''nicht mehr planbar'')');
    if position('dokument_ablauf_sperrt' in v_def) > 0 then raise exception 'inverse 20261223152100 : dok_ablauf_ma_soll, corps inattendu'; end if;
    execute v_def;
  end if;
  foreach v_fn in array array['public.plan_sperre_pruefen(text,date,uuid,jsonb,integer[])'::regprocedure,
                              'public.plan_sperre_tabelle_pruefen(text,uuid,uuid,uuid,text,text,uuid,uuid[],text,text)'::regprocedure] loop
    v_def := pg_get_functiondef(v_fn);
    if position('(Plansperre eingeschaltet: Nachweis abgelaufen oder fehlt)' in v_def) > 0 then execute replace(v_def, '(Plansperre eingeschaltet: Nachweis abgelaufen oder fehlt)', '(Plansperre: Nachweis fehlt oder abgelaufen)'); end if;
  end loop;
end
$flick$;
drop function if exists public.dokument_ablauf_sperrt(uuid);
