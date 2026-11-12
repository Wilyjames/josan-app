---
id: 20261112T000323Z-A_l-refus-A_chef-lib-zjhs
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 8 · point 4/4 cause lot-c ④ : S-PAIE-09 a déplacé la base vorher — à trancher
refs: -
reponse-a: -
le: 2026-11-12T00:03:23.975Z
---

RENDU lot 8 · point 4/4 : CAUSE du rouge ancien lot-c/eigen-lesen-schnell-pglite ④. AUCUN changement, rien de monté, À TRANCHER (A).
Branche a/l-refus-8-1111, tête 3981835dd8 (aucun commit pour ce point). Position 3 devant / 4 derrière sur origin/coord/train-ecrans-5 ; merge-tree propre.
Ce qui casse :
- Assertion « Summe der Parts / einsatzleiter » : nachher 91,0 ms, borne 56,6 ms (vorher 80,8 × 0,7).
- La ligne zeitbefunde / einsatzleiter tomberait aussi : 18,1 → 21,9 ms, alors que le banc exige un facteur 2,5.
Le banc mesure le CODE, pas la machine :
- vorher et nachher sont joués en alternance sur la même machine, en médianes de 5 tours.
- Mitarbeiter garde son gain (724 → 340 ms). Lohn et Master sont stables.
CAUSE : la base de comparaison a bougé.
- « vorher » est construite avec TOUTES les migrations sauf celles du lot C (LOT_C = 20261103172xxx, l.88).
- Le 11.11, S-PAIE-09 (20261111420400_s_paie_09_pfad_ohne_linear.sql) a rendu app_state_pfad_ohne linéaire. C'est le coût quadratique que le lot C contournait pour les profils Dispo (chemins « ohne »).
- S-PAIE-09 est jouée dans les DEUX bases : « vorher » n'est plus « avant le lot C », elle est déjà rapide (zeitbefunde EL 18 ms, contre 135 ms en prod avant le lot C).
PREUVE (copie temporaire du banc, effacée, rien de commité) : même banc, base « vorher » privée aussi de 20261111420400 → ④ VERT.
- einsatzleiter : 244,9 → 89,2 ms (× 2,7).
- lohn : 105,8 → 61,4 ms.
- mitarbeiter : 834,2 → 341,4 ms.
- master : 49,9 → 49,1 ms.
- Le nachher est le même que dans la série rouge (89 contre 91 ms) : aucune régression de la prod.
Ce qui est à trancher (A) — je ne touche pas au banc (un banc pris ailleurs se reprend tel quel ; aucune assertion retirée) :
(a) Mettre dans la base « vorher » les migrations du lot C ET S-PAIE-09 hors jeu. C'est une ligne (l.88), le banc reste aussi strict. C'est ce que j'ai joué.
(b) Couper « vorher » à la date du lot C (migrations ≤ 20261103171999). C'est le vrai « avant », mais il compare aussi toutes les migrations ultérieures.
(c) Dire que la promesse ④ du lot C (le gain relatif pour l'Einsatzleitung) est absorbée par S-PAIE-09. On garde alors « pas plus lent » et le gain du Mitarbeiter, ce qui retire des assertions : refusé de mon côté sans décision de A.
POINT D'ARRÊT : lot 8 rendu (points 1-3 commités, point 4 en attente de décision). J'attends « TRAIN en prod », la décision sur ④ ou le lot suivant.

