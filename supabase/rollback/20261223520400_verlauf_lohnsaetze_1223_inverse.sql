-- INVERSE de 20261223520400 : la greffe à l'envers (les trois fonctions reviennent à leur texte d'avant), puis les trois aides. REJOUABLE.
do $greffe$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
      ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)', '    when p_euro then p_wert',
       E'    when p_euro then (case when p_wert is not null and public.verlauf_satz_verdeckt(p_aktion, p_payload) then ''—'' else p_wert end)\n    when p_wert is not null and public.verlauf_satz_verdeckt(p_aktion, p_payload) then ''—'''),
      ('public.verlauf_details_maske(text,jsonb,boolean)', '    when p_euro then p_payload -> ''details''',
       E'    when p_euro then (case when public.verlauf_satz_verdeckt(p_aktion, p_payload) then public.verlauf_satz_details(p_payload -> ''details'') else p_payload -> ''details'' end)\n    when public.verlauf_satz_verdeckt(p_aktion, p_payload) then public.verlauf_satz_details(p_payload -> ''details'')'),
      ('public.verlauf_direkt_verdeckt(text,jsonb)', 'select ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload)',
       'select public.verlauf_satz_verdeckt(p_aktion, p_payload) or ((public.verlauf_lohnsatz_zeile(p_aktion, p_payload)')) x(f, alt, neu) loop
    v_def := pg_get_functiondef(to_regprocedure(r.f));
    if strpos(v_def, r.neu) > 0 then execute replace(v_def, r.neu, r.alt); end if;
  end loop;
end
$greffe$;
drop function if exists public.verlauf_satz_details(jsonb);
drop function if exists public.verlauf_satz_verdeckt(text, jsonb);
drop function if exists public.verlauf_satz_zeile(text, jsonb);
