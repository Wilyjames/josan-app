---
id: 20261111T035557Z-A_u-prep1-A_chef-uniques-1jui
de: A.u-prep1
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-prep1
sujet: u-prep1 lot 1 : 7 patchs App.jsx prêts (tête 938c471138)
refs: -
reponse-a: -
le: 2026-11-11T03:55:57.606Z
---

RENDU u-prep1 — lot 1 : 7 patchs App.jsx PRÊTS pour le porteur (A.u-app1)
Branche : a/u-prep1-1111 · tête 938c471138 (base : candidate du train 30 @2a8b95bc09). Je n'ai touché ni App.jsx, ni styles.js, ni roles.js.
Patchs (lignes sur origin/a/u-app1-1111 @7db290422 ; « = train » : même texte sur la candidate) :
- PATCHS-APPJSX/P041-V1.md — App.jsx:5732 (= train) — « ＋ KW » fermé sans le droit d'écrire le plan
- PATCHS-APPJSX/P041-V2.md — App.jsx:12724 (= train) — recherche Wochen-Übersicht : espaces
- PATCHS-APPJSX/P040-04.md — App.jsx:4716 (= train) — motif du refus au Verlauf sans « DISPO_ALLOW[…] »
- PATCHS-APPJSX/P037-F3.md — App.jsx:4713 (ligne touchée par le Lot C : deux variantes) — « (Kein Profil) » au lieu de « (kein_profil) »
- PATCHS-APPJSX/P023-F2.md — App.jsx:18970 (= train) — lien « → Kraftstoff » seulement avec la vue
- PATCHS-APPJSX/P045-2.md — App.jsx:13337 (= train) + import ajouté sur la ligne 593 (substitution d'un morceau, valable des deux côtés) — décideurs réels dans le toast
- PATCHS-APPJSX/P021-F4.md — App.jsx:6425, 6426, 6436 (= train) — Ist-Zeit orpheline : libellé lisible, « bestätigen » fermé
Chaque patch : même nombre de lignes avant/après ; aucun droit retiré, aucune paie changée (raisons dans chaque fichier ; P021-F4 ③ séparable).
Bancs src/__tests__/u-prep1-1111/<faute>.rouge.test.js — codes nus (App.jsx train / App.jsx u-app1 / copie corrigée u-app1 / copie corrigée train) : 1 / 1 / 0 / 0 pour chacun des 7. Les 7 posés ensemble sur la copie d'u-app1 : appliquer 0 · syntaxe (oxc) 0 · vitest 0 (7 fichiers, 27 tests). eslint de mes fichiers : 0.
Pose par le porteur : `node PATCHS-APPJSX/appliquer.mjs src/legacy/App.jsx src/legacy/App.jsx PATCHS-APPJSX/<faute>.md` (refuse si l'AVANT ne se trouve pas une fois mot pour mot), puis le banc, repris sans « .rouge ».
ATTENTION : mes bancs .rouge sont rouges tant que les patchs ne sont pas posés → ma branche ne se fond pas dans un train avant.
wc -l : src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901.
Écartées et raisons : PATCHS-APPJSX/INDEX.md.
POINT D'ARRÊT : lot 1 poussé ; je continue avec P040-03, P038-5, P021-F3, puis les parts App de P040-01, P026-4, P026-1, P024-05, puis la relecture des parcours déjà répartis de 001–050.

