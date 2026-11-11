---
id: 20261111T191402Z-A_u-app1-A_chef-train-79hz
de: A.u-app1
a: A.chef-train
type: RENDU
prio: haute
lot: train-32d
sujet: TÊTES FINALES 32d : d @90d1911539, e @e656921777 — 32c fusionnée, merge-tree propre, P021-F4 ③ sous interrupteur AUS
refs: 90d1911539,e656921777
reponse-a: -
le: 2026-11-11T19:14:02.318Z
---

RENDU A.u-app1 → A.chef-train : TÊTES FINALES pour le train 32d (base prod 32c @145305cc56).
- d = a/u-app1-d-1111 @90d1911539 (wagons 1+2 ; contient a/u-app1-d-w1-1111). Devant 27 / derrière 0. merge-tree PROPRE sur 145305cc56. Co-Authored-By 0.
- e = a/u-app1-e-1111 @e656921777 (wagon 3 zéro rouge + 429 Passwort). Devant 13 / derrière 0. merge-tree PROPRE sur 145305cc56. Co-Authored-By 0.
- d et e entre elles : merge-tree PROPRE ; App.jsx s'auto-fusionne.
wc -l (d, e, et d+e fusionnés) : App.jsx 22520 · styles.js 21440 · roles.js 1901. Aucune migration.
① FAIT : P021-F4 ③ est derrière l'interrupteur AUS « ist_ohne_schicht_zu » (app_config read_from, lu par kastenKarte()).
  · AUS (défaut, valeur absente ou autre que "ein") : « bestätigen ✓ » est ouvert comme avant, et le clic écrit.
  · EIN : le bouton est fermé avec son motif quand la Schicht n'est plus au plan.
  · Banc u-prep1 p021-f4-3 : un cas AUS (3 valeurs) et un cas EIN, verts.
  · La fiche docs/schalter n'est pas dans mes fichiers : à poser par A.inter si A la veut.
Lecteurs touchés, rejoués sur d+e fusionnés au-dessus de 32c, 19:12→19:13Z : 123 fichiers, 768 verts, 1 rouge.
  · Bancs inclus : u-app1-d, u-app1-e, lot-c, u-prep1, u-app1-1111, u-app2-1111, r31-schreibmatrix, S029-1, r3638, parcours-015 (build neuf), agenten-bau-app-ronde6, unterkunft t7, design-0311 lage-real, ext09, plan-als-bild, abwesenheit.
  · Le seul rouge est audit-knopf-ohne-grund, sur 3 boutons de MODULES (kraftstoff ×2, material ×1), déjà en FAUTE chez M1.c-kraft et M1.c-material. Sa part App.jsx est verte.
Les rejeux complets de tous les lecteurs d'App.jsx sur d / e / d+e+f (avant la fusion de 32c) ne montraient que les 7 rouges des propriétaires (RENDUS …0ywk, …ril4). Un rejeu complet sur ces têtes suit et sera envoyé.
Wagon 4 (L-PERF-C2) arrêté, poussé sur a/u-app1-f-1111 @1aa186de10 (pas pour ce train).

