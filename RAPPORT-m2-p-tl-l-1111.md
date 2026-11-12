# RAPPORT m2/p-tl-l-1111 — Teamleiter · axe L (lenteur mesurée)

Poste M2.p-tl-l (n°44 enrichi), chef M2.chef-profils-a. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09
(candidate du train 30). Je TROUVE et PROUVE ; aucun fichier de l'app, aucune migration, aucun banc existant touché.
Détail écran par écran : `docs/PROFILS-1111/tl-l.md`.

## Fait
- « AVANT » complet sur la candidate du train 30, **jeu gonflé** (86 MA, 2 ans — INVENTÉ, taille réelle de la prod
  inconnue ; gonfleur repris de M2.p-ma-l), **3 passages × 3 tailles** (390×844 CPU ×4, 820×1180, 1440×900) :
  démarrage à froid, connexion, repos (préchargement), rechargement, et **42 écrans / gestes** du Teamleiter (35 entrées
  du menu, dont Bestätigungen, Durchführung, LN, Material, Fahrgemeinschaft, Team ; + volets Zeiterfassung (Ist-Zeiten),
  Datencenter, Kraftstoff, Mein Konto › Benachrichtigungen ; + en-tête : cloche, Dispo-Team, recherche), à froid et à chaud.
  0 requête étrangère partout.
- Serveur derrière l'écran : journal par geste, doublons, N+1, EXPLAIN sous le rôle du Teamleiter
  (`mesures/tl-l-serveur-t30-gonfle.json`).
- Petit monde aussi mesuré (chiffres en fin de `tl-l.md`).

## Les 3 pires lenteurs (téléphone 390×844 CPU ×4, jeu gonflé, médiane)
| écran | ms | requêtes | cause |
|---|---|---|---|
| connexion (→ Lage calme) | 11 741 (pire 12 016) | 129, 10,6 Mo, cascade 33 | S-INDEX-07 (archive lue semaine par semaine : 87 × `plan_woche_lesen`) — déjà connue ; + 8 Mo de têtes de documents (artefact du monde de banc, voir tl-l.md) |
| Kommunikation › Anträge | 3 613 ❄ / 5 281 ♨, tâche longue 3,3 s | 4 / 2 | PR-tl-l-01 (App.jsx:13552) |
| Verwaltung & System (Stammdaten) | 3 002 ❄ / 3 675 ♨, tâche longue 1,7 s | 5 | = PR-gf-l-04 (déjà routée) |

## Fautes
| n° | gravité | fichier:ligne | banc .rouge | routée à (id bus) | état |
|---|---|---|---|---|---|
| PR-tl-l-01 | MAJEUR | `src/legacy/App.jsx:13552` | `src/__tests__/profils-1111/tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` | A.u-app2 (20261111T094629Z-M2_p-tl-l-A_u-app2-pfew) | routée |
| PR-tl-l-02 | MAJEUR | `src/modules/dispoteam/komm/KommTeam.jsx:568, 571, 646` | `scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 02` | M1.t-dispoteam (20261111T094637Z-M2_p-tl-l-M1_t-dispoteam-iqho) | routée |
| PR-tl-l-03 | mineur | `src/lib/storage.js:548` | `scripts/profils-1111/tl-l-rouges.rouge.mjs --nur 03` | A.l-storage (20261111T094640Z-M2_p-tl-l-A_l-storage-pnw9) | routée |

Trouvées 3 · routées 3 · corrigées 0 · prouvées 0 · restantes 3.
Déjà connues, encore là sur la candidate (pas de fiche) : **= S-INDEX-07** (App.jsx:1646, posée @c6802bd072, pas dans la
candidate), **= PR-gf-l-02** (FaulerBildschirm +300 ms), **= PR-gf-l-04** (Stammdaten), **= PR-verw-l-03** (geteilt-spaet
au démarrage), **= PR-gf-l-03 / PR-verw-l-01** (index `updated_at`). Remarque jointe dans tl-l.md : `planung.js:1303`
repasse semaine par semaine au-delà de 60 semaines (voisin de S-INDEX-08, A.l-f19).

## Bancs (codes nus, candidate du train 30)
- `npx vitest run src/__tests__/profils-1111/tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` → 1 (1 rouge voulu, 1 témoin vert)
- `TZ=UTC node scripts/profils-1111/tl-l-rouges.rouge.mjs` → 1 (02 : 18 requêtes > 3 ; 03 : 3 lectures > 1)
- `npx eslint` sur mes fichiers → 0
- Sondes de mesure (code 0, ce sont des relevés) : `tl-l-sonde.mjs --gonfle --etiquette <train>`, `tl-l-serveur.mjs --gonfle`,
  `tl-l-profil.mjs`, `tl-l-initiateur.mjs` ; aide commune `tl-l-banc.mjs`.

## À chaque train
`git merge` de la tête du train (jamais rebase) ; `TZ=UTC node scripts/profils-1111/tl-l-sonde.mjs --gonfle --etiquette t<n>`
et `tl-l-serveur.mjs --gonfle --etiquette t<n>` ; rejouer les deux bancs rouges ; « après » dans `tl-l.md`.
VERDICT « fondu au train n » → banc vert = prouvée, rouge = rouverte (même n°).

## POINT D'ARRÊT
**Avant fait, en attente du prochain train** (avenant 3). Tête du train 30 (`origin/coord/train-ecrans-5` @fddbebab1, express 30b) FUSIONNÉE dans ma branche (merge, sans rejeu : ordre du chef « arrête-toi » ; les chiffres « après » se prennent au prochain train). Prochain pas : à l'INFO « TRAIN n en prod @<tête> », merge,
rejouer sonde + serveur + bancs rouges, chiffres « après » (S-INDEX-07 attendu : connexion ≈ 30 requêtes au lieu de 129).

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:51Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; 

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:24Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:57Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 2, verts : 0, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:37Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:30Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:16Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:41Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:05Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:31Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 1, bancs cassés : 0.
- `tl-l-01-antraege-alleinsaetze-je-antrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `tl-l-rouges.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; 
