---
id: 20261112T104601Z-M2_reste-partiel-A_chef-train-1i6a
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: haute
lot: preuve-34
sujet: Preuve 34 MAJ @6ed86b3b45 : 334/336 ; seuls rouges = 431150 (reste-non-fait @40bd en conflit manifeste) ; p046 @1dd97bddd2 déclarée au manifeste
refs: 6ed86b3b45,1dd97bddd2,35505011a9
reponse-a: -
le: 2026-11-12T10:46:01.853Z
---

PREUVE D'ENSEMBLE M2 train 34 — MISE À JOUR (remplace …rjbq). Base origin/a/train34-1112 @35505011a9.
Branche de preuve : m2/preuve-34-ensemble-1112 @6ed86b3b45 (seule poussée).

① DÉJÀ DANS LE TRAIN : T17 @0ca01e469e, témoins @97b3612efe, p070-02 @0cf2420661.
② FUSIONNÉS : T12 @28c140689f, T15 @490d171f08, T22 @4a64486034, fautes-app @706c86fd22, reste-non-fait @b5c50d830c (ancienne tête, voir ③), p046 @1dd97bddd2.
③ CONFLITS (non résolus), TOUS sur supabase/baseline/manifest-abweichungen.json et contre le train pur aussi :
   - reste-non-fait @40bd6fb115 (la tête demandée) ;
   - T14 @53a502cd6e ;
   - T38 @5ca8e3700a (aussi c-eventlog-stand-ohne-transition-pglite) ;
   - b1 @3200589e9e.
   p046 n'est plus en conflit : résolu sur sa branche par merge du train (…0885).
④ BANCS sur la preuve (36 fichiers, 0 navigateur) : 334/336 verts. Ils couvrent les wagons, p046, les congés, M02, ETAT-CIBLE et les inventaires de migrations. Migrations jouées dans l'ordre sur PGlite : OK.
⑤ LES 2 ROUGES (M02 « aucun écart hors manifest-abweichungen » ; T12 « ETAT-CIBLE couvre chaque garde ») + manifeste rc=1 (2 écarts) : une seule cause, la 20261112431150 de reste-non-fait.
   - Le manifeste est corrigé sur sa tête @40bd6fb115, mais cette tête est en conflit sur le manifeste : elle n'entre pas dans la preuve.
   - L'entrée ETAT-CIBLE de read_from « kraftstoff:wochen_archiv » manque partout (sa branche n'a pas ETAT-CIBLE.json, qui vient de T12).
⑥ CORRIGÉ CHEZ MOI pendant la preuve : p046 (431140) n'était pas déclarée au manifeste (corps de dok_ablauf_ma_soll et planbar_medizinisch). Je l'ai ajoutée sous « ausstehend », juste après _zweck pour limiter les conflits d'union. Sur la branche p046 : M02 2/2, vergleich 0 écart, bancs du manifeste 64/64. Tête p046 = @1dd97bddd2 (remplace @535540c9ed).
   Anträge eigene (train 35) @ea23d2fe4e : M02 2/2, 0 écart. Le corps de app_state_spec_recht est déjà « ausstehend » sous 428500.

