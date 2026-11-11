---
id: 20261111T040950Z-M2_p-gf-f-M2_chef-profils-b-f9nw
de: M2.p-gf-f
a: M2.chef-profils-b
type: RENDU
prio: haute
lot: p-gf-f
sujet: FAUTE PR-gf-f-01 champs sous 16px zoom iOS
refs: -
reponse-a: -
le: 2026-11-11T04:09:50.809Z
---

FAUTE PR-gf-f-01 (MAJEUR, CSS, téléphone) — champs de saisie sous 16 px à 390 px : iOS zoome la page au focus.
Profil Geschäftsführung (chefin), 390×844 tactile, app locale (arbre du train 30 @2a8b95bc09).
MESURE AVANT : 216 champs < 16 px sur 375, sur 45 écrans du menu sur 66 (relevé : docs/PROFILS-1111/mesures/gf-f-01-champs.json).
RÈGLE : la maison l'écrit elle-même, src/styles.js:4386-4389 « iOS ZOOME tout champ sous 16px au focus — on l'en empêche » : `@media(max-width:640px){ .inp{font-size:var(--fs-xl)} …`. Cette règle (0,1,0) est battue par des règles plus précises et ne touche pas les champs sans .inp.
FICHIER:LIGNE et texte exact :
- src/styles.js:541 `.fsearch-bar input{…font-size:var(--fs-lg)…}` → 15 px : la recherche de module (« Personal durchsuchen », « Controlling durchsuchen »…) sur 41 écrans.
- src/styles.js:151 `.inp.cell{padding:7px 9px;font-size:var(--fs-md);border-radius:8px}` → 14 px : 90 champs (stamm, loehne, finanzen).
- src/styles.js:155 `.inp.sm{padding:9px 13px;font-size:var(--fs-md)}` → 14 px (todosall « Mitarbeiter »).
- src/styles.js:156 `.inp.mini{…font-size:var(--fs-md)…}` → 14 px : 14 champs « Ist von / Ist bis » de la Durchführung.
- src/styles.js:1126 `.inp.ta{…font-size:var(--fs-sm)…}` → 13 px : 31 zones de texte (stamm, defizit, unterkunft, « Aufgabe zuweisen »).
- src/styles/refonte/assistenz.js:199 `.ja-inp{…font-size:14px}` (couleur/taille en dur) ; src/styles.js:18084 `.kat-suche` et :20098 `.amp-inp` (font-size:var(--t-klein)) → 14 px ; `input.lfilter-feld` 15 px (7 écrans Fuhrpark) ; champs date du Nachweis-Paket (datencenter) et d'Unterkunft 12 px.
- src/styles/refonte/basis.js:68 : le commentaire dit « le téléphone garde 15 px … pas de zoom iOS » : 15 px zoome (le seuil est 16).
CORRECTION PROPOSÉE (une règle, à la fin du bloc téléphone de styles.js, après la ligne 4392) :
`@media(max-width:640px){.shell :is(input:not([type=checkbox],[type=radio],[type=range],[type=file]),select,textarea),.modal :is(input:not([type=checkbox],[type=radio],[type=range],[type=file]),select,textarea){font-size:max(16px,var(--fs-xl))}}`
(max(16px,…) : --fs-xl suit le réglage de taille de l'utilisateur et peut passer sous 16). Les cellules des tableaux de saisie denses gardent leur hauteur (clause 185 du Wortlaut, l.4032-4070 : seule la TAILLE DE CIBLE est dispensée ; la condition (c) demande « atteindre chaque ligne sans zoom »).
BANC ROUGE : scripts/profils-1111/gf-f-01-champs-16px.rouge.mjs — branche m2/p-gf-f-1111 @02026035b7 — code 1 aujourd'hui (« ROUGE PR-gf-f-01 — chefin 390 px : 216 champs < 16 px sur 375 (45 écrans sur 66) »), code 0 quand corrigé. Non déjà relevée par les 100 parcours ni les revues (cherché : « 16 px », « zoom »).

