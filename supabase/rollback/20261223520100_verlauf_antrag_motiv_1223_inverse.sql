-- INVERSE de 20261223520100 : la greffe à l'envers (les trois fonctions reviennent à leur texte d'avant), puis les deux aides. REJOUABLE.
do $greffe$
declare
  r     record;
  v_def text;
  v_neu constant text := ' public.verlauf_antrag_grund((select public.verlauf_antrag_motiv_typen()), (select auth.uid()), (select public.app_state_eigener_name()), coalesce(l.payload ->> ''domaene_roh'', l.domaene), l.aktion, l.ref_text, l.akteur, l.grund),';
begin
  for r in select p.oid from pg_proc p where p.pronamespace = 'public'::regnamespace
            and p.proname in ('verlauf_seite', 'verlauf_zu_refs', 'verlauf_richtigstellungen') loop
    v_def := pg_get_functiondef(r.oid);
    if strpos(v_def, v_neu) > 0 then execute replace(v_def, v_neu, ' l.grund,'); end if;
  end loop;
end
$greffe$;
drop function if exists public.verlauf_antrag_grund(text[], uuid, text, text, text, text, uuid, text);
drop function if exists public.verlauf_antrag_motiv_typen();
