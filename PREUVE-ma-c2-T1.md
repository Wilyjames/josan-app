# PREUVE ma-c2 T1 — C.rel-css — claude/ma-design-c2 @ e9aab694d5

Verdict : **À REPRENDRE** (périmètre : responsive de la feuille Einreichen, des formulaires et de la bascule-repli AntragModal).

## Contrôles
- Base : contient la prod 1e070f0f67 et claude/ma-design. Invariants : App.jsx 22520, roles.js 1901, styles.js 21440.
- Portes : liens --plan --controle « Rien à relancer » ; refus-motif-vide 0/7873. ESLint 0 sur le module et MaEinreichen.jsx. Build OK. Bancs ma-c2-einreichen et team-ma-t2a : 17/17.
- merge-tree : propre contre 1e070f0f67, claude/ma-design et claude/ma-design-c1. Conflits contre claude/ma-design-b2 4aa6c5fff5 : ANKER-APP-A-POSER.md et LIENS-LAUF-4.json (fichiers générés), plus scripts/maquette/vorschau.cjs.
- Bascule L20066 : MaC2Antrag si MQ_EINR.antrag et typ ∈ C2_ANTRAG_TYPEN, sinon AntragModal avec les mêmes props (shifts compris). Repli exact.
- 14 tailles × clair/sombre (RESPONSIVE-14x2-T1.log), avec un tap réel et elementFromPoint :
  - la feuille est en position:fixed, et l'hôte porte padding-bottom:env(safe-area-inset-bottom) ;
  - ≥ 1024 : fenêtre de 520 px centrée (écart au centre 0) ;
  - ✕ atteignable partout ;
  - Josan et le FAB chat ne passent jamais au-dessus de la feuille (hôte z 1000 contre 35 et 45) ;
  - aucun défilement horizontal.

## B1 (bloquant, régression fonctionnelle) — Krank pré-rempli à une date figée
MaC2Einreichen.jsx L210 : `<input id="wf-von" type="date" defaultValue="2026-11-09" />`. À côté, « Montag » (L211) et « 1 Tag · Arbeitstag » (L223) sont du texte figé de la maquette, qui ne suit pas le champ.
La prod (AntragModal) part d'un « von » vide, avec le refus « Bitte Datum wählen. ».
Ici, un seul tap envoie une Krankmeldung pour le 09.11.2026 (absence au plan). Le probe lit von=2026-11-09 à toutes les tailles.
Correctif : defaultValue vide (ou la date du jour calculée), et des textes « Montag » et « 1 Tag » calculés ou retirés.

## M1 (majeur) — « Senden » hors de l'écran sans défiler
.mx-sh-f est DANS le form .mx-sh-b qui défile. De plus, .mx-sheet porte aussi la classe mx-sh-b (deux zones de défilement imbriquées).
Le bouton est hors vue à l'ouverture :
- Krank : 320, 360, 375, 390, 568×320, 667×375, 844×390, 1024×768, 1280×800 ;
- Sonstige : 320, 568, 667, 844 ;
- Gespräch : 568.
Il reste atteignable en défilant (vérifié à 320, 844 et 1024).
En prod (AntragModal), le bouton est visible sans défiler à 320, 390 et 844×390. La palette prévoit .mx-sh-f flex:none, à côté de la zone qui défile.
Correctif proposé : sortir .mx-sh-f du form (`<button form="wform">`) et retirer mx-sh-b de .mx-sheet.

## M2 (majeur, critère explicite de la commande) — clavier ouvert : champ caché
Le clavier est simulé (hauteur ramenée à 55 %, tap réel sur chaque champ). Le champ actif sort de l'écran :
- 320×568 : Krank (wf-bem 297-355 pour 312), Gespräch, Sonstige ;
- 360×640 : Gespräch ;
- paysage 568×320, 667×375 et 844×390 : les 3 formulaires.
En prod, le champ reste visible aux mêmes tailles (320 : 116-212 pour 312 ; 844 : 67-150 pour 215). Cause probable : la même imbrication que M1.

## Mineurs
- m1 : tuiles « Häufig » coupées avec trait d'union (Leistungs-nachweis, Krankmel-dung, Einsatzlei-tung) de 320 à 430, et aussi dans la fenêtre de 520 px ≥ 1024. Le titre « Mitarbeitergespräch » est coupé de 320 à 390.
- m2 : MaEinreichen.jsx remplace EinreichenBlatt sans bascule MQ (le repli tient en une ligne, mais hors de MQ_EINR).
- m3 : conflits de merge-tree contre ma-design-b2 (voir plus haut), à résoudre au train.
- m4 : l'icône ⓘ de .mx-info est collée au texte.
- Vorschuss : la prod passe par le Bereich (formular.bereich). C2Vorschuss n'est monté que si modal=vorschuss, donc il n'est pas atteint depuis la feuille et n'a pas été testé en vrai (le rendu statique est couvert par le banc ④).
