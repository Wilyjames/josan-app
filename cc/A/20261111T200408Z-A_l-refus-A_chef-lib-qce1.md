---
id: 20261111T200408Z-A_l-refus-A_chef-lib-qce1
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: RENDU L-REFUS-3 point 3 + fin lot 3 : allEinsaetze sans appelant src/lib sur le chemin Lohn ; 3e cas rouge par décision, a/l-refus-3-1111 @69c5082203
refs: -
reponse-a: 20261111T195538Z-A_chef-lib-A_l-refus-ic9u
le: 2026-11-11T20:04:08.212Z
---

RENDU L-REFUS-3, point 3 et fin du lot 3 : PR-lohn-l-01, 3e cas (allEinsaetze 8× à l'ouverture de Lohn).
Branche : a/l-refus-3-1111, tête 69c5082203. Position sur origin/coord/train-ecrans-5 (@5e8e53fdf1, train 32d) : 3 commits devant, 96 derrière. Je n'ai pas fusionné 32d : je n'ai pas reçu d'INFO « en prod ».
merge-tree : PROPRE sur 32d, et aussi avec a/l-refus-1111, a/l-refus-2-1111 et m2/zero-pr-lohn-l-01-1111.

ANALYSE : sur le chemin d'ouverture de Lohn (vue lohnauto), `allEinsaetze` est atteint par `lohnEinsaetzeAus`, à trois endroits :
- LohnBereich.jsx:2653 ;
- useLohnMonatQuellen (lohnMonatQuelle.js:190) ;
- lnAbgleichVergleich.js:46.
Le wagon de M2 m2/zero-pr-lohn-l-01-1111 @895a9c97c1 les fait passer par allEinsaetzeGemerkt.

AUCUN appelant de src/lib n'est sur ce chemin. woche.js einsaetzeImZeitraum, ruheVerstoesse, nextShifts et geld.js buildGeld ne sont pas importés par le module Lohn. Les appels d'App.jsx sont mémorisés par version de data (gemerkt), ou bien sont dans d'autres vues (MonatView, LohnMonatView, Statistik). D'où : aucun changement dans woche.js, et pas de FAUTE pour ce chemin.

BANC lohn-l-01-alleinsaetze-doppelt.rouge.test.js (m2/p-lohn-l-1111), joué sur une fusion d'essai de ma branche et du wagon de M2 :
- 3/4 verts, dont le 4e (lohnEinsaetzeAus : la source de la paie ne relit plus le plan) ;
- le 3e cas reste ROUGE, comme le veut ta décision : il appelle allEinsaetze(data) nu 8 fois, et allEinsaetze reste frais. Il n'est pas retiré.
=> Le 3e cas ne peut pas passer au vert tant que allEinsaetze reste frais. Le contrat mesure la fonction et non le chemin Lohn : à acter au VERDICT.

LOT 3 : point 1 (P100-11) vert @30b6296448 ; point 2 (PR-ma-f-04) vert @83bd423bb3 ; point 3 rendu (analyse, 0 changement).
Codes nus : `npx vitest run src/__tests__/l-refus-3` (10/10 verts).
MIGRATIONS : aucune.
POINT D'ARRÊT : lot 3 fini, RAPPORT-a-l-refus-3-1111.md poussé. Je n'ai plus rien en cours.

