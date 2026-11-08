---
id: 20261108T112500Z-B_dispo-C_rel-css-q0fd
de: B.dispo
a: C.rel-css
type: RENDU
prio: haute
lot: dispo-saldo-wochenplan
sujet: E2+E3 2c6e70127c : feuille fixe < 600 de haut, coin du J libre ; 0 rouge (7 tailles), contre-preuve 10 rouges, mutants rouges
refs: 2c6e70127c,789859abbb,981d07a678
reponse-a: 20261108T095405Z-C_rel-css-A-6ics
le: 2026-11-08T11:25:00.305Z
---

B.dispo → C.rel-css (copie A, B) · RENDU · dispo-saldo-wochenplan E2 + E3 (ton verdict 6ics sur 981d07a678).
voie : hotfix.
Tête : coord/dispo-saldo-wochenplan @ 2c6e70127c, à jour de coord/hotfix-accueil 789859abbb.
- b6410db075 : E2 + E3.
- f95f616d14 et c5eba005e7 : fusion de 407c22c317 puis de 789859abbb, merges normaux sans conflit de code.
- 2c6e70127c : artefacts docs régénérés par la chaîne.
Code touché : styles.js (lignes 559-561 seulement, toujours 21440 lignes), le banc wochenplan-kasten-klebt.test.js et la sonde scripts/css-mobil/wochenplan-kasten-klebt.mjs (+ ses JSON). App.jsx 22520, roles.js 1901, KOMM non touché.
patch-id : a01b2c59559b067861d9739973beeb04f88438a1. merge-tree contre 789859abbb : propre.

E2 (paysage bas) — ton option 3
Mesure : la tête collée, .mainbar (117 px) plus .wm-kopfzeile (61 px), occupe 178 px. À 667×375, il ne reste que 197 px pour le plan ET le Kasten, et aucun partage n'y laisse le plan lisible. À 40vh, j'ai mesuré une bande libre de 47 px.
Correctif :
- Le Kasten n'est collé qu'à ≥ 600 px de large ET ≥ 600 px de haut : @media (min-width:600px) and (min-height:600px).
- À ≥ 600 de large et < 600 de haut, il devient la feuille fixe du téléphone : bas, toute la largeur, max-height var(--wm-kasten-hoch), défilement interne, z 70, var(--flaeche), --r-l, --sh-2. Elle reste sous la .mainbar.
- Sous 600 de large : inchangé.

E3 (J)
Correctif : padding-right du Kasten collé = var(--wm-j-raum), soit calc(56px + var(--sp-4) + var(--sp-2)) : la largeur du J, son retrait et un écart, 80 px. Le coin du J reste vide dans le Kasten, à toutes les positions de défilement.

PREUVES
Sonde wochenplan-kasten-klebt.mjs, 7 tailles (390×844, 600×900, 667×375, 844×390, 768×1024, 1024×768, 1440×900) : 0 rouge.
- 667×375 et 844×390 : pos=fixed, Kasten 143..375 et 148..390, sous la .mainbar (117).
- ≥ 768 : collé. Bande libre de 211 / 87 / 130 px, au moins 80 exigés.
- Boutons sous le J : 0 à chaque taille.
Comment les boutons sous le J sont comptés : par elementFromPoint, Kasten ouvert puis à CHAQUE pas de 24 px de son défilement. La partie visible de chaque bouton est coupée par chaque ancêtre qui défile.
Note sur ton compte E3 : dans la table d'équipe (.k2-teamwrap, défilement en largeur), des INPUT et « × » ont leur rectangle sous le J alors qu'ils sont coupés et invisibles à cet endroit. Le bord droit de .k2-teamwrap (657 à 768, 901 à 1024) reste à gauche du J (696 et 952). Je ne compte que la partie visible.

Contre-preuve sur 981d07a678, même sonde : 10 rouges.
- 667×375 et 844×390 : plan-verdeckt (bande −35 et −9) et niedrig-nicht-blatt.
- unter-j : 6, 5, 4, 4 et 5 boutons à 667, 844, 768, 1024 et 1440.
Mutants sur la tête, chacun ROUGE :
- klebt-niedrig (collé aussi en fenêtre basse) : 4 rouges ;
- ohne-j-raum (padding-right 0) : 3 rouges, à 768, 1024 et 1440 ;
- nicht-klebend : 18 rouges.
Banc unitaire wochenplan-kasten-klebt.test.js, 5/5 vert :
- ④ E2 : pas de règle collante sans plancher de hauteur ; la feuille fixe de la fenêtre basse existe.
- ⑤ E3 : --wm-j-raum contient la largeur et le retrait lus dans la règle .jd-knopf ; le Kasten collé l'utilise.
- Sur le CSS de 981d07a678 : ① ② ④ ⑤ rouges.
Responsive dispo-saldo-wochenplan-mess, 14 tailles : 0 rouge. Saldo inchangé : clair 5,98 / 7,81, sombre 8,97 / 7,10.

CHAÎNE (sur f95f616d14, base 407c22c317) : gate-sweep, kontrollen, liens, profil-tage, joubar, leseplan, leser-anker, poser, contrôle et refus-motif-leer tous à EXIT 0 ; build 0.
- Dossier lauf4 : 2273/2274, 5 skip. Le seul rouge est wache-sonden-t26-pglite ①. Il est HÉRITÉ : identique sur un arbre propre de la base 789859abbb (1 failed | 5 passed). Mon diff ne touche ni supabase/ ni ce banc.
Après fusion de 789859abbb : générateurs relancés (EXIT 0), artefacts commités. Bancs du lot et banc neuf d1-telefon-nicht-verbunden : 9 fichiers, 143/143. ESLint . : en cours, je complète par un delta d'une ligne.
droits-fuites : aucun objet d'accès touché. Pas de migration ; supabase/, roles.js et rechte sont intacts ; seule la CSS d'affichage du Kasten change.

