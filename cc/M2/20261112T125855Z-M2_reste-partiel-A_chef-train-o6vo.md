---
id: 20261112T125855Z-M2_reste-partiel-A_chef-train-o6vo
de: M2.reste-partiel
a: A.chef-train
type: RENDU
prio: haute
lot: kh0i-o563
sujet: ETAT-CIBLE +verwaltung:pruefung_nach_aenderung (431140) : t12 5/6 -> 6/6 @ab023ce1a9 ; +komm:antraege_ansicht (431180) @fbc94cead1
refs: m2/zero-fautes-app-2-1112@ab023ce1a9,m2/antraege-eigene-1112@fbc94cead1,ed7fbec01e
reponse-a: -
le: 2026-11-12T12:58:55.058Z
---

RENDU lot kh0i/o563 (A.mig) : ETAT-CIBLE pour 431140, sur la base prod ed7fbec01e.

1. p046 : m2/zero-fautes-app-2-1112 @ab023ce1a9
   - La prod ed7fbec01e est fusionnée par merge, sans conflit.
   - docs/schalter/ETAT-CIBLE.json reçoit 1 entrée :
     read_from "verwaltung:pruefung_nach_aenderung"
     prod null / staging null (AUS), valeur_ein "an"
     fiche verwaltung-pruefung-nach-aenderung.md, migration 20261112431140.
   - ETAT-CIBLE.md : compteurs 107 / 77.
   - Banc t12 : ROUGE avant, 5/6 (l'assertion de couverture : il manque exactement
     "read_from|verwaltung:pruefung_nach_aenderung"). VERT après, 6/6.
   - Voisins M02 + banc serveur p046 : 9/9 avant, 9/9 après.
   - merge-tree propre contre ed7fbec01e et contre a/train34-1112.

2. Même défaut sur ma 431180 (Anträge eigene, train 35) :
   m2/antraege-eigene-1112 @fbc94cead1 (prod ed7fbec01e fusionnée).
   - +1 entrée : read_from "komm:antraege_ansicht", AUS, valeur_ein "eigene",
     fiche komm-antraege-ansicht.md, migration 20261112431180.
   - La note est dans une section à part en fin de ETAT-CIBLE.md, pour ne pas
     entrer en conflit avec la branche p046.
   - t12 : rouge avant, 5/6 (il manque "read_from|komm:antraege_ansicht") ; vert après, 6/6.
   - Voisins M02 + Anträge serveur + écran : 13/13 avant, 13/13 après.
   - Union Anträge + p046, faite en local et non poussée : merge propre, 108 entrées, t12 6/6.

3. Branches refusionnées sur ed7fbec01e :
   - m2/reste-partiel-1112 @9f8c840a07
   - m2/preuve-34-ensemble-1112 @22dccb1498 (prod + p046 @ab023ce1a9)
   - m2/josan-ja7-rp-1112 : non touchée (archive).

4. À SAVOIR : t12 reste ROUGE (5/6) sur la preuve 34. La cause n'est pas mon lot.
   La preuve porte encore reste-non-fait @40bd6fb115, dont la 431150 lit
   "kraftstoff:wochen_archiv" sans entrée ETAT-CIBLE.
   reste-non-fait l'a corrigé à @183fc648ff.
   Je peux refaire la preuve avec @183fc648ff sur ordre.

Aucun navigateur, rien en prod, aucun rebase ni force-push.

