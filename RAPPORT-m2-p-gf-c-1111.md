# RAPPORT — M2.p-gf-c (profil Geschäftsführung / Admin, axe C : collisions)

Branche `m2/p-gf-c-1111`, partie de `2a8b95bc09` (train 30 fondu). Passage 1, 11.11.2026.
Aucun fichier de l'app, aucun banc existant, aucune borne modifiés. Fichiers neufs seulement.

## Fait
- Harnais local des collisions : `scripts/profils-1111/gf-c-harnais.mjs` (build local, monde de banc PGlite, deux utilisateurs = deux contextes, deux onglets = deux pages, journal des écritures, frein sur une route ; 0 requête hors 127.0.0.1).
- 16 écrans du profil × 6 scénarios passés (navigateur, vitest sur les vraies portes, ou lecture du code et des migrations) : tableau dans `docs/PROFILS-1111/gf-c.md` §3.
- 13 fautes trouvées, chacune avec son banc `.rouge`, toutes routées.
- 4 fautes déjà connues citées par leur n° (P020-F8, P069-07, L1, P019-F7), pas renumérotées.
- 6 candidats lus mais pas encore prouvés (gf-c.md §4) : pas de numéro.

## Fautes : trouvées 13 · routées 13 · corrigées 0 (aucun VERDICT reçu) · prouvées corrigées 0

