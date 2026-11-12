# RAPPORT m2/p-ma-f-1111 — M2.p-ma-f (n°43 enrichi, Mitarbeiter, axe F)

Chef : M2.chef-profils-a. Base : candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Local seulement : build de prod (`VITE_MA_SCHLANK=an`, Supabase factice), monde PGlite `welt.mjs` (`TZ=UTC`),
double `pgrest.mjs`, Chromium, compte `p-rolle-mitarbeiter@bank.test`, horloge mer. 11.11.2026 09:00 Berlin.
Requêtes étrangères : 0. Erreurs de page : 0. Erreurs console : 0.

## Fait
- Banc commun `scripts/profils-1111/ma-f-banc.mjs` (build + monde + Chromium, mesure CSS sans aucun texte de personne).
- CSS : 22 écrans × 4 tailles (360×740, 390×844, 820×1180, 1440×900) — `ma-f-css.mjs`.
- **Team au téléphone 360/390 (urgent, avenants 1 et 3)** : 10 sous-écrans × 2 tailles — `ma-f-team.mjs`.
- Fonction : tous les écrans du profil (Plan, Heute, Stunden, Team, Tank, Material, menu, Profil, Suchen, Lage, Tutorial,
  cloche, navigation) — détail écran par écran dans `docs/PROFILS-1111/ma-f.md`.
- Chiffres : 6 fautes trouvées, 6 routées, 0 corrigée, 0 prouvée, 6 restantes ; 4 déjà connues revues encore là (sans n° neuf).

## Fautes
| n° | gravité | écran | fichier:ligne | destinataire | id du message | état |
|---|---|---|---|---|---|---|
| PR-ma-f-01 | MAJEUR | champs à 15/14 px au téléphone (Profil, Suchen, Abweichung, recherche Team) | `src/styles/ma-app.js:343-344,1350` ; `src/styles.js:16695` | A.u-styles | 20261111T041516Z-M2_p-ma-f-A_u-styles-w68t | routée |
| PR-ma-f-02 | MAJEUR | Team sur tablette tactile : menu retiré, inatteignable sans survol | `src/modules/maTabbar/maquette-tabbar.css:37-41` | M1.c-ma1 | 20261111T041538Z-M2_p-ma-f-M1_c-ma1-5p84 | routée |
| PR-ma-f-03 | MAJEUR | Retour arrière avec une feuille ouverte (8/8) : change d'onglet, menu/cloche/Suchen restent ouverts | `src/modules/maDesign2/Blatt.jsx:27` (+ menu, Suchen, Einreichen) | M1.c-ma2 | 20261111T042033Z-M2_p-ma-f-M1_c-ma2-jk1o | routée |
| PR-ma-f-04 | mineur | Team › Chats : heure non lue #00a884 sur blanc 3,03:1 | `src/lib/komm12-ma-premium.css:192` | M2.hotfix-team-css | 20261111T092919Z-M2_p-ma-f-M2_hotfix-team-css-krcz | routée |
| PR-ma-f-05 | mineur | Team à 360 : date de la tête coupée | `src/styles/ma-app.js:1456` (seuil 359→389) | M2.hotfix-team-css | 20261111T092922Z-M2_p-ma-f-M2_hotfix-team-css-j7nl | routée |
| PR-ma-f-06 | MAJEUR | Suchen : aucune Schicht à venir (non confirmée), passé d'abord | `src/components/MaSearch.jsx:34` | M1.c-components | 20261111T093322Z-M2_p-ma-f-M1_c-components-1goz | routée |

