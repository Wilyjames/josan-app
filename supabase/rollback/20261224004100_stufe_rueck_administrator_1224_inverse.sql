-- Inverse de 20261224004100 : les deux fonctions reprennent leur texte d'avant. Aucune donnée touchée. Rejouable.
do $do$
declare
  n text;
  v_def text;
begin
  foreach n in array array['zwilling_stufe_loesen(text,text,integer)', 'zwilling_autonomie_folgt_bereich(text,text)'] loop
    v_def := pg_get_functiondef(('public.' || n)::regprocedure);
    v_def := replace(v_def, $r$  perform public.planspiel_tief_garde();   -- RECHTE-1223
$r$, '');
    v_def := replace(v_def, $r$public.planspiel_tief_zu(ich)$r$, $r$public.zwilling_regler_leitung(ich) is distinct from 'chefin'$r$);
    v_def := replace(v_def, $r$ich, coalesce(public.zwilling_regler_leitung(ich), 'chefin'))$r$, $r$ich, 'chefin')$r$);
    execute v_def;
  end loop;
end
$do$;