| n° | prio | sujet | propriétaire | id du message (propriétaire) |
|---|---|---|---|---|
| PR-gf-c-01 | haute | Baustellen-Adressen : clic+sortie SANS frappe réécrit la ligne périmée (saisie d'un collègue perdue) | M1.c-divers1 | 20261111T040406Z-M2_p-gf-c-M1_c-divers1-z8pt |
| PR-gf-c-02 | haute | Baustellen-Adressen « 🌍 prüfen » repose l'adresse d'avant le géocodage, marquée geprüft | M1.c-divers1 | 20261111T040428Z-M2_p-gf-c-M1_c-divers1-4bw0 |
| PR-gf-c-03 | haute | DROIT ÉCRASÉ — « ✎ Rollen » envoie le tableau entier depuis une liste périmée, setDroles ne vérifie | A.u-app2 | 20261111T040433Z-M2_p-gf-c-A_u-app2-6rtf |
| PR-gf-c-04 | haute | Schalter read_from : la fonction konfig réécrit la carte entière (bascule d'un collègue perdue, « ✓ Ges | M2.chef-serveur | 20261111T040437Z-M2_p-gf-c-M2_chef-serveur-ji1m |
| PR-gf-c-05 | normale | Koordination : Unteraufgaben et Anhänge écrits en liste entière — deux gestes du même écran se défont | M1.r31 | 20261111T040441Z-M2_p-gf-c-M1_r31-bw7y |
| PR-gf-c-06 | normale | Projekte › SOLL : un champ libre non touché réécrit sa valeur périmée au blur (saisie du collègue perd | M1.c-projekte | 20261111T040619Z-M2_p-gf-c-M1_c-projekte-tqpu |
| PR-gf-c-07 | haute | PAIE — la Sammelfreigabe n'écrit pas le Brutto libéré : une ligne corrigée après coup reste « freigege | M1.c-lohn1 | 20261111T040654Z-M2_p-gf-c-M1_c-lohn1-hqlk |
| PR-gf-c-08 | haute | PAIE — Monatsabschluss : la porte ferme « regulär » alors qu'une Klärung s'est ouverte pendant la questi | M1.c-durch | 20261111T040658Z-M2_p-gf-c-M1_c-durch-vk1v |
| PR-gf-c-09 | normale | PAIE — Klärung : un cas « geklärt » retombe en « Frage gesendet » depuis un écran périmé ; « Sende | M1.c-lohn1 | 20261111T040702Z-M2_p-gf-c-M1_c-lohn1-yxti |
| PR-gf-c-10 | normale | Anträge : « In Prüfung nehmen » depuis un écran périmé ressuscite une demande refusée et efface le mot | M1.c-antraege | 20261111T040706Z-M2_p-gf-c-M1_c-antraege-6fwb |
| PR-gf-c-11 | haute | PERTE — Mitteilungen « An ALLE »/« Senden » : setMsgs([...msgs]) du rendu d'avant la question efface les | A.u-app2 | 20261111T040712Z-M2_p-gf-c-A_u-app2-l1rr |
| PR-gf-c-12 | normale | Droit « Baustellen-Adressen bearbeiten » retiré en cours de session : l'écran périmé écrit, le serveur  | M2.chef-serveur | 20261111T040716Z-M2_p-gf-c-M2_chef-serveur-qy9l |
| PR-gf-c-13 | normale | Datencenter « Dokument bearbeiten » renvoie la catégorie non touchée et écrase le reclassement d'un coll… | M1.r30a | 20261111T040720Z-M2_p-gf-c-M1_r30a-l5qf |

PR-gf-c-03 est aussi parti à M2.chef-serveur pour la part edge (id `20261111T040724Z-M2_p-gf-c-M2_chef-serveur-x1i2`). Chaque faute a son double à M2.chef-profils-b (13 messages).

## Bancs (tous rouges VOULUS aujourd'hui ; verts quand la faute est corrigée)

`npx vitest run src/__tests__/profils-1111` → code 1 : 11 fichiers rouges, 15 tests rouges, 2 témoins verts.

| banc | code nu |
|---|---|
| `scripts/profils-1111/gf-c-01-baustellen-adresse-veraltet.rouge.mjs` | 1 |
| `scripts/profils-1111/gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` | 1 |
| `src/__tests__/profils-1111/gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` | 1 (1 rouge) |
| `…/gf-c-03-rollen-setdroles-veraltet.rouge.test.js` | 1 (2 rouges) |
| `…/gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` | 1 (1 rouge) |
| `…/gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` | 1 (2 rouges) |
| `…/gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` | 1 (1 rouge, 1 témoin) |
| `…/gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` | 1 (1 rouge) |
| `…/gf-c-08-abschluss-offene-klaerung.rouge.test.js` | 1 (1 rouge) |
| `…/gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` | 1 (1 rouge) |
| `…/gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` | 1 (1 rouge) |
| `…/gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` | 1 (2 rouges, 1 témoin) |
| `…/gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` | 1 (2 rouges) |

Sondes navigateur : `GF_C_DIST=<dossier> TZ=UTC node scripts/profils-1111/gf-c-NN-….rouge.mjs` (0 vert, 1 rouge, 2 banc cassé ; le build se fait seul si le dossier est vide). `eslint` sur les fichiers neufs : 0 erreur.
Les bancs 03, 04, 11 (en partie) et 13 sont des contrats de source : les fonctions edge et les écrans d'App.jsx ne s'importent pas sous vitest.

## Ce qui n'est pas prouvé
- Temps réel entre deux navigateurs, vraie coupure réseau, fonctions edge : pas jouables dans le banc.
- Lohn, Anträge, Projekte, Koordination, Datencenter, Papierkorb : prouvés sur les portes en vitest, pas au navigateur (le monde de banc n'a pas les lignes).
- Dédoublonnage fait contre les 100 parcours ; les revues `a/rev-*` n'ont pas été relues une à une (seulement les relevés groupe-1 à groupe-7).

## Passage 2 (11.11, demandé par le chef à 04:12Z)
- C1, C2, C3 TIENNENT → PR-gf-c-14 (haute, porte de paie), 15, 16 : bancs rouges, routées (14 et 16 → M1.c-antraege ; 15 → M1.c-zeit + A.u-app2 ; doubles au chef). Ids : 14 `20261111T041458Z-M2_p-gf-c-M1_c-antraege-dfai`, 15 `20261111T041519Z-M2_p-gf-c-M1_c-zeit-repx` et `20261111T041648Z-M2_p-gf-c-A_u-app2-9oja`, 16 `20261111T041644Z-M2_p-gf-c-M1_c-antraege-mpu5`.
- C4, C5, C6 ÉCARTÉS, avec la raison (docs/PROFILS-1111/gf-c.md §4).
- Dédoublonnage contre les branches de revue : PR-gf-c-01 et 02 sont DÉJÀ CORRIGÉES sur a/rev-stammdaten-1111 @43246066d8 (50483a8a9b), pas encore fondues — mes deux bancs y sont verts ; dit à M1.c-divers1 (id `20261111T041851Z-M2_p-gf-c-M1_c-divers1-u593`). Les 14 autres : aucune correction existante.
- Navigateur avec monde semé (sondes gf-c-*, aucun fichier du dépôt touché) : Projekte (06), Anträge (10), Lohn › Klärung (09), Lohn › Sammelfreigabe (07, cause : 2 Freigaben sans `brutto`), Koordination (05, même compte deux onglets), Datencenter (13) : tous ROUGES (code 1). Papierkorb : TIENT (double clic + deuxième utilisateur : 1 fiche, 1 marque, 1 ligne de journal ; code 0). Détail : gf-c.md §4, relevé `docs/PROFILS-1111/mesures/gf-c-passage-2.json`.
- Aucune faute neuve au passage 2 navigateur : pas de PR-gf-c-17.
- Bancs ajoutés : `gf-c-14-…` (1 rouge, 1 témoin), `gf-c-15-…` (1 rouge), `gf-c-16-…` (1 rouge, 1 témoin), sonde `scripts/profils-1111/gf-c-06-projekte-soll-blur.rouge.mjs` (code 1).
- Total : 16 fautes trouvées, 16 routées, 2 déjà corrigées ailleurs (01, 02 — à prouver quand le wagon sera fondu), 0 VERDICT reçu.
- Règle reçue à 03:57Z : plus de ligne Co-Authored-By dans les commits (les 4 premiers la portent, non réécrits).


## Rejeu au TRAIN 30 (prod @b8f4157fed) — fait par le chef M2.chef-profils-b, 11.11 ~09:35Z
Fenêtre archivée (quota de sessions du compte M2) ; rejeu fait par le chef sur cette branche après `git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC.
- 14 bancs vitest `src/__tests__/profils-1111/gf-c-*.rouge.test.*` : **14/14 encore ROUGES** (code 1 chacun ; aucune erreur d'import : ce sont les vraies assertions qui tombent ; les témoins restent verts).
- Sondes navigateur : `gf-c-01` code 1 (1 écriture pour 0 frappe, lieu final « Speyer » au lieu de « Mainz ») ; `gf-c-12` code 1 (droit retiré, écriture acceptée 200). 0 requête hors 127.0.0.1.
- Verdict : **aucune des 16 fautes n'est corrigée par le train 30** (aucun VERDICT reçu non plus). Fautes toujours ouvertes chez leurs propriétaires.
- Non rejouées cette fois (même faute déjà rouge en vitest) : sondes 05, 06, 07, 09, 10, 13.

## POINT D'ARRÊT
Train 30 rejoué (14/14 vitest + 2 sondes : tout rouge). Attend le train suivant (31).

**Passage 2 fini, attend le train suivant.** Pas de 3ᵉ passage (jauge d'usage du compte en alerte).
À chaque INFO « TRAIN n en prod @<tête> » : `git merge` de la tête (jamais rebase), rejouer les 16 bancs vitest + les sondes navigateur (`gf-c-01, 05, 06, 07, 09, 10, 12, 13`, `gf-c-sonde-papierkorb-doppelt`) ; vert = faute prouvée corrigée ; repasser les écrans touchés.

## Rejeu au TRAIN 31 (candidate @40295b7045) (prod @d39850566f) — par le chef M2.chef-profils, 11:38Z
Fenêtre archivée ; `git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC. Rouges : 13, verts : 1.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` : code 1, rouge ; Tests 2 failed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` : code 1, rouge ; Tests 1 failed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` : code 1, rouge ; Tests 1 failed | 1 passed (2)

## Rejeu au TRAIN 31 en prod (@d39850566f) — par le chef M2.chef-profils, 11:44Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 13, verts : 1, bancs cassés : 8.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 2, BANC CASSÉ (code 2) : [33m[INEFFECTIVE_DYNAMIC_IMPORT] [0msrc/lib/verlauf.js is dynamically imported by src/lib/storage.js, src/modules/diagnose/errorLog.js, src/modules/dokumentat ; 

## Rejeu au TRAIN 31 en prod — sondes navigateur rejouées (TMPDIR court : le 1er passage cassait Chromium) (@05b3aff10f) — par le chef M2.chef-profils, 12:03Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 20, verts : 2, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":1,"anforderungen_final":"alt","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":2,"exemple_champs":["freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"toast":"",
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 20, verts : 2, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":1,"anforderungen_final":"alt","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":2,"exemple_champs":["freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"toast":"",
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31e en prod (@341b2c658d) — par le chef M2.chef-profils, 13:57Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 20, verts : 2, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed | 1 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":1,"anforderungen_final":"alt","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":2,"exemple_champs":["freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"toast":"",
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404)","hors_127":0}
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31f en prod (@c18767b15b) — par le chef M2.chef-profils, 14:12Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au TRAIN 32a en prod (@3ec56f5625) — par le chef M2.chef-profils, 14:22Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:44Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@50b269f5a7) — par le chef M2.chef-profils, 15:47Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@dcf2597a06) — par le chef M2.chef-profils, 16:27Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":1,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@ce9a01c266) — par le chef M2.chef-profils, 18:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 12, verts : 10, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"ln","attendu":"tankbeleg","toast_A":"Gespeiche

## Rejeu au TRAIN 32b EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au TRAIN 32c EN PROD + 37 EIN — contre-rejeu des verts neufs — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:18Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":1,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@5e8e53fdf1) — par le chef M2.chef-profils, 20:07Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@9a67ffc849) — par le chef M2.chef-profils, 21:18Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au EXPRESS 32i EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:42Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@cb69b5f7e8) — par le chef M2.chef-profils, 22:31Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":2,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@34e8932e3e) — par le chef M2.chef-profils, 22:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":3,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:17Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":3,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:05Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 8, verts : 14, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":3,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-09","ecritures":1,"status_final":"Frage gesendet","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:22Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 6, verts : 16, bancs cassés : 0.
- `gf-c-02-adresse-pruefen-veraltet.rouge.test.jsx` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-03-rollen-setdroles-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-04-schalter-read-from-ganze-karte.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-05-koordination-unteraufgaben-liste.rouge.test.js` (vitest) : code 1, rouge ; Tests 2 failed (2)
- `gf-c-06-projekte-soll-blur-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-07-sammelfreigabe-ohne-betrag.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-08-abschluss-offene-klaerung.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-09-klaerung-entschieden-wieder-frage.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-10-antrag-abgelehnt-wieder-pruefung.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed (1)
- `gf-c-11-mitteilungen-an-alle-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 3 passed (3)
- `gf-c-13-datencenter-bearbeiten-ganzes-paar.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-14-rueck-validieren-wiederholt.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 2 passed (2)
- `gf-c-15-urlaub-entscheid-veraltet.rouge.test.js` (vitest) : code 0, VERT (faute prouvée corrigée) ; Tests 1 passed (1)
- `gf-c-16-tausch-entfallen-nach-kollision.rouge.test.js` (vitest) : code 1, rouge ; Tests 1 failed | 1 passed (2)
- `gf-c-01-baustellen-adresse-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-01","ecritures_pour_0_frappe":0,"ort_final":"Mainz","attendu":"Mainz","hors_127":0}
- `gf-c-05-koordination-zwei-haken.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-05","ecritures_onglet2":2,"coches_finales":{"u-eins":false,"u-zwei":true},"attendu":{"u-eins":true,"u-zwei":true},"toast_T2":"","hors_127":0}
- `gf-c-06-projekte-soll-blur.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-06","ecritures_pour_0_frappe":0,"anforderungen_final":"neu von B","attendu":"neu von B","hors_127":0}
- `gf-c-07-sammelfreigabe-ohne-brutto.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-07","freigaben_neu":3,"sans_brutto":0,"exemple_champs":["brutto","freigabeTs","freigabeZurueckGrund","freigabeZurueckTs","freigabeZurueckVon","freigegebenVon","mitarbeiterId","monat","name","status"],"t
- `gf-c-09-klaerung-frage-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-09","ecritures":0,"status_final":"geklärt","entscheidung_final":"8 h bezahlen (erfunden)","attendu":"geklärt","toast_B":"Inzwischen entschieden (Status: geklärt) — bitte neu laden","hors_127":0}
- `gf-c-10-antrag-pruefung-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-10","ecritures":1,"status_final":"pruefung","motif_final":null,"attendu":"abgelehnt + motif","toast_B":"✓ Antrag bearbeitet","hors_127":0}
- `gf-c-12-recht-entzogen-schreibt-weiter.rouge.mjs` (navigateur, BANK_TMP neuf) : code 1, rouge (code 1 : au moins un rouge) ; {"faute":"PR-gf-c-12","droit_retire":1,"ecriture":[200],"adresse_serveur":"69168","toast":"Dieser Bereich konnte nicht geladen werden. (HTTP 404) || Aus dem Wochenplan abgeleitet: 2 Leistungsnachweis(e) · 2 Checkliste(n
- `gf-c-13-datencenter-bearbeiten-veraltet.rouge.mjs` (navigateur, BANK_TMP neuf) : code 0, VERT (faute prouvée corrigée) ; {"faute":"PR-gf-c-13","kategorie_A_ouverture":"📄 Leistungsnachweise
▾","kategorie_B":"tankbeleg","ecritures":2,"name_final":"Name von A (erfunden)","kategorie_finale":"tankbeleg","attendu":"tankbeleg","toast_A":"Ge
