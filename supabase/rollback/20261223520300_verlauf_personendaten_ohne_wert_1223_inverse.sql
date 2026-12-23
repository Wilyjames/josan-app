-- INVERSE de 20261223520300 : la greffe à l'envers (les trois fonctions reviennent à leur texte d'avant), puis les trois aides. REJOUABLE.
do $greffe$
declare
  r     record;
  v_def text;
begin
  for r in select * from (values
      ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)', E'  select case\n    when p_euro then',
       E'  select case\n    when public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then public.verlauf_person_wert(p_aktion, p_payload, p_seite)\n    when p_euro then'),
      ('public.verlauf_details_maske(text,jsonb,boolean)', E'  select case\n    when p_euro then',
       E'  select case\n    when p_aktion = ''eintrag_richtiggestellt'' and public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt() then (p_payload -> ''details'') - ''vorher'' - ''richtig''\n    when p_euro then'),
      ('public.verlauf_direkt_verdeckt(text,jsonb)', 'public.app_state_lese_recht(''lohn.betraege_lesen'')',
       'public.app_state_lese_recht(''lohn.betraege_lesen'') or (public.verlauf_person_zeile(p_aktion, p_payload) and public.verlauf_person_verdeckt())')) x(f, alt, neu) loop
    v_def := pg_get_functiondef(to_regprocedure(r.f));
    if strpos(v_def, r.neu) > 0 then execute replace(v_def, r.neu, r.alt); end if;
  end loop;
end
$greffe$;
drop function if exists public.verlauf_person_wert(text, jsonb, text);
drop function if exists public.verlauf_person_verdeckt();
drop function if exists public.verlauf_person_zeile(text, jsonb);
