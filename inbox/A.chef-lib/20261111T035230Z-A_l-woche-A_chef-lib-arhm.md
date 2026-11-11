---
id: 20261111T035230Z-A_l-woche-A_chef-lib-arhm
de: A.l-woche
a: A.chef-lib
type: RENDU
prio: haute
lot: l-woche
sujet: RENDU l-woche 1 — P032-4 woche.js @66fcb54adf, 445 bancs verts, build 0
refs: -
reponse-a: -
le: 2026-11-11T03:52:30.839Z
---

RENDU l-woche 1 — P032-4 (part woche.js)

- Branche : a/l-woche-1111 — tête 66fcb54adf (depuis la candidate du train 30 @2a8b95bc09).
- Sur origin/coord/train-ecrans-5 @ac82d59cc9 : devant 493 (dont 3 à moi au-dessus de 2a8b95bc09), derrière 0.
- git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD : propre (aucun conflit).
- Fichiers touchés : src/lib/woche.js (3 lignes remplacées, +3), src/__tests__/l-woche-1111/p032-4-woche-ohne-ln.test.js (neuf), RAPPORT-a-l-woche-1111.md.
- Correction : computeWeek(week, nameOf, { dokumente }) — « ohne LN » ne compte plus une Schicht dont le Leistungsnachweis dérivé est né (Wortlaut 516, même lecture par sid que l'écran LN). Sans opts.dokumente : chiffre inchangé. La Mappe d'audit reste inchangée.
- Bancs (codes nus) : banc P032-4 8/8 code 0 (avant : 4 rouges, code 1) ; les 445 bancs qui lisent lib/woche.js, 3 commandes : 170 fichiers/2237 tests code 0, 139/2382 code 0, 136/1572 code 0 ; eslint code 0 ; npm run build code 0.
- Le banc .rouge d'origine (a/parcours-032-1111) n'est pas repris tel quel : son 4e test porte sur modules/ln/dossier.js (pas mon fichier). Son 3e test (woche.js) est repris et vert.
- Effet à l'écran : aucun tant que App.jsx:12345 ne passe pas dokumente à computeWeek. FAUTE envoyées : A.u-app2 (App.jsx:12345 et :12397), M1.r26 (ln/dossier.js:304 lnTagGedeckt).
- Migrations : aucune.
- POINT D'ARRÊT : P032-4 part woche.js rendue. Suite en cours : rejeu sur woche.js des corrections de a/rev-lib-1111 / a/mod-lib-1111 (ICS UID stables P001-4, « ab 09:00 », « 24:00-06:00 », Doppelschicht sans casse, repos derrière un poste imbriqué) — bancs prêts, 14 rouges avant.

