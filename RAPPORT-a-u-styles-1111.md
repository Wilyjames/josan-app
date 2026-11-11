# RAPPORT — A.u-styles (branche a/u-styles-1111)

Poste : `src/styles.js` + `src/styles/` (seule fenêtre qui y écrit) — P061-5 + fautes CSS routées (M1, M2). Remplacer, jamais insérer.

## Base
- Départ : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30), puis `git merge origin/a/fix-styles-1111` @8886bbb4b0 (avance rapide, 6 commits, 10 lignes remplacées ; non refaits : P036-F2, P065-G4, P005-06, P092-4, F74, PH-H1).

## Fait
- **P061-5** (styles.js:15058-15059, heure du Kasten coupée « 07:00-15… ») : DÉJÀ CORRIGÉE dans la base par ccd7c8945 (Revue einsatzsteuerung 13, dans la candidate du train 30), avec son banc `src/__tests__/rev-einsatzsteuerung-1111/p061-5-kasten-uhrzeit-abgeschnitten.test.js`. Lignes réelles relues : `.wm-zeit{flex:0 0 auto;…}` et `.wm-marke{margin-left:auto;flex:0 1 auto;overflow:hidden;white-space:nowrap;…}` = exactement la correction du rapport 061. Je ne la refais pas (« ne refais rien de ce qui est poussé »). **Aucune ligne de styles.js touchée par moi.**
- Ajout : banc de garde aux trois tailles `src/__tests__/u-styles-1111/p061-5-uhrzeit-drei-groessen.test.js` (règle lue dans le vrai fichier + squelette Chromium 390 / 820 / 1440). Preuve du rouge : avec les deux lignes d'avant ccd7c8945 remises (essai local, retiré), 2 rouges (règle + 1440) ; 390 et 820 sont des témoins (verts avant et après). À 390 la largeur de carte est supposée (toute la largeur), pas relevée à l'écran.

## Lot 2 — fautes CSS ouvertes des parcours 001–050 (une par commit, lignes REMPLACÉES)
| faute | fichier:ligne | avant → après | banc (src/__tests__/u-styles-1111/) |
|---|---|---|---|
| 026-2 | src/styles.js:14305 | ` overflow-wrap:break-word}` → ` overflow-wrap:break-word;max-width:min(22rem,80vw)}` | 026-2-refus-motif-telefon (1 rouge → 2 verts) |
| 023-F3 | src/styles/scrollFein.js:86 | `.content .sec-b:has(>.drow)>.drow{…}` → `…>.drow,.content .sec-b:has(>.drow)>:first-child{scroll-snap-align:start}` | 023-f3-kraftstoff-schnapp-telefon (1 rouge → 3 verts) |
| P035-2 | src/styles/refonte/kommunikation.js:221 | à la suite : `.rf-komm-antr .antrag-btns>button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}` | p035-2-antrag-knopf-gesperrt (2 rouges → 3 verts) |
| P007-2 | src/styles/refonte/maapp.js:197 | à la suite : `.maapp.maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra,.mx-team-gruppe,.mx-team-alle) .mx-txt{overflow-wrap:anywhere}` | p007-2-langes-wort-bleibt-im-faden (9 rouges → 9 verts, 390/820/1440 × 3 fils) |

- P007-2 : le rapport 007 proposait de changer src/styles/ma-app.js:1615. Ce fichier est GÉNÉRÉ (scripts/maquette/palette-zu-modul.cjs:639 ; banc octet pour octet maDesign2/mq2-generator-regen, rouge dès qu'on y touche). Tranché : la règle vit dans la feuille refonte du Mitarbeiter, chargée après, spécificité plus haute ; ma-app.js et le générateur intacts. Seul `overflow-wrap` change (pas l'interligne du fil de groupe).
- Les bancs des trois premières sont les bancs `.rouge` des parcours, repris tels quels (téléphone 390) ; ils ne mesurent pas 820/1440 (fautes propres au téléphone, ou règle sans taille pour P035-2).
- Lignes : scrollFein.js 102, refonte/kommunikation.js 285, refonte/maapp.js 198, ma-app.js 1871 — identiques avant/après.
- Non prises (pas dans mes fichiers) : P007-3 (exige OfflineLeiste.jsx + ma-shell.css du module ; la part CSS seule ne suffit pas), P029-5 (UnterkunftHaeuser.jsx).
- Bancs du lot : `npx vitest run` des 60 fichiers qui lisent ma-app / refonte / scrollFein / nwahl-refus + u-styles-1111/ → 61 fichiers, 331 verts, code 0. eslint des bancs : 0. Suite complète non rejouée.

