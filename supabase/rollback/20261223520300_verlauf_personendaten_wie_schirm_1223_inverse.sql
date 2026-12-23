-- INVERSE de 20261223520300 : la greffe à l'envers (les deux masques reviennent à leur texte d'avant), puis les deux aides. REJOUABLE.
do $greffe$
declare
  r     record;
  v_def text;
  v_alt constant text := E'  select case\n    when p_euro then';
begin
  for r in select * from (values
      ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)',
       E'  select case\n    when public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then case when p_wert is not null then ''—'' end\n    when p_euro then'),
      ('public.verlauf_details_maske(text,jsonb,boolean)',
       E'  select case\n    when p_aktion = ''eintrag_richtiggestellt'' and public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then (p_payload -> ''details'') - ''vorher'' - ''richtig''\n    when p_euro then')) x(f, neu) loop
    v_def := pg_get_functiondef(to_regprocedure(r.f));
    if strpos(v_def, r.neu) > 0 then execute replace(v_def, r.neu, v_alt); end if;
  end loop;
end
$greffe$;
drop function if exists public.verlauf_person_verdeckt();
drop function if exists public.verlauf_person_zeile(text, jsonb);
