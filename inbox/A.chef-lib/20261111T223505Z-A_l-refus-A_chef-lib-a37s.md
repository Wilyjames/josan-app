---
id: 20261111T223505Z-A_l-refus-A_chef-lib-a37s
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU EXPRESS L-REFUS-6 3/4 : F-PLAN-06/07 planFolger, a/l-refus-6-1111 @df247972f6
refs: -
reponse-a: -
le: 2026-11-11T22:35:05.693Z
---

RENDU EXPRESS L-REFUS-6, faute 3/4 : F-PLAN-06 MAJEURE et F-PLAN-07 (planFolger).
Branche : a/l-refus-6-1111, tête df247972f6. Position : 3/8 (devant/derrière sur coord/train-ecrans-5). merge-tree : PROPRE.
CORRECTION : src/lib/dokument/planFolger.js, nombre de lignes du haut inchangé (modifs sur les lignes existantes, ajout en fin de module).
- F-PLAN-06 (l. 231, 251, 255, 455-456) : une naissance refusée (r.refus) note son id dans GEBURT_NACH_REFUS. Un passage qui la retient ensuite par la marque einmalJeTab compte geburtOffen : il n'est pas « sauber » et ne range PAS la signature appareil.
  - Le même onglet ne bat pas : la marque tient, comme R3.4 le veut.
  - Le rechargement retente la naissance. Réussie, l'id sort de la liste.
  - einmalJeTab.js n'est pas touché.
- F-PLAN-07 (l. 444) : la signature appareil porte anlass ([PLANFOLGER_REGEL, anlass, inhalt, vorher]). Un passage « laden » ne fait plus sauter le passage « plan » du même contenu.
BANC : src/__tests__/audit-plan-1111/planfolger-geraet.rouge.test.js (m2/audit-plan-1111 @989609fa9b), repris tel quel. Avant : 2 rouges. Après : 2/2 verts.
Bancs voisins (tous ceux qui citent planFolger) : 60 fichiers, 500 tests verts. BUILD : 0.
liens ⑦ : aucun écart neuf ; les 20 anciens portent sur rechte.js:133/177.
MIGRATIONS : aucune.
POINT D'ARRÊT : W4, T-03, F-PLAN-06/07 verts ; en cours : F-PLAN-03 (checkliste).

