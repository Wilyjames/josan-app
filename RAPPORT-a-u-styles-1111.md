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

## Hotfix Team CSS (ordre de le propriétaire) — branche À PART a/u-styles-hotfix-1111 @6d5f61e32d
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

## Relève (11.11, après 08:35Z) — wagon u-styles n°3 + boîte du bus
Toutes les lignes ci-dessous sont REMPLACÉES (styles.js 21440 avant = après).

| faute | fichier:ligne | avant → après | banc (src/__tests__/u-styles-1111/) |
|---|---|---|---|
| anywhere (ordre du 13.09) — P005-06 | src/styles.js:871 `.antr-detail` | `overflow-wrap:anywhere` → `break-word` | v10.ein-wort-bricht-nicht-in-der-mitte (rouge → vert) |
| anywhere — P065-G4 | src/styles.js:2805 `.kf-item-g` | idem | idem |
| anywhere — P007-2 | src/styles/refonte/maapp.js:197 | `.mx-txt{overflow-wrap:anywhere}` → `{overflow-wrap:break-word}` | décision du chef ; banc p007-2-langes-wort-bleibt-im-faden RETIRÉ du wagon (9 rouges sans la borne de bulle) |
| PR-tl-f-01 = PR-gf-f-01 = PR-verw-f-01 = PR-ma-f-01 | src/styles.js:4389 | `.inp{font-size:var(--fs-xl)}` → même règle + `:is(.inp,input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=file]),select,textarea):not(#ios-zoom){font-size:var(--fs-xl)}` | verw-f-01-champs-sous-16px-telephone : 12 rouges → 13 verts (8 champs bureau + 4 Mitarbeiter + témoin) |
| PR-tl-f-02 = PR-gf-f-03 | src/styles.js:2888, :3337, :5060 | `${C.slate2}` → `${C.slate}` (2,64:1 → 5,9:1) | tl-f-02-03-slate2-und-44px : 9 rouges → verts (390/820/1440) |
| PR-tl-f-03 | src/styles.js:3671, :3673 | `40px` → `44px` (bloc max-width:1020px) | même banc : 2 rouges à 900 px → verts |
| PR-off-f-02 | src/styles.js:2773 | `padding:7px 14px` → `padding:calc(7px + env(safe-area-inset-top)) 14px 7px` | off-f-02-kein-netz-safe-area : 3 rouges → 3 verts |

Défauts trouvés et tranchés :
- **L'essai styles.js:4388 laissait 8 rouges** : la règle est à la ligne 4389 (4388 est `@media(max-width:640px){`), et `.inp` seul est battu par `.shell .ja.ja-gross .ja-inp` (0,4,0), `.fsearch-bar input`, `.kat-suche`, `.maapp .mx-fld input`… La 1re forme (`!important`) passait les bancs mais **dépassait de 1 le plafond `!important`** de la feuille (p0.design-premium, p2.phasec-premium ; on ne monte jamais une borne) → refaite sans `!important`, spécificité (1,1,1) par `:not(#ios-zoom)`. Plafonds verts.
- **PR-ma-f-01** : la part `ma-app.js` (généré) est couverte par la même ligne 4389 (règle plus spécifique que `.maapp .mx-fld input`) ; `.mam-inp` (styles.js:16695) aussi. **Aucune FAUTE au propriétaire de la maquette pour PR-ma-f-01.** Tablette 820 hors garde (la maison la borne à 640) : non touché.
- **PR-tl-f-03** : à 820 px les boutons font déjà 44 (styles.js:8259, `@media(max-width:820px)`) ; la faute réelle est entre 821 et 1020 px → banc à 900 px. La « famille » (.jw-knopf, .jd-g, .dt-leiste-alle, .nav-faden-stern) proposée par M2 n'est PAS posée (sans banc ni mesure).
- **Bancs statiques de M2** (profils-1111/tl-f-css PR-tl-f-01, ma-f-01 `_kaskade.js`) : ne lisent pas `:is()/:not(#…)` → restent rouges sur la forme posée ; leurs juges au navigateur et mon banc Chromium sont verts. Dit à M2.
- **v10.loi ③c** : VERT sur la base 2a8b95bc09 (worktree, 8/8, code 0) ; ROUGE sur ma tête : le document calculé `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` compte la clause 412 citée par mon banc p061-5 (2 → 3). Ce n'est pas mon fichier : non commité. Remède de la maison, une commande : `node scripts/v10/loi/wortlaut-abdeckung.mjs` (2 lignes du document, essayé puis remis). RENDU à A.
- Relu : fd7a0f5e5c (F22b eslint, breiteFein.js) gardé, eslint 0 ; 1e4d7609cf (WIP) fini (banc vert).
- Note : au commit 5b77d9621 seul, le banc tl-f-02-03 a 2 rouges à 900 px (PR-tl-f-03 vient au commit suivant).

