# K-PETITS-CORRECTIFS — preuves (ordre n°38 du COORD2, fenêtre du COORD3)

Date : 19.12.2026 (UTC). Lot : `origin/reprise/c2-petits-correctifs-1219` @ `b7684880d0`. Essai : HEAD `c3/train-essai-4` @ `78d2c61890`.
Merge-base : `0b08af51ce`. Diff `git diff 0b08af51ce b7684880d0` sous la pathspec paie (lohn, src/modules/lohn, woche.js, AbwesenheitenView.jsx, vertretungQuelle.js, maLohnSicht.js, lohnPruefung.js) et migrations exclues par nom.

## Comptes

- 133 chemins dans le diff du lot. 0 chemin de paie par le nom. 1 migration exclue par nom (non ouverte).
- 132 chemins examinés (= les 132 du brief) : 53 blobs identiques à l'essai, 75 versions différentes, 4 absents.
  (Le brief disait 56 / 72 / 4 : 3 fichiers « différents » de plus ici, car je compare au blob de HEAD au même chemin.)
- 75 différents : 47 ont le blob exact du lot dans `git log HEAD -- <fichier>`, remplacé ensuite par l'essai ; 28 sont réécrits par l'essai, à une date postérieure, avec la reprise du même lot (preuve ci-dessous).
- 4 absents : 3 périmés (patchs déjà appliqués dans l'essai), 1 récupéré (`docs/plan-1217/audit/AUDIT-10-4.md`).

| verdict | nombre |
|---|---|
| COUVERT | 131 (53 identiques + 75 différents + 3 absents périmés) |
| RÉCUPÉRÉ | 1 |
| EXCLU paie | 0 |
| EXCLU migration (nom, non ouvert) | 1 |

## Méthode de preuve

1. Identique : `git rev-parse b7684880d0:<f>` = `git rev-parse HEAD:<f>`.
2. Version du lot dans l'histoire de l'essai : on parcourt `git log HEAD -- <f>` ; le blob du lot y est, puis un commit plus récent de l'essai le remplace.
3. Réécrit : `git cherry HEAD b7684880d0` donne 15 commits du lot sans patch-id égal ; pour chaque fichier, le dernier commit de l'essai est postérieur à celui du lot, la reprise du lot existe dans l'essai, et chaque ligne ajoutée par le lot (merge-base → lot) absente à l'identique de HEAD a été contrôlée par ses jetons : soit présents dans HEAD, soit remplacés par une version plus récente (ex. `import("supabase.js")` → `appSupabase` par appTor ; `MODI.map` → `sichtbar` ; `b.lesung.map` → filtre des €).
4. Absents : contenu du lot comparé au fichier cible de l'essai.

## Absents

| fichier | verdict | preuve |
|---|---|---|
| `docs/plan-1217/compte2/besoins/zielUebung-sucheFuer.patch` | COUVERT (périmé) | ses 2 lignes + sont dans HEAD:`src/modules/v2/ansicht/zwilling/zielUebung.js` l.10 (blame `abcba37af52 `) et l.61 (blame `abcba37af52 `) |
| `docs/plan-1217/compte2/besoins/ziel-haus-1219-exclusion.patch` | COUVERT (périmé) | ses 2 lignes + sont dans HEAD:`src/modules/v2/ansicht/haus/__tests__/ziel-haus-1219.test.js` (blame `abcba37af52`) |
| `docs/plan-1217/compte2/besoins/zielUebung-sucheFuer.md` | COUVERT (périmé) | note BESOIN qui demande d'appliquer les 2 patchs ci-dessus : déjà appliqués (même blame) |
| `docs/plan-1217/audit/AUDIT-10-4.md` | RÉCUPÉRÉ | absent de l'essai ; `docs/plan-1217/audit/AUDIT-10-4-MZ.md` (l.4) le cite comme « rapport de départ » → posé tel quel (doc seule, ni écran ni logique : pas de clé) |

## Exclus

| fichier | verdict | preuve |
|---|---|---|
| `supabase/migrations/20261218510000_v2_buero_offen.sql` | EXCLU migration | exclu par le nom avant lecture (règle « migrations exclues ») ; non ouvert |

## Fichiers présents (53 identiques + 75 différents)

| fichier | verdict | preuve |
|---|---|---|
| `docs/plan-1217/audit/AUDIT-09-10.md` | COUVERT par fdd0b7c3a4 | blob du lot = version de `67287c9a67` dans `git log HEAD -- f` ; remplacée ensuite par `fdd0b7c3a4` (2026-12-18) |
| `docs/plan-1217/audit/AUDIT-17.md` | COUVERT par 78d2c61890 | blob identique `1eaf62386a` au lot et à l'essai |
| `docs/plan-1217/audit/AUDIT-RESTE-C2.md` | COUVERT par 78d2c61890 | blob identique `710a0ea782` au lot et à l'essai |
| `docs/plan-1217/etat/P.md` | COUVERT par fdd0b7c3a4 | blob du lot = version de `67287c9a67` dans `git log HEAD -- f` ; remplacée ensuite par `fdd0b7c3a4` (2026-12-18) |
| `docs/schalter/ETAT-CIBLE.json` | COUVERT par 3dca893214 | blob du lot = version de `3161c063f6` dans `git log HEAD -- f` ; remplacée ensuite par `3dca893214` (2026-12-18) |
| `docs/schalter/concept-v2-audit-10-4-1219.md` | COUVERT par 464e3d9d0d | lot `6f5dac7f27` (2026-12-18T23:51:40+01:00) < essai `464e3d9d0d` (2026-12-19T04:02:50+01:00) ; reprise du commit du lot dans l'essai : `b9b6b945b1`b9b6b945b1 ; 3 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `docs/schalter/concept-v2-audit-18-20-1219.md` | COUVERT par 723d616907 | lot `4b0bf31525` (2026-12-18T23:30:41+01:00) < essai `723d616907` (2026-12-19T02:18:47+01:00) ; reprise du commit du lot dans l'essai : ligne 8 (Rückweg « app identique à l'octet ») réécrite par `723d616907` ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `docs/schalter/concept-v2-audit-reste-1219.md` | COUVERT par 78d2c61890 | blob identique `1b12faa5ac` au lot et à l'essai |
| `docs/schalter/concept-v2-audit-zwilling-1218.md` | COUVERT par d3716ab3db | blob du lot = version de `67287c9a67` dans `git log HEAD -- f` ; remplacée ensuite par `d3716ab3db` (2026-12-18) |
| `docs/schalter/concept-v2-ecran-modi-1218.md` | COUVERT par 78d2c61890 | blob identique `3644cb76db` au lot et à l'essai |
| `docs/schalter/concept-v2-ecran-steuerung-1218.md` | COUVERT par 78d2c61890 | blob identique `a718f0c75e` au lot et à l'essai |
| `docs/schalter/concept-v2-ecran-szenarien-1218.md` | COUVERT par 78d2c61890 | blob identique `d98a9cd7f1` au lot et à l'essai |
| `docs/schalter/concept-v2-fristen-fragil-1219.md` | COUVERT par 78d2c61890 | blob identique `c4332b86ca` au lot et à l'essai |
| `docs/schalter/concept-v2-inverse-reel-1219.md` | COUVERT par 78d2c61890 | blob identique `af4830cd7d` au lot et à l'essai |
| `docs/schalter/concept-v2-liste-karte-1219.md` | COUVERT par 78d2c61890 | blob identique `e8e8c0bbe5` au lot et à l'essai |
| `docs/schalter/concept-v2-maxalter-1219.md` | COUVERT par abcba37af5 | blob du lot = version de `723d616907` dans `git log HEAD -- f` ; remplacée ensuite par `abcba37af5` (2026-12-19) |
| `docs/schalter/concept-v2-pilot-1218.md` | COUVERT par 78d2c61890 | blob identique `ed1f46517c` au lot et à l'essai |
| `docs/schalter/concept-v2-population-1219.md` | COUVERT par cc102efa60 | blob du lot = version de `723d616907` dans `git log HEAD -- f` ; remplacée ensuite par `cc102efa60` (2026-12-19) |
| `docs/schalter/concept-v2-ziel-haus-1219.md` | COUVERT par 8879ec971f | blob du lot = version de `b9b6b945b1` dans `git log HEAD -- f` ; remplacée ensuite par `8879ec971f` (2026-12-19) |
| `docs/schalter/concept-v2-zwilling-echt-1218.md` | COUVERT par d3716ab3db | blob du lot = version de `a8848bd39a` dans `git log HEAD -- f` ; remplacée ensuite par `d3716ab3db` (2026-12-18) |
| `docs/schalter/concept-v2-zwilling-graphe-1219.md` | COUVERT par 78d2c61890 | blob identique `265bbeaeba` au lot et à l'essai |
| `docs/schalter/concept-v2-zwilling-reel-1219.md` | COUVERT par 78d2c61890 | blob identique `28b26d5385` au lot et à l'essai |
| `docs/schalter/concept-v2-zwilling-suite-1218.md` | COUVERT par 37ece350e1 | blob du lot = version de `501ac3d18b` dans `git log HEAD -- f` ; remplacée ensuite par `37ece350e1` (2026-12-19) |
| `docs/v2-1216/rapports/C2-LANGUE-1219.md` | COUVERT par 78d2c61890 | blob identique `46a7300ec3` au lot et à l'essai |
| `scripts/c2-langue/__tests__/pruefen.test.js` | COUVERT par 78d2c61890 | blob identique `0bdf16763d` au lot et à l'essai |
| `scripts/c2-langue/dateien.txt` | COUVERT par 78d2c61890 | blob identique `c1d212c02c` au lot et à l'essai |
| `scripts/c2-langue/pruefen.mjs` | COUVERT par 78d2c61890 | blob identique `05c8c7132b` au lot et à l'essai |
| `scripts/c2-paie/RAPPORT-1219.md` | COUVERT par 78d2c61890 | blob identique `f03001362e` au lot et à l'essai |
| `scripts/c2-paie/graphe.mjs` | COUVERT par 32300e1ecc | blob du lot = version de `8933ca7705` dans `git log HEAD -- f` ; remplacée ensuite par `32300e1ecc` (2026-12-19) |
| `src/__tests__/design.klassen-existieren.test.js` | COUVERT par 60d3ba112b | lot `0f3c2885e8` (2026-12-18T23:32:13+01:00) < essai `60d3ba112b` (2026-12-19T12:21:55+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/hooks/useC2Quellen.js` | COUVERT par fe9b5fb296 | blob du lot = version de `9e4af07e67` dans `git log HEAD -- f` ; remplacée ensuite par `fe9b5fb296` (2026-12-19) |
| `src/modules/planspiel1215/host/pupitre/__tests__/lesen-pur-1218.test.js` | COUVERT par 78d2c61890 | blob identique `2a507cf9e6` au lot et à l'essai |
| `src/modules/planspiel1215/host/pupitre/lesenPur.js` | COUVERT par 78d2c61890 | blob identique `45f1ed8536` au lot et à l'essai |
| `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` | COUVERT par 5f15a68cfd | lot `0f3c2885e8` (2026-12-18T23:32:13+01:00) < essai `5f15a68cfd` (2026-12-19T12:17:44+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/tagesbericht/components/TagesberichteTeam.jsx` | COUVERT par e4371fd176 | blob du lot = version de `c325737d2b` dans `git log HEAD -- f` ; remplacée ensuite par `e4371fd176` (2026-12-19) |
| `src/modules/v2/__tests__/paie-garde-graphe-1219.test.js` | COUVERT par 3b9d270484 | blob du lot = version de `8933ca7705` dans `git log HEAD -- f` ; remplacée ensuite par `3b9d270484` (2026-12-19) |
| `src/modules/v2/anschluss/QuellenBand.jsx` | COUVERT par 2593e4c2de | lot `b64f7bc5ef` (2026-12-19T00:03:37+01:00) < essai `2593e4c2de` (2026-12-19T14:49:43+01:00) ; reprise du commit du lot dans l'essai : `7cd71a8bd9`7cd71a8bd9 ; 0 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js` | COUVERT par 374d95f630 | blob du lot = version de `7cd71a8bd9` dans `git log HEAD -- f` ; remplacée ensuite par `374d95f630` (2026-12-19) |
| `src/modules/v2/anschluss/__tests__/maxalter-heiss-1219-browser.test.jsx` | COUVERT par 78d2c61890 | blob identique `afc2bbc8b4` au lot et à l'essai |
| `src/modules/v2/ansicht/V2Krise.jsx` | COUVERT par a0dfb4b1a2 | lot `cd213afdae` (2026-12-18T23:31:44+01:00) < essai `a0dfb4b1a2` (2026-12-19T05:27:07+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/V2Vergleich.jsx` | COUVERT par a5ebd876d5 | lot `f726c0f38c` (2026-12-18T23:31:06+01:00) < essai `a5ebd876d5` (2026-12-19T04:54:59+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/berichtZeile.jsx` | COUVERT par 78d2c61890 | blob identique `21540435f2` au lot et à l'essai |
| `src/modules/v2/ansicht/choix/choixWelt.js` | COUVERT par 6d76f35529 | lot `596e2e2bd6` (2026-12-18T23:42:28+01:00) < essai `6d76f35529` (2026-12-19T05:28:03+01:00) ; reprise du commit du lot dans l'essai : `6d76f35529`6d76f35529 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/fristen/V2Fristen.jsx` | COUVERT par 1dde3dd61e | blob du lot = version de `45c5595f86` dans `git log HEAD -- f` ; remplacée ensuite par `1dde3dd61e` (2026-12-19) |
| `src/modules/v2/ansicht/fristen/__tests__/fristen-8-3-8-4-1219.test.jsx` | COUVERT par 78d2c61890 | blob identique `552d2d0c74` au lot et à l'essai |
| `src/modules/v2/ansicht/fristen/fristenBild.js` | COUVERT par 78d2c61890 | blob identique `b8bc91f920` au lot et à l'essai |
| `src/modules/v2/ansicht/fristen/fristenHost.jsx` | COUVERT par 8ec54390d1 | blob du lot = version de `45c5595f86` dans `git log HEAD -- f` ; remplacée ensuite par `8ec54390d1` (2026-12-19) |
| `src/modules/v2/ansicht/haus/__tests__/fragilitaet-fahrzeug-1219.test.js` | COUVERT par 78d2c61890 | blob identique `25782e1b89` au lot et à l'essai |
| `src/modules/v2/ansicht/haus/__tests__/ziel-haus-1219.test.js` | COUVERT par 3d3443b875 | blob du lot = version de `eec009d603` dans `git log HEAD -- f` ; remplacée ensuite par `3d3443b875` (2026-12-19) |
| `src/modules/v2/ansicht/haus/hausSchalter.js` | COUVERT par 5d82ff62ba | blob du lot = version de `6d76f35529` dans `git log HEAD -- f` ; remplacée ensuite par `5d82ff62ba` (2026-12-19) |
| `src/modules/v2/ansicht/inverse/InverseEcht.jsx` | COUVERT par 4de90cd5d8 | blob du lot = version de `3809d328b4` dans `git log HEAD -- f` ; remplacée ensuite par `4de90cd5d8` (2026-12-19) |
| `src/modules/v2/ansicht/inverse/StrategieGF.jsx` | COUVERT par 78d2c61890 | blob identique `78fa4a18ac` au lot et à l'essai |
| `src/modules/v2/ansicht/inverse/__tests__/inverse-reel-1219.test.jsx` | COUVERT par f460fcc617 | blob du lot = version de `3809d328b4` dans `git log HEAD -- f` ; remplacée ensuite par `f460fcc617` (2026-12-19) |
| `src/modules/v2/ansicht/inverse/reelSchalter.js` | COUVERT par 96d7796d6a | blob du lot = version de `3809d328b4` dans `git log HEAD -- f` ; remplacée ensuite par `96d7796d6a` (2026-12-19) |
| `src/modules/v2/ansicht/inverse/reelWelt.js` | COUVERT par a8e50ef16a | lot `596e2e2bd6` (2026-12-18T23:42:28+01:00) < essai `a8e50ef16a` (2026-12-19T06:05:41+01:00) ; reprise du commit du lot dans l'essai : `6d76f35529`6d76f35529 ; 7 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/inverse/strategieWelt.js` | COUVERT par 78d2c61890 | blob identique `9cc9858122` au lot et à l'essai |
| `src/modules/v2/ansicht/karte/ListeKarte.jsx` | COUVERT par 78d2c61890 | blob identique `e9fcf62b9e` au lot et à l'essai |
| `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219-chromium.test.js` | COUVERT par 78d2c61890 | blob identique `45d5eb5afe` au lot et à l'essai |
| `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` | COUVERT par 2593e4c2de | lot `336412efdb` (2026-12-18T23:23:17+01:00) < essai `2593e4c2de` (2026-12-19T14:49:43+01:00) ; reprise du commit du lot dans l'essai : `3860bdfab2` (liste-karte-1219 ② repris) ; 5 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/karte/modell.js` | COUVERT par f8f5873a46 | blob du lot = version de `cb5839e187` dans `git log HEAD -- f` ; remplacée ensuite par `f8f5873a46` (2026-12-19) |
| `src/modules/v2/ansicht/karte/schalter.js` | COUVERT par 78d2c61890 | blob identique `099c906ce1` au lot et à l'essai |
| `src/modules/v2/ansicht/karte/stil.js` | COUVERT par 78d2c61890 | blob identique `47aeda7d43` au lot et à l'essai |
| `src/modules/v2/ansicht/lage/V2LageVoll.jsx` | COUVERT par 23a44fa718 | lot `f726c0f38c` (2026-12-18T23:31:06+01:00) < essai `23a44fa718` (2026-12-19T14:00:08+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 3 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/pilot/V2Pilot.jsx` | COUVERT par 4833e8cb99 | lot `00d2f3c3b2` (2026-12-18T23:28:56+01:00) < essai `4833e8cb99` (2026-12-19T09:40:08+01:00) ; reprise du commit du lot dans l'essai : `da739dcf72`da739dcf72 ; 0 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx` | COUVERT par 44fa8ad15a | blob du lot = version de `da739dcf72` dans `git log HEAD -- f` ; remplacée ensuite par `44fa8ad15a` (2026-12-19) |
| `src/modules/v2/ansicht/pilotbranche/__tests__/pilot-branche-1219.test.jsx` | COUVERT par da739dcf72 | lot `00d2f3c3b2` (2026-12-18T23:28:56+01:00) < essai `da739dcf72` (2026-12-19T04:58:35+01:00) ; reprise du commit du lot dans l'essai : `da739dcf72`da739dcf72 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx` | COUVERT par 3d18d4530e | lot `6fc8265c8a` (2026-12-18T23:20:37+01:00) < essai `3d18d4530e` (2026-12-19T08:31:50+01:00) ; reprise du commit du lot dans l'essai : `a5ebd876d5`a5ebd876d5 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/terrain/V2TerrainMa.jsx` | COUVERT par a5ebd876d5 | lot `6fc8265c8a` (2026-12-18T23:20:37+01:00) < essai `a5ebd876d5` (2026-12-19T04:54:59+01:00) ; reprise du commit du lot dans l'essai : `a5ebd876d5`a5ebd876d5 ; 0 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/zwilling/BueroEcht.jsx` | COUVERT par 4ad224729d | blob du lot = version de `67287c9a67` dans `git log HEAD -- f` ; remplacée ensuite par `4ad224729d` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/GraphKarte.jsx` | COUVERT par f0742cb453 | blob du lot = version de `e6ffc0b94c` dans `git log HEAD -- f` ; remplacée ensuite par `f0742cb453` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/ReelModi.jsx` | COUVERT par 4833e8cb99 | lot `982d547d1b` (2026-12-18T23:28:44+01:00) < essai `4833e8cb99` (2026-12-19T09:40:08+01:00) ; reprise du commit du lot dans l'essai : `b71e1b07a4`b71e1b07a4 ; 6 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/zwilling/V2Zwilling.jsx` | COUVERT par a94c5ebbcc | lot `ba42524cac` (2026-12-18T23:07:56+01:00) < essai `a94c5ebbcc` (2026-12-19T13:08:56+01:00) ; reprise du commit du lot dans l'essai : `f00f0d2330`f00f0d2330 ; 23 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ansicht/zwilling/__tests__/buero-offen-1218-pglite.test.js` | COUVERT par 78d2c61890 | blob identique `a1e4cfd311` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218-chromium.test.js` | COUVERT par 78d2c61890 | blob identique `f79b658e91` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-audit-1218.test.jsx` | COUVERT par 4f17863d3c | blob du lot = version de `67287c9a67` dans `git log HEAD -- f` ; remplacée ensuite par `4f17863d3c` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218-chromium.test.js` | COUVERT par 78d2c61890 | blob identique `54e95d8479` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-d2-1218.test.jsx` | COUVERT par 76a0f941e5 | blob du lot = version de `2eea965e07` dans `git log HEAD -- f` ; remplacée ensuite par `76a0f941e5` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218-chromium.test.js` | COUVERT par 78d2c61890 | blob identique `d256483235` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-echt-1218.test.jsx` | COUVERT par 78d2c61890 | blob identique `2beba83f88` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219-chromium.test.js` | COUVERT par 78d2c61890 | blob identique `9e208aebbd` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-graphe-1219.test.jsx` | COUVERT par c4bac2db4b | blob du lot = version de `e6ffc0b94c` dans `git log HEAD -- f` ; remplacée ensuite par `c4bac2db4b` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-reel-1219.test.jsx` | COUVERT par c4bac2db4b | blob du lot = version de `ffbf90b2dc` dans `git log HEAD -- f` ; remplacée ensuite par `c4bac2db4b` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218-chromium.test.js` | COUVERT par 49fa1c7e93 | blob du lot = version de `c127ffc2ef` dans `git log HEAD -- f` ; remplacée ensuite par `49fa1c7e93` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/__tests__/zwilling-suite-1218.test.jsx` | COUVERT par 76a0f941e5 | blob du lot = version de `501ac3d18b` dans `git log HEAD -- f` ; remplacée ensuite par `76a0f941e5` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/echt.js` | COUVERT par 3482bb771c | blob du lot = version de `d07f096c67` dans `git log HEAD -- f` ; remplacée ensuite par `3482bb771c` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/graph.js` | COUVERT par fdea72c851 | blob du lot = version de `e6ffc0b94c` dans `git log HEAD -- f` ; remplacée ensuite par `fdea72c851` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/modell.js` | COUVERT par 78d2c61890 | blob identique `470b1c4ba4` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/reel.js` | COUVERT par fdea72c851 | blob du lot = version de `ffbf90b2dc` dans `git log HEAD -- f` ; remplacée ensuite par `fdea72c851` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/schalter.js` | COUVERT par 78d2c61890 | blob identique `facfbf087b` au lot et à l'essai |
| `src/modules/v2/ansicht/zwilling/stil.js` | COUVERT par cff1236f3d | blob du lot = version de `c325737d2b` dans `git log HEAD -- f` ; remplacée ensuite par `cff1236f3d` (2026-12-19) |
| `src/modules/v2/ansicht/zwilling/zielUebung.js` | COUVERT par abcba37af5 | blob du lot = version de `501ac3d18b` dans `git log HEAD -- f` ; remplacée ensuite par `abcba37af5` (2026-12-19) |
| `src/modules/v2/audit104/HeuteZuerst.jsx` | COUVERT par 42e589ec92 | lot `f66f78b5fa` (2026-12-18T23:38:46+01:00) < essai `42e589ec92` (2026-12-19T13:06:31+01:00) ; reprise du commit du lot dans l'essai : `f172f69a52` (« HeuteZuerst.jsx repris du compte 2 », audit104/** de l'essai ⊇ lot : diff essai→lot = 16+ / 482−) ; 5 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` | COUVERT par 69736bdc48 | lot `f66f78b5fa` (2026-12-18T23:38:46+01:00) < essai `69736bdc48` (2026-12-19T12:22:38+01:00) ; reprise du commit du lot dans l'essai : `f172f69a52` (« HeuteZuerst.jsx repris du compte 2 », audit104/** de l'essai ⊇ lot : diff essai→lot = 16+ / 482−) ; 11 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/audit104/erster.js` | COUVERT par 78d2c61890 | blob identique `22e97ad69e` au lot et à l'essai |
| `src/modules/v2/audit104/schalter.js` | COUVERT par 78d2c61890 | blob identique `6964f6351f` au lot et à l'essai |
| `src/modules/v2/audit104/zielPur.js` | COUVERT par 78d2c61890 | blob identique `4c7299a4cf` au lot et à l'essai |
| `src/modules/v2/auditreste/__tests__/audit-reste-1219.test.jsx` | COUVERT par 78d2c61890 | blob identique `d60ce605a6` au lot et à l'essai |
| `src/modules/v2/auditreste/reste.js` | COUVERT par 4833e8cb99 | blob du lot = version de `a5ebd876d5` dans `git log HEAD -- f` ; remplacée ensuite par `4833e8cb99` (2026-12-19) |
| `src/modules/v2/auditreste/schalter.js` | COUVERT par 78d2c61890 | blob identique `fc5f79befa` au lot et à l'essai |
| `src/modules/v2/kanal/__tests__/chat-ereignis-1219.test.jsx` | COUVERT par 19e4b79c04 | blob du lot = version de `9e4af07e67` dans `git log HEAD -- f` ; remplacée ensuite par `19e4b79c04` (2026-12-19) |
| `src/modules/v2/kanal/__tests__/einmal-1219.test.js` | COUVERT par 19e4b79c04 | blob du lot = version de `9e4af07e67` dans `git log HEAD -- f` ; remplacée ensuite par `19e4b79c04` (2026-12-19) |
| `src/modules/v2/kanal/chatEreignis.js` | COUVERT par 953e4d347d | blob du lot = version de `9e4af07e67` dans `git log HEAD -- f` ; remplacée ensuite par `953e4d347d` (2026-12-19) |
| `src/modules/v2/kanal/einmal.js` | COUVERT par 953e4d347d | blob du lot = version de `9e4af07e67` dans `git log HEAD -- f` ; remplacée ensuite par `953e4d347d` (2026-12-19) |
| `src/modules/v2/pilot/__tests__/pilot-1218.test.js` | COUVERT par 293e8a4d7b | lot `00d2f3c3b2` (2026-12-18T23:28:56+01:00) < essai `293e8a4d7b` (2026-12-19T10:28:46+01:00) ; reprise du commit du lot dans l'essai : `da739dcf72`da739dcf72 ; 13 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/pilot/__tests__/population-1219.test.js` | COUVERT par 72aa9b2ea6 | lot `00d2f3c3b2` (2026-12-18T23:28:56+01:00) < essai `72aa9b2ea6` (2026-12-19T05:13:15+01:00) ; reprise du commit du lot dans l'essai : `da739dcf72`da739dcf72 ; 3 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/pilot/branche.js` | COUVERT par 44fa8ad15a | blob du lot = version de `da739dcf72` dans `git log HEAD -- f` ; remplacée ensuite par `44fa8ad15a` (2026-12-19) |
| `src/modules/v2/pilot/pilot1218.js` | COUVERT par 50749f54ae | blob du lot = version de `a7d90436ed` dans `git log HEAD -- f` ; remplacée ensuite par `50749f54ae` (2026-12-18) |
| `src/modules/v2/pilot/plan.js` | COUVERT par 0b5725d9a0 | lot `0e669742b4` (2026-12-18T23:31:51+01:00) < essai `0b5725d9a0` (2026-12-19T14:05:35+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 0 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/pilot/population.js` | COUVERT par d08329d8d9 | blob du lot = version de `143fc0c045` dans `git log HEAD -- f` ; remplacée ensuite par `d08329d8d9` (2026-12-19) |
| `src/modules/v2/pilot/populationTor.js` | COUVERT par 78d2c61890 | blob identique `061734aa22` au lot et à l'essai |
| `src/modules/v2/pilot/profilSchalter.js` | COUVERT par 78d2c61890 | blob identique `8b06d20cb5` au lot et à l'essai |
| `src/modules/v2/ressourcen/kalender.js` | COUVERT par 78d2c61890 | blob identique `ebdbfd5f8c` au lot et à l'essai |
| `src/modules/v2/vergleich/__tests__/vergleich-r11-1219.test.js` | COUVERT par 3cfd35528d | lot `00d2f3c3b2` (2026-12-18T23:28:56+01:00) < essai `3cfd35528d` (2026-12-19T13:07:49+01:00) ; reprise du commit du lot dans l'essai : `da739dcf72`da739dcf72 ; 3 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/versprechen/__tests__/versprechen-1219.test.js` | COUVERT par d90b6e3b87 | blob du lot = version de `6d76f35529` dans `git log HEAD -- f` ; remplacée ensuite par `d90b6e3b87` (2026-12-19) |
| `src/modules/v2/versprechen/versprechen.js` | COUVERT par 4833e8cb99 | blob du lot = version de `6d76f35529` dans `git log HEAD -- f` ; remplacée ensuite par `4833e8cb99` (2026-12-19) |
| `src/modules/v2/ziel/__tests__/_kreuzWelt.js` | COUVERT par 78d2c61890 | blob identique `79b0251116` au lot et à l'essai |
| `src/modules/v2/ziel/__tests__/kreuz-8-1-1219.test.js` | COUVERT par d90b6e3b87 | lot `596e2e2bd6` (2026-12-18T23:42:28+01:00) < essai `d90b6e3b87` (2026-12-19T10:06:21+01:00) ; reprise du commit du lot dans l'essai : `6d76f35529`6d76f35529 ; 2 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ziel/__tests__/rahmen-audit08-1219.test.js` | COUVERT par 9b5fb068a3 | lot `596e2e2bd6` (2026-12-18T23:42:28+01:00) < essai `9b5fb068a3` (2026-12-19T11:45:13+01:00) ; reprise du commit du lot dans l'essai : `6d76f35529`6d76f35529 ; 2 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ziel/angespannt.js` | COUVERT par 78d2c61890 | blob identique `57bb670019` au lot et à l'essai |
| `src/modules/v2/ziel/gewinn.js` | COUVERT par 78d2c61890 | blob identique `f666ce145f` au lot et à l'essai |
| `src/modules/v2/ziel/hausregeln.js` | COUVERT par 78d2c61890 | blob identique `3ef6a3eb39` au lot et à l'essai |
| `src/modules/v2/ziel/probe.js` | COUVERT par 78d2c61890 | blob identique `5d5076ee58` au lot et à l'essai |
| `src/modules/v2/ziel/rahmen.js` | COUVERT par a8e50ef16a | lot `596e2e2bd6` (2026-12-18T23:42:28+01:00) < essai `a8e50ef16a` (2026-12-19T06:05:41+01:00) ; reprise du commit du lot dans l'essai : `6d76f35529`6d76f35529 ; 0 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/v2/ziel/strategie.js` | COUVERT par 78d2c61890 | blob identique `1ecd5b10b9` au lot et à l'essai |
| `src/modules/zwillingRegler/etape7/ReglerSeite.jsx` | COUVERT par 66a1debb2b | blob du lot = version de `8db89410d7` dans `git log HEAD -- f` ; remplacée ensuite par `66a1debb2b` (2026-12-19) |
| `src/modules/zwillingRegler/leitstand/fichenIndex.json` | COUVERT par 8e0f9c0d0f | lot `37963aacf6` (2026-12-18T23:44:08+01:00) < essai `8e0f9c0d0f` (2026-12-19T16:03:12+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 1 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `src/modules/zwillingRegler/messung/schalterManifest.json` | COUVERT par d26a76b20c | lot `196fa74e02` (2026-12-18T23:39:53+01:00) < essai `d26a76b20c` (2026-12-19T15:35:31+01:00) ; reprise du commit du lot dans l'essai : `707dffd257`707dffd257 ; 2 ligne(s) ajoutée(s) par le lot absentes à l'identique, réécrites par l'essai (jetons vérifiés) |
| `supabase/rollback/20261218510000_v2_buero_offen_inverse.sql` | COUVERT par 78d2c61890 | blob identique `0fea2ddd4e` au lot et à l'essai |

## Bancs

Aucun banc : le seul fichier récupéré est un rapport Markdown (aucun code, aucun banc ne le lit).

## Clés

Aucune : rien de visible, rien de logique n'est récupéré. fichenIndex ET schalterManifest à régénérer (scripts C).
