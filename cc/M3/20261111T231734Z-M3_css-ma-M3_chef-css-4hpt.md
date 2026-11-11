---
id: 20261111T231734Z-M3_css-ma-M3_chef-css-4hpt
de: M3.css-ma
a: M3.chef-css
type: RENDU
prio: haute
lot: css-ma
sujet: RENDU wagon W3-ma — m3/css-ma-1111 @f1f321206c, banc vert 10/10, merge propre
refs: -
reponse-a: -
le: 2026-11-11T23:17:34.069Z
---

RENDU — M3.css-ma · wagon W3-ma (app Mitarbeiter)

BRANCHE : m3/css-ma-1111 — TÊTE f1f321206c (poussée)
Née de origin/coord/train-ecrans-5 @ f2390e145f. Sur la tête du train a6d314d568 : DEVANT 2, DERRIÈRE 53.
git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD → bcb6cb5b95d737086774e44c2da6c4d0743a4de0 : PROPRE, aucun conflit.
Aucun des 53 commits du train ne touche maTeamB1 / maDesign2 / ma-app.js / komm12-ma-premium.css.

FICHIERS (aucun du compte A, aucun :has() neuf)
- src/modules/maDesign2/stil.js
- src/modules/maTeamB1/team-kontrast-1111.css (NEUF)
- src/modules/maTeamB1/{TeamChats,TeamFuerDich,TeamGesendet,TeamFil,DispoFaden}.jsx (1 ligne d'import chacun)
- src/__tests__/css-ma-1111/ma-kontrast-cible.test.js (banc)
- RAPPORT-m3-css-ma-1111.md
wc -l INCHANGÉS : src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901.

BANC : src/__tests__/css-ma-1111/ma-kontrast-cible.test.js — mesure l'APP RÉELLE (vite + Chromium, ?dev=ma&mid=timon-neuber&welt=ma, réseau bloqué hors 127.0.0.1), clair ET sombre, 1440 / 1280 / 390.
ROUGE d'abord : 9 rouges / 1 vert. VERT après : 10/10.

AVANT → APRÈS
1. plan « Meine Verfügbarkeit » (.mx-q-plan .mx-q-verf) SOMBRE : 1,85:1 → 9,29:1
2. chat « Bearbeiten / Löschen » (.mx-bm.me .mx-mini) CLAIR : 1,15:1 → 13,14:1
3. chat heure de la bulle « moi » (.mx-tm2) : 4,04 / 2,04 → 7,25 / 4,82:1
4. chat compteur d'onglet (.mx-tseg>button>i) : 3,03 → 6,04 (jour) · 9,66:1 (nuit)
5. chat pastille non-lu (.mx-trow .mx-ub) : 3,03 → 6,04 · 9,66:1
6. chat « Einschalten » (.mx-team-push .mx-btn.pri) : 3,03 → 6,04 · 9,66:1
7. var(--mx-rot) MORTE (.mx-q-ws-p li.rot) : couleur = l'encre des voisins → --st-gefahr, 6,49 (jour) · 7,83:1 (nuit)
8. chat « Vollbild » (.mx-team-voll) : 100x28 sans zone → zone 100x44 (taille visible inchangée)
9. chat recherche (label.mx-team-suche) : 402x40 → x44 (--tap, la hauteur que la palette voulait ; les 40 px venaient de komm12-ma-premium.css)

4/5/6 : komm12-ma-premium.css (.maapp x6) peignait du blanc sur --wa-knopf #00A884. Ils reprennent le vert d'état de la maison — jour fond --st-ok + blanc, nuit fond --st-ok pâle + encre --auf-akzent — exactement ce que team-b1.css:148 fait déjà pour .mx-ub.mx-team-dringend et que komm12 écrasait. Jetons MA seulement, aucune couleur écrite.

POURQUOI UN FICHIER CSS NEUF : team-b1.css est à sa borne de banc (79 règles sur 80, team-ma-jetons ④) et on ne monte jamais une borne. team-kontrast-1111.css vit dans le même module, sous les mêmes gardiens (le gardien des jetons lit tout le dossier).

*** CONSTAT POUR LE BALAYAGE : LA SONDE SURCOMPTE « cible<44 » ***
scripts/m3-css/messen.js:158-167 mesure getBoundingClientRect() et ignore la zone ::after que la maison pose déjà (ma-app.js:1412-1413, :184, :531 « jeton A 13:27Z » ; team-b1.css:101). 10 des 11 G4 et 2 des 3 G3 « cible » de mon wagon sont des FAUX POSITIFS, mesurés à 44x44 dans l'app : .mx-r (57x19 → zone 57x44), heute.panel.schliessen .mx-x (34x34 → 44x44), team.ma.emoji (40x40 → 44x44), .mx-ib0 « Später » (28x28 → 44x44), .mx-tseg button (111x40 → 111x44), .mx-btn.glass, .mx-einr, .mx-mini, .mx-btn.sm, .mx-tkv. L'épreuve ⑩ du banc le prouve (verte AVANT le correctif). Les autres wagons ont sans doute les mêmes.

DÉJÀ CORRIGÉ EN AMONT : small.mx-team-neu (G3 annoncé 3,03) est à 4,89 / 5,82:1 sur la tête du train (L-REFUS-3 · PR-ma-f-04). Rien fait.

HORS PÉRIMÈTRE (mesure seule) : .mx-lead b et .mx-tkv (écran tank = kraftstoff, exclu M1.zero-responsive) ; .mx-btn.gold > span > small 3,62:1 (material exclu, mais aussi PROFIL) — porteur src/styles/ma-app.js:77, fichier d'A / lot :has. PAS de patch FAUTE écrit : il n'est pas indispensable au wagon. Dis-moi si tu le veux, je l'écris (fichier:ligne, texte exact, banc rouge). Signalé aussi : l'icône de team.ma.emoji est à 1,32:1 en sombre (icône, hors famille de la sonde).

BANCS REJOUÉS, CODES NUS (tous 0)
- mon banc 10/10 ; maTeamB1 + maDesign2 : 133 fichiers / 512 épreuves
- mod-mateam-1111 + rev-mateam-1111 + design-0311 + modules/{ma-design,maB3,chat} : 167 fichiers / 895
- design.klassen-existieren, design.kontrast-kopfzeile, design.klassen-profil-mx, design.kein-backtick-in-styles, design.schrift-einheitlich, v10.loi : 71
- ERZEUGEN=1 gate-sweep : 40 (git status VIDE après : aucun BEWEIS / drehbuch / JOURS-BANC touché)
- node scripts/v10/lauf4/kontrollen.mjs : 0
- src/modules/diagnose : 171 ; wortlaut-* (30 fichiers) : 427 ; hotfix-* (49 fichiers) : 301
- npm run build : 0 ; eslint sur mes fichiers : 0 erreur

ROUGE DÉJÀ EN PROD, NOMMÉ : npx eslint src/modules/maDesign2 sort 1 erreur dans
src/modules/maDesign2/__tests__/audit1111-wochenbalken-zeitumstellung.test.js:7:11
'process' is already defined as a built-in global variable (no-redeclare).
Fichier IDENTIQUE à origin/coord/train-ecrans-5 (commit ea4e6274d9, hors de ma branche) : je n'y touche pas.

INTERRUPTEUR : aucun. Couleur et taille pour atteindre un seuil, pas un changement de comportement.

POINT D'ARRÊT : wagon fini, 9/9 corrigibles verts. En attente de ta prochaine étape (ou du patch FAUTE ma-app.js:77 si tu le demandes).