Note doublons (avenant 2, lu après l'envoi de PR-ma-f-01) : PR-tl-f-01 vise `styles.js:4388-4389` (`.inp`) ; PR-ma-f-01 vise
d'autres lignes (`ma-app.js:343-344,1350`, `styles.js:16695`) : fait neuf, même destinataire — à rattacher à PR-tl-f-01.

Déjà connues, vues encore sur la candidate (pas de nouveau n°) : P007-1 (Retour dans un fil Team), P004-08 (fiche Material),
P001-3 / P008-2 (pastille « Ist bestätigt » au premier rendu du Plan, encore là), P010-5.

Écarté (pas une faute) : un lien `/ma/<onglet>` au démarrage s'ouvre sur `/ma/plan` (ordre du 03.11, `lib/maStartPlan.js`) ;
cibles à 34–40 px agrandies à 44 px par un `::after` (`--mx-ziel`) ; contraste 4,29 sur une ligne SURVOLÉE d'Archiviert.


## Trains
- **Train 30 @b8f4157fed et express 30b @fddbebab1e** : fusionnés dans ma branche (merge, pas de rebase). Le 30b ne touche
  que `src/styles.js` et `src/styles/team.js`. Rejeu au Chromium (360/390) des fautes CSS de Team :
  PR-ma-f-04 ROUGE (3,03:1) · PR-ma-f-05 ROUGE (date coupée à 360) · PR-dispo-f-05 ROUGE (4,22:1, sonde de p-dispo-f) ·
  `km-kopfzahl` du showroom (fiche de p-lohn-f) ROUGE à **3,56:1** (blanc sur #a58332 ; le 1,10:1 venait d'une couleur
  `color(srgb …)` mal lue). Aucune n'est prouvée au 30b. Réponse : 20261111T093840Z-M2_p-ma-f-M2_hotfix-team-css-v9vn.
- PR-ma-f-01 : corrigée chez A.u-styles @8f516434de, pour le train 31. Le banc statique 01 reste rouge à tort (le résolveur
  ne lit pas `:is()`) : je jugerai au Chromium (`ma-f-css.mjs`).

## Teamleiter, axe F (repris de m2/p-tl-f-1111 @50d669b315, ordre du chef 09:20Z) — delta du train 30 / 30b
Bancs de p-tl-f joués tels quels sur ma tête (sans les committer ici ; ils vivent sur m2/p-tl-f-1111), build de prod du 30b.
- `npx vitest run src/__tests__/profils-1111/tl-f-css.rouge.test.js` → **1** (13 rouges, 1 témoin vert : comme sur la candidate).
- `TZ=UTC node scripts/profils-1111/tl-f-css-rouge.mjs --dist <30b>` → **1** : PR-tl-f-01 38 champs, PR-tl-f-02 12 textes,
  PR-tl-f-03 3 boutons de 40×40 : chiffres INCHANGÉS (leurs corrections sont chez A.u-styles @8f516434de, pour le train 31).
- `TZ=UTC node scripts/profils-1111/tl-f-rundgang.mjs --dist <30b>` → **0** : 36 écrans × 3 tailles, 0 débordement, 0 réponse
  ≥ 400, 0 erreur console ; champs < 16 px 136 / 236 / 246 et cibles < 44 px 8 / 351 / 1935 (avant : 8 / 351 / 1933 — +2 à
  1440, souris, non compté). Delta du train 30 (`git diff --name-only 2a8b95bc09 b8f4157fed` : MaFuerDich, AssistentFrage,
  FahrgemeinschaftBereich, KetteSteuerung, firmenkosten, verlauf/aktionen, quellenRegister) + 30b (styles.js, team.js) :
  écran par écran contre `tl-f-rundgang-train30.json` de p-tl-f, 45 écrans × tailles, 12 écarts, tous des MIEUX :
  contraste à 820 et 1440 sur Material 4→1, Kraftstoff 5→1, Unterkunft 9→5, Fahrgemeinschaften 5→1, Projekte 4→1,
  Mein Konto 4→2 ; champs et cibles inchangés partout ; 0 régression. Josan-Assistent « 332 contrastes » : lignes
  « geplant » éteintes exprès (déjà écartées par p-tl-f, tl-f.md l. 43-45). Aucune faute neuve.
  Relevés : `docs/PROFILS-1111/mesures/tl-f-rundgang-train30.json`, `tl-f-css-rouge-train30.json` (build du 30b).
- État : PR-tl-f-01, 02, 03 routées, non prouvées ; à rejouer au train 31.

## Bancs (codes nus, candidate @2a8b95bc09)
- `npx vitest run src/__tests__/profils-1111/` → 1 (rouges voulus : 01 ×10, 02 ×1, 04 ×1, 05 ×1 ; garde-fous verts)
- `node scripts/profils-1111/ma-f-06-suche-kommende.mjs` → 1
- `node scripts/profils-1111/ma-f-css.mjs` → 1 ; `ma-f-team.mjs` → 1 ; `ma-f-02-team-rail-tactile.mjs` → 1 ; `ma-f-03-retour-feuilles.mjs` → 1
- `npx eslint src/__tests__/profils-1111 scripts/profils-1111` → 0

## POINT D'ARRÊT
fini, attend le train 31 (dernière tête jouée : express 30b @fddbebab1e). Mitarbeiter : tous les écrans joués, 6 fautes routées ;
les fautes CSS de Team rejouées au 30b (rouges, réponse à M2.hotfix-team-css). Teamleiter : delta du 30b joué, rien de neuf.
Au train 31 : `git merge` de sa tête, nouveau build ; au Chromium : `ma-f-css.mjs` (PR-ma-f-01 : 0 champ < 16 px = prouvée),
`ma-f-team.mjs` (04/05), `ma-f-02…`, `ma-f-03…`, `ma-f-06…` ; Teamleiter : `tl-f-css-rouge.mjs` et `tl-f-rundgang.mjs` de
m2/p-tl-f-1111 (PR-tl-f-01/02/03). Vert → « prouvée au train 31 » ; rouge → réponse au destinataire avec `--reponse-a`.
Non conclu : double tap sur « Melden » d'Abweichung ; cibles < 44 px au bureau 1440 (relevées, non routées).

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:55Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:52Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:35Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:28Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 2 passed (4)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:39Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 3 passed (4)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:04Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 3 passed (4)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 3 passed (4)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 3 passed (4)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 1, bancs cassés : 0.
- `ma-f-01-champs-16px.rouge.test.js` (vitest) : code 1, rouge ; Tests 10 failed | 1 passed (11)
- `ma-f-02-team-rail-tactile.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `ma-f-04-05-team-tel.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 3 passed (4)