## Bancs (codes nus) — tête de cette relève
- `npx vitest run src/__tests__/u-styles-1111` → 6 fichiers, 43 verts, code 0.
- `npx vitest run <329 bancs qui lisent styles.js / src/styles> v10.ein-wort-bricht-nicht-in-der-mitte` → 328 fichiers verts, 4146 tests verts, 1 rouge = v10.loi ③c (ci-dessus), code 1.
- v10.loi sur worktree de 2a8b95bc09 → 8 verts, code 0.
- `npx eslint --quiet src/styles/breiteFein.js src/__tests__/u-styles-1111/ src/__tests__/sim5-o8-feuille-six-langues.test.js` → 0.
- `git diff 2a8b95bc09 HEAD -- src/styles.js src/styles | grep '^+.*anywhere'` → vide.

## Les trois `wc -l`
- src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901

## Wagon u-styles n°4 (11.11, relève 2, par-dessus cffcfe21ed pris au train 31)
Lignes REMPLACÉES seulement (styles.js 21440 avant = après ; team.js 2 lignes remplacées).

| faute | fichier:ligne | avant → après | banc (src/__tests__/u-styles-1111/) |
|---|---|---|---|
| X3 (M1.r31, …hgov) | src/styles.js:12270 | `position:sticky;bottom:0;` → `position:static;` | wagon4-x3-dispo04-lohn03-tl01-tablette : 390 rouge → vert |
| PR-dispo-f-04 (M2, …3g2l/…15ko) + R29A-10 (M1.r29a, …vv10) | src/styles.js:18865-18866 | `@media screen and (max-width:640px){ .nav-faden-stern{…44} }` → `@media screen and (max-width:1024px),screen and (pointer:coarse){ .nav-faden-stern,td.no-print>.linkbtn{…44} }` | même banc : 820 rouge (10 px) → vert ; 390 vert ; 1440 témoin |
| PR-lohn-f-03 (M2, …ukve) | src/styles.js:8132 | + `min-width:var(--tap);justify-content:center` | même banc : 820 rouge (min-width 0) → vert |
| PR-tl-f-01 tablette (M2, …kl9c) | src/styles.js:4389 | la garde 16 px `:is(…):not(#ios-zoom)` passe de `(max-width:640px)` à `(max-width:1024px),(pointer:coarse)` (bloc fermé/rouvert sur la même ligne), sans !important | même banc : 820 rouge (13 px ; .inp, .inp.cell, .inp.mini, select) → vert |
| HOTFIX-TEAM-CSS-E (M1.t-dispoteam, …oed9) | src/styles/team.js:1050-1051 | pastille `.an-t` 24 px à -4 → 18 px à -8/-6, icône 14 → 11 px | hotfix-team-css-e-pastille-initialen : 3 rouges (58 px² sur les initiales) → 3 verts (390/820/1440) |

Tranché (Wortlaut l.143, P8 : « cibles tactiles … corriger tout ce qui n'est pas nickel en mobile ») :
- Tablette = `max-width:1024px` OU `pointer:coarse` (M2 mesure à 820 tactile ; R29A-10 à 820×844 sans dire tactile → les deux couverts). Souris à 1440 : inchangé.
- **PR-lohn-f-03 non reproduit en largeur** dans le banc synthétique (« Büro » 62 px avec la feuille réelle) ; au téléphone la grille `minmax(117px,1fr)` (styles.js:15639) tient déjà ≥ 117 px. Prouvé par le `min-width` calculé à 820 (0 → 44). Si la sonde de M2 reste rouge, l'élément de 33 px n'est pas l'onglet : à redemander à M2 avec le sélecteur.
- PR-tl-f-01 au téléphone, `.inp.cell` : déjà 16 px sur ma tête (règle (1,1,1) > `.inp.cell`) ; banc vert à 390.
- Non pris, laissés dans la boîte : V-04, V-05, V-22, V-23 (M1.r17b, …axpl) — corrections proposées ouvertes (« ou »), à mesurer sur l'écran réel ; wagon suivant.
- F91, F16 non rouvertes.

## Bancs (codes nus) — wagon n°4
- `npx vitest run src/__tests__/u-styles-1111` → 8 fichiers (+ hotfix-team-css-e = 9), 54 verts, code 0.
- avant correction (styles.js de cffcfe21ed) : wagon4-… 4 rouges / 8 ; hotfix-team-css-e 3 rouges / 3.
- `npx vitest run <148 bancs qui lisent styles.js / src/styles> ` (dont v10.ein-wort-bricht-nicht-in-der-mitte, p0.design-premium, p2.phasec-premium) → 147 verts, 1 rouge = r355-css-kommentare-build ③ sous charge (qualitaet.js, pas à moi) ; seul : 5/5 verts, code 0.
- bancs qui lisent team.js + ein-wort (4) + u-styles-1111 → 13 fichiers, 74 verts, code 0.
- eslint src/__tests__/u-styles-1111/ → 0. `+…anywhere` dans le diff → 0.

## Les trois `wc -l` (wagon n°4)
- src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901

## POINT D'ARRÊT
Jeton styles.js rendu au hotfix (A.hotfix-bureau, a/hotfix-ecrans-bureau-1111) ; wagon n°4 df9a00b525 rendu (A, A.chef-train, A.chef-uniques). Reste, relayé à A.hotfix-bureau (texte : src/__tests__/u-styles-1111/mesures/relai-hotfix-bureau.md) : H7 Datencenter tablette (…45yb), V-04/05/22/23 (…axpl), PR-ma-f-05 ma-app.js:1456 (fichier généré, …vk8a). Boîte vide. F91, F16 non rouvertes.