## Hotfix Team CSS (ordre de Wilfrid) — branche À PART a/u-styles-hotfix-1111 @6d5f61e32d
- Point 1 (« Für meine Abteilung übernehmen ») : src/styles/team.js:1161, règle `.teamapp .au-prow+.btn{…}` à la suite ; banc src/__tests__/u-styles-hotfix-1111/p1-… 5 rouges → 5 verts (1440/820/390/360). Mesuré sur squelette (le monde local n'a pas de tâche « übernehmbar »).
- Points 2, 3, 4 : règles dans src/modules/dispoteam/komm/ (kommRahmen.css:70-75, KommTeam.jsx:1187, .km-voll) → M1.t-dispoteam (INFO + RENDU FAUTE sur le bus).
- Téléphone 390/360, 7 onglets rejoués en local : aucun défilement de page ; 2 défauts du module routés (Anfragen `.pv` sans ellipse, `km-geb-pv` à 360).
- Captures (hors dépôt) : scratchpad de la session, dossier hf/ (p1-avant/apres-1440/390.png, tel-390/360-<onglet>.png, planche-390.png).

## Bancs (codes nus)
- `npx vitest run src/__tests__/u-styles-1111/` → 1 fichier, 4 tests verts, code 0.
- `npx vitest run` des 4 bancs voisins (rev-einsatzsteuerung-1111/p061-5, parcours-005-1111/p005-06, parcours-065-1111/g4, parcours-092-1111/zeiterfassung-telefon-sichtband) → 4 fichiers, 9 tests verts, code 0.
- Suite complète : non rejouée (aucune ligne de source modifiée).

## Les trois `wc -l` (avant = après)
- src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901

## Fautes routées / patchs
- Boîte du bus : vide au 11.11 04:43Z. Branche a/u-styles-prep-1111 : n'existe pas encore sur origin (aucun PATCHS-STYLES/ à relire).
- F91, F16 : refusées, non rouvertes.

## Depuis le lot 2
- F22b eslint (fd7a0f5e5c) : breiteFein.js:43 et :45 (imports débranchés remplacés par un commentaire, 109 lignes), sim5-o8-feuille-six-langues.test.js:104 (la fonction morte est jugée). eslint --quiet 0 ; 56 tests voisins verts.
- Hotfix, branche a/u-styles-hotfix-1111 @1ec0d6070a : point 1 (team.js:1161) + HOTFIX-TEAM-1 (styles.js:12680, cale .mobbar-platz retirée en plein écran au téléphone ; 6 verts ; à l'écran local scrollHeight 844/844 et 740/740).

## POINT D'ARRÊT (relève, 11.11 08:35Z)
Têtes : a/u-styles-1111 (ce commit WIP), a/u-styles-hotfix-1111 @1ec0d6070a. Les trois wc -l : 22520 / 21440 / 1901.
NON FAIT, à reprendre dans cet ordre :
1. **Correctif « anywhere » NON POSÉ** (alerte train 31, ordre de Wilfrid du 13.09 : aucune règle de texte en `overflow-wrap:anywhere`) : `src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js` est ROUGE sur cette branche (vu dans mon dernier passage : 1 rouge). À poser : PATCHS-STYLES/FIX-STYLES-ANYWHERE.md d'origin/a/u-styles-prep-1111 (styles.js:871 et :2805, `break-word` à la place d'`anywhere`, 2 lignes pour 2) ; et MA P007-2 (src/styles/refonte/maapp.js:197) emploie aussi `anywhere` → la remplacer sur la même ligne par la borne de largeur de bulle du patch P007-2 du préparateur, banc p007-2 gardé à 9 verts. Puis `git diff 2a8b95bc09 HEAD -- src/styles.js src/styles | grep '^+.*anywhere'` doit rendre vide. RENDU n°3 avec le code nu de ce banc et des bancs parcours-005/065/092.
2. `src/__tests__/v10.loi.test.js` ③c (« le document commité n'a pas dérivé de sa source ») : vu ROUGE dans le même passage ; pas établi s'il l'est déjà sur la base 2a8b95bc09 — à rejouer sur la base avant de conclure.
3. **PR-verw-f-01** (bus …btmr, NON accusé) : champs sous 16 px au téléphone, styles.js:4388. Banc repris en `.rouge` (u-styles-1111/verw-f-01-…rouge.test.js, 8 rouges + 1 témoin). La correction proposée par M2 (ligne 4388 avec `.shell input…!important`) a été ESSAYÉE puis retirée : le banc reste 8 rouges (son squelette n'a sans doute pas d'ancêtre `.shell`, ou des règles plus bas gagnent) — relire le squelette du banc avant de choisir le sélecteur ; styles.js n'est pas modifié.
4. Demandes du chef (04:07Z) non commencées : Team au bureau 1440/1900 (7 onglets) et thème sombre, à poser sur la branche hotfix si la règle vit dans src/styles ; la forme du bouton dans todo/components/TeamAufgaben.jsx:52 (sinon FAUTE à M1.c-divers1).
5. PATCHS-STYLES suivants du préparateur (HOTFIX-TEAM-<n>, 051-F6) ; merge de origin/coord/train-ecrans-5 après le deploy du train 30 (jamais rebase), puis les trois wc -l.
Note : le commit 54810daad0 porte une ligne Co-Authored-By (poussé avant le rappel, pas de force-push) ; aucun autre.
