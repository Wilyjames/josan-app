-- INVERSE de 20261222181100_nachtrag_quelle_1223.sql : les deux fonctions relisent public.nachtrag_verlauf, corps d'hier.
-- nachtrag_schritte() reste (plus personne ne l'appelle, service_role seul) : rien n'est effacé.
do $quelle$
declare
  f text;
  v_def text;
begin
  foreach f in array array['public.zwilling_frist_rejeu_zaehlen(text, text, text, numeric)', 'public.zwilling_stufe5_messwert(text)'] loop
    if to_regprocedure(f) is null then continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(f));
    if position('public.nachtrag_schritte() v' in v_def) > 0 then
      execute replace(v_def, 'public.nachtrag_schritte() v', 'public.nachtrag_verlauf v');
    end if;
  end loop;
end;
$quelle$;
