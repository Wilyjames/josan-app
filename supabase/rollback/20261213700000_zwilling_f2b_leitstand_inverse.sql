-- INVERSE de 20261213700000_zwilling_f2b_leitstand (Z1, lot F2B, 13.12.2026). Le vrai retour est la clé :
-- zwilling:fristen_wirken_1213 ≠ « an » → chaque greffe rend la valeur d'hier ; zwilling:leitstand_voll_1213 ≠ « an » → les
-- sortes neuves répondent « Unbekannte Szenario-Art » et la cinquième boucle 55000. Cet inverse, EN PLUS, retire les greffes
-- posées par le geste zwilling_f2b_anwenden (le texte d'hier, au caractère près) et ferme les portes appelables. Il n'efface
-- rien : la table des prévisions, les scénarios enregistrés et la contrainte élargie de zwilling_szenario.art restent (la
-- rétrécir pourrait refuser des lignes déjà écrites).
do $inv$
declare g record;
begin
  if to_regprocedure('public.zwilling_f2b_greffen_liste()') is not null then
    for g in select * from public.zwilling_f2b_greffen_liste() loop
      perform public.zwilling_f2b_entgreffen(g.fn, g.motiv, g.neu, g.marke);
    end loop;
  end if;
end;
$inv$;

revoke execute on function public.zwilling_f2b_anwenden() from authenticated;
revoke execute on function public.zwilling_prognose_schreiben(date, jsonb) from authenticated;
revoke execute on function public.zwilling_lernen_lesen() from authenticated;
