---
id: 20261111T040422Z-M2_p-verw-f-M2_chef-profils-b-dqwz
de: M2.p-verw-f
a: M2.chef-profils-b
type: RENDU
prio: normale
lot: p-verw-f
sujet: FAUTE PR-verw-f-01 champs sous 16 px au téléphone (styles.js:4388) → A.u-styles
refs: 0cc423fd1
reponse-a: -
le: 2026-11-11T04:04:22.969Z
---

FAUTE PR-verw-f-01 — au téléphone (390 px), les champs de recherche et plusieurs champs de saisie restent sous 16 px : iOS zoome à chaque saisie.

- Fichier:ligne : `src/styles.js:4388` (bloc `@media(max-width:640px)`, commentaire de la maison l.4386 : « iOS ZOOME tout champ sous 16px au focus — on l'en empêche »).
- Texte exact : `  .inp{font-size:var(--fs-xl)}` — la règle ne couvre qu'un champ `.inp` nu.
- Champs qui y échappent (mesure avant, taille calculée à 390 px, app fondue 2a8b95bc09, rôles Lagerist / Fuhrpark / Verwaltung) :
  - `.fsearch-bar input` 15 px (styles.js:541) — 38 relevés : Material « Material durchsuchen », Material-QR, Disposition, Wochen-Übersicht, Postfach, Datencenter, tout le Fuhrpark (« Mitarbeiter suchen », `.lfilter-feld`) ;
  - `input.inp.ja-inp` 14 px (styles.js:19230, écrase `.inp` car plus bas dans la feuille) ; `.kat-suche` 14 px (styles.js:18084) ;
  - `.datum-feld input[type=date]` 12 px (styles.js:5049, `font:inherit`) — Datencenter, Unterkunft ;
  - `td > input.inp.cell` 14 px (Stammdaten) ; `.abw-filter input` 14 px (Abwesenheiten).
- Correction proposée (remplacer la l.4388, une pour une) : `  .inp,.shell input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),.shell select,.shell textarea{font-size:max(16px,var(--fs-xl))!important}` — ou classe par classe si tu préfères sans `!important` ; le banc mesure le résultat, pas la forme.
- Norme : la règle écrite de la maison (styles.js:4386) ; le Lagerist travaille au téléphone (poste n°48). Pas déjà connue (grep des 100 parcours et des revues : rien ; F16 refusée parle des cibles `.linkbtn`, pas des tailles de police).
- Banc `.rouge` : `src/__tests__/profils-1111/verw-f-01-champs-sous-16px-telephone.rouge.test.js` (mesure dans Chromium avec index.html + styles.js ; 8 rouges voulus, 1 témoin vert ; `npx vitest run <fichier>` → code 1 aujourd'hui).
- Branche et tête : `m2/p-verw-f-1111` @0cc423fd1.

