# I166e · C2-BESOINS-SANS-PATCH — les 33 lignes « BESOIN C1 » de BILAN-2

Compte 2, 19.12.2026. Source : `docs/plan-1217/compte2/BILAN-2.md` sur `origin/reprise/c2-bilan-2-1219` (33 lignes BESOIN C1).
Recherche : `docs/plan-1217/compte2/besoins/**` de la tête `origin/reprise/pose-1218-n-essai` @ ed033a29a9 et des branches c2
(`reprise/c2-*`, 80 dossiers besoins hors tête), et `PRETS.md` sur `origin/reprise/plan-1217` @ ce1753bf96.
« DANS LA TÊTE » = le sha est ancêtre de ed033a29a9 (`git merge-base --is-ancestor`) ; sinon « hors tête ».

Classes : **PATCH EXISTANT** (sha) · **DÉCISION C1 SEULE** (rien à coder : allumer une clé, poser un patch déjà livré ou trancher) ·
**SANS PATCH** (rien n'existait) → ce que ce lot a produit.

## Tableau

| # | Ligne | Classe | Référence | Ce qu'il reste à C1 |
|---|---|---|---|---|
| 1 | §5.5 Trois états de travail | PATCH EXISTANT | reprise/c2-seul-constats-repli-1219-d @ d41a73ecbd (I164c-B, hors tête) + besoins/I164 | poser ; allumer fix:v2_constats_repli_1219 |
| 2 | §7.7 Nouveau chantier, A/B | PATCH EXISTANT | idem d41a73ecbd | idem |
| 3 | §8.1 Partir du résultat | DÉCISION C1 SEULE | I150i reprise/c2-seul-fristen-echt-1219 @ aec40b7ccc **DANS LA TÊTE** | Chef : fristen_fragil (RESTE AUS) ; allumer concept:v2_fristen_echt_1219 |
| 4 | §8.3 Mesurer la fragilité | DÉCISION C1 SEULE | idem aec40b7ccc | idem |
| 5 | §8.4 Options qui expirent | DÉCISION C1 SEULE | idem aec40b7ccc | idem |
| 6 | §9.5 Chronologie d'une décision | DÉCISION C1 SEULE | I158f reprise/c2-seul-echt-rouges-1219 @ 858ed99d24 DANS LA TÊTE | trancher : lecteur réel du journal ou « exercice seulement » |
| 7 | §12.1 Événements | DÉCISION C1 SEULE | tête @ 98a0ca6b22 ; concept:v2_events_factures_1219 | Chef : Rechnung / Auftrag geändert (RESTE AUS) |
| 8 | §13.4 Prévisions vérifiables | PATCH EXISTANT | lecteur dans la tête (concept:v2_prognose_echt_1219) ; reprise/c2-seul-prevision-glossaire-1219b @ bbafdb85fb + reprise/c2-besoins-i166c-1219 @ c30181c0bb (hors tête) | poser migration 20261219506321 (besoins/I166c) |
| 9 | §19.2 Glossaire | PATCH EXISTANT | reprise/c2-besoins-i166c-1219 @ c30181c0bb (fix:v2_glossar_funktionen_1219) ; fix:v2_glossar_leer_1219 déjà dans la tête | poser ; allumer |
| 10 | E4 Huit heures deviennent seize | DÉCISION C1 SEULE | REPLI-22 (8a435fb521) : lien Schicht ↔ personne seulement par `woche.js` (paie) | C1 (paie) : porte neuve ou « sans objet » |
| 11 | E5 Semaines manquantes (Q6) | DÉCISION C1 SEULE | PAIE (séries d'heures) | C1 (paie) |
| 12 | H2 R07 rejoué : 90 nuits | **SANS PATCH → PRODUIT** | **I166e besoins/I166e/aufenthalt/01** (ce lot) | poser 01 + banc 01 ; allumer fix:v2_aufenthalt_grenze_1219 |
| 13 | R01 Deux chantiers, un SI | PATCH EXISTANT | reprise/c2-besoins-i160h-1219 @ b538bce972 (besoins/I160h/01, fix:v2_doppelt_posten_1219) | poser ; allumer |
| 14 | R07 90 nuits à 50 € | **SANS PATCH → PRODUIT (nuits)** + DÉCISION C1 (prix) | I166e aufenthalt/01 : limite visible « … nicht geprüft. Kein Preis berechnet. » | C1 : prix du lit (lien Mietabzug/paie) |
| 15 | R08 Même véhicule, deux sites | PATCH EXISTANT | b538bce972 (fix:v2_fahrzeug_arbitrage_1219) | poser ; allumer |
| 16 | R09 Un conducteur quitte | DÉCISION C1 SEULE | I160e patchs **posés dans la tête** (402b2be084, fix:v2_fahrer_echt_1219 lu par echt.js/zusatz.js) | allumer fix:v2_fahrer_echt_1219 |
| 17 | R10 Lit + matériel, équipe 16 Std. | DÉCISION C1 SEULE | comme E4 + heures (paie) | C1 (paie) |
| 18 | R12 P0, P1, P2 | DÉCISION C1 SEULE | PAIE (coût de renfort) | C1 (paie) |
| 19 | R13 S1 retiré, deux renforts | DÉCISION C1 SEULE | PAIE | C1 (paie) |
| 20 | R19 Lit 55 € → 70 € | DÉCISION C1 SEULE | aucun « mandat » en base ; prix/Mietabzug à trancher | C1 : mandat + montant |
| 21 | R22 Un incident, un fait | DÉCISION C1 SEULE | fix:v2_panne_je_fahrzeug_1219 **posé dans la tête** (I160e) | allumer avec signal_domaenen |
| 22 | R23 Source qui expire | PATCH EXISTANT | besoins/I161/01-quellenband-jetzt.patch DANS LA TÊTE (f371384751), **pas appliqué** (`git apply --check` OK sur ed033a29a9) | poser I161/01 |
| 23 | R26 Surveillance ouverte | DÉCISION C1 SEULE | écart 1 = doublon fuhrpark (R22, posé) ; écart 2 : `mz/modell.js:215` passe déjà `vollstaendigGelesen` sur la tête | allumer panne_je_fahrzeug ; rejouer echt-r33 |
| 24 | R27 Exécution inconnue | DÉCISION C1 SEULE | PAIE (confirmations dans woche.js) | C1 (paie) |
| 25 | R28 Changer de période | **SANS PATCH → PRODUIT (banc)** | comportement déjà dans `anschluss/rechnen.js` (neueAnfrage → veraltet) ; banc ECHT `szenario/__tests__/echt-r28-r36-i166e-1219.test.js` | aucun code ; reclasser GETESTET-PRÊT |
| 26 | R29 Absence d'un titulaire | DÉCISION C1 SEULE | Vertretungsplan = vertretungQuelle.js (paie) ; charge non mesurée | C1 : source de la charge ou « nicht gemessen » |
| 27 | R36 Recherche interrompue | **SANS PATCH → PRODUIT (banc)** | même banc : Abbrechen → « abgebrochen », Teilergebnis nommé, Lage gardée, jamais « nicht möglich » inventé | aucun code pour le calcul ; recherche de variantes (ziel) non couverte |
| 28 | R44 Deux causes complètes | PATCH EXISTANT | reprise/c2-seul-r25-r44-echt-1219b @ 761d4f3d81 (concept:v2_exposition_echt_1219, hors tête) | poser ; brancher si voulu |
| 29 | R49 Demande déplacée | DÉCISION C1 SEULE | restitution / contrôle / durée de transfert : aucune source lue ; zone material | C1 : source ou « nicht gemessen » |
| 30 | R51 280,5 / 211,5 Std. | PATCH EXISTANT | reprise/c2-seul-i161b-1219c @ 04a026e38d (besoins/I161b/01, fix:v2_bestaetigt_ungelesen_1219) | poser |
| 31 | R53 43 journées / 176 | DÉCISION C1 SEULE | PAIE | C1 (paie) |
| 32 | R54 Sept justificatifs | DÉCISION C1 SEULE | PAIE | C1 (paie) |
| 33 | R60 Location, lit 70 €, plafond | DÉCISION C1 SEULE | aucun prix/plafond lu ; la limite de séjour (I166e) aide sans régler le prix | C1 : prix, plafond, annulation |

**Totaux (33)** : PATCH EXISTANT **9** (§5.5, §7.7, §13.4, §19.2, R01, R08, R23, R44, R51) · DÉCISION C1 SEULE **20** (§8.1, §8.3,
§8.4, §9.5, §12.1, E4, E5, R09, R10, R12, R13, R19, R22, R26, R27, R29, R49, R53, R54, R60) · SANS PATCH **4** → produits ici (H2, R07 pour
les nuits, R28, R36). R07 garde en plus une décision C1 (prix).
Lignes PAIE (11) : E4, E5, R10, R12, R13, R27, R29, R53, R54 + R19 et R60 (prix du lit / Mietabzug) — non ouvertes, intouchables pour c2.

## Ce que ce lot a produit

### 1. H2 / R07 — limite du séjour (clé AUS neuve `fix:v2_aufenthalt_grenze_1219`)
- Branche : règle pure `ressourcen/aufenthalt1219/aufenthaltGrenze.js`, lecteur `ressourcen/aufenthalt1219/schalter.js`, fiche
  `docs/schalter/fix-v2-aufenthalt-grenze-1219.md`, banc pur 8/8, `c2-cles-2bis` 72 → 73, `fichenIndex.json` par son script.
- PATCH C1 (zone v2/anschluss) : `besoins/I166e/aufenthalt/01-gesamtEcht-aufenthalt-grenze.patch` + `banc/01-aufenthalt-pfad-1219.patch`
  + LISEZ-MOI. `git apply --check` OK sur ed033a29a9.
- Preuve sur arbre jetable (git worktree ed033a29a9 + branche + patch) :
  - `aufenthalt-pfad-1219` 4/4 UTC, 4/4 Europe/Berlin — AUS : empreinte `bd78ee2c841cf265` = tête SANS patch ; AN : « Aufenthalt über die
    gelesene Woche hinaus — 90 Personennächte erfasst, 7 in der gelesenen Woche 14.12.2026–20.12.2026 geprüft, 83 nicht geprüft. Kein Preis
    berechnet. » dans le Grund des 5 Schichten et la ligne résumé de l'écran ; 0 data-v2-kopie ; ni €, ni nom, ni maison.
  - Contre-épreuve : tête sans patch → 2 rouges (AN) ; AUS vert (même empreinte).
  - Sous surveillant de paie (paie-garde.wache.mjs, modus laden) : 4/4 UTC + 4/4 Berlin, « 402 lectures, 0 paie ». Correctif après le
    rappel COORD 09:05Z : la 1re version du banc importait `_rechte.js` (→ lohnKontoProfile.js, LÈVE sous surveillant) ; remplacé par la
    copie sans paie `_rechteLokal1219.js` (I160h).
  - Régression SOUS SURVEILLANT (paie-garde.wache.mjs de 323b38a40c, PAIE_GARDE_MODUS=laden ; arbre jetable HEAD + patch 01 + banc 01) :
    les 43 bancs v2 (*.test.js[x], hors Chromium) qui importent echt.js / gesamtEcht.js, chaque fichier seul :
    **19 VERTS en UTC et 19 en Berlin (251 tests chacun, 0 paie)** : anschluss/__tests__/fahrer-echt-r09-1219.test.js, anschluss/__tests__/lot7-rechnen-1218.test.js, anschluss/__tests__/perf-lauf-worker-1218.test.js, anschluss/__tests__/zusatz-relais-1218.test.js, anschluss/juges/__tests__/abdeckung-1218.test.js, anschluss/juges/__tests__/dokumente-ohne-paie-1218.test.js, anschluss/juges/__tests__/sperre-1218.test.js, ansicht/__tests__/echt-i149e-vergleich-1219.test.jsx, ansicht/ergebnis/__tests__/ergebnis-echt-1219.test.jsx, ansicht/inverse/__tests__/relecture-inverse-1219.test.jsx, ansicht/warum/__tests__/warum-1218.test.jsx, ansicht/zwilling/__tests__/wochen-montag-1218.test.js, ansicht/zwilling/__tests__/zwilling-403-c2-1219.test.jsx, ansicht/zwilling/__tests__/zwilling-echt-1218.test.jsx, architektur/__tests__/vertraege-16-3.test.js, auditreste/__tests__/echt-i149e-reste-1219.test.jsx, personal/__tests__/suchen-schnell-1219.test.js, szenario/__tests__/echt-r28-r36-i166e-1219.test.js, szenario/__tests__/gesamt-modell-1218.test.js.
    **24 NON PROUVÉ** (la garde lève avant/pendant le banc ; mêmes 24 en UTC et Berlin) : 21 par `lohnKontoProfile.js` (graphe
    `_rechte.js` / rechteKatalog → roles.js, lu par Vite = lecture), 1 par `woche.js` (vergleich-r11-1219), 2 par LECTURE DIRECTE de
    `src/components/LohnAusgleichHinweis.jsx` (zeit/zeit.test.js et zeit/neuberechnen-1219, bancs C1 ; patchs C1 déjà livrés par I160i
    `besoins/I160i/zeit/01`). Aucun de ces 24 n'est relancé sans surveillant.
  - **DÉCLARATION (incident c2)** : AVANT le rappel COORD 09:05Z, une 1re régression a été lancée SANS surveillant sur 45 fichiers (dont
    les 24 ci-dessus). Elle a donc exécuté `zeit.test.js` et `neuberechnen-1219.test.js`, qui LISENT `LohnAusgleichHinweis.jsx` par fs.
    Seule la ligne « Tests … » de vitest a été gardée (grep) : aucun contenu de paie affiché, copié ni conservé. Résultat d'alors (à ne pas
    compter comme preuve) : 41 verts + `modi-echt-1219` 2/13 rouge, identique sur la tête nue.
- Ne fait pas : prix, plafond, annulation (R07/R60, décision C1) ; lecture de plusieurs semaines (la limite est dite, pas levée).

### 2. R28 / R36 — banc ECHT seul (aucune ligne d'app, aucune clé)
`src/modules/v2/szenario/__tests__/echt-r28-r36-i166e-1219.test.js` 4/4 UTC, 4/4 Berlin : relais réel (echte_daten AN) →
`rechnen.js rechnenSchrittweise`. R28 : KW51 lancée, KW52 demandée pendant le calcul → KW51 « veraltet » (« … wird nicht gezeigt »),
KW52 « fertig » sans rien de KW51. R36 : Abbrechen → « abgebrochen », « Teilergebnis: … nicht gerechnet. », Lage gardée, Vergleich/Krise
null, jamais « nicht möglich » ni « bereit » ; contre-épreuve sans interruption = complet.

## Bancs de la branche (chaque fichier seul, --maxWorkers=1)
| banc | UTC | Europe/Berlin |
|---|---|---|
| ressourcen/aufenthalt1219/aufenthalt-grenze-1219 | 8/8 | 8/8 |
| szenario/echt-r28-r36-i166e-1219 | 4/4 | 4/4 |
| v2/c2-cles-2bis-1219 | 162/162 | 162/162 |
| pilot/pilot-173-174 | 17/17 | 17/17 |
| ressourcen/r-c-reinheit, szenario/reinheit, kern/reinheit-paie-1219, arbeit/schalter-reinheit, architektur/vertraege-16-3 | verts | verts |
| architektur/architektur-16-1-2 | 96/97 | 96/97 — le rouge ⑤ (direction des dépendances) est IDENTIQUE sur la tête nue ed033a29a9 : hérité ; relancé sous surveillant : même 96/97, 276 lectures, 0 paie |
Sous surveillant (0 paie, UTC + Berlin) : aufenthalt-grenze 8/8 (272 lectures), echt-r28-r36 4/4 (350), c2-cles-2bis 162/162 (270),
pilot-173-174 17/17 (269), aufenthalt-pfad (arbre jetable + patch) 4/4 (402), r-c-reinheit 20/20, szenario reinheit 18/18,
reinheit-paie-1219 7/7, schalter-reinheit 8/8 (267–273 lectures, 0 paie).
`node scripts/zwilling-fichen-index.mjs --pruefen` : code 0.

## Règles
Paie : aucun fichier lohn*, woche.js, vertretungQuelle.js, AbwesenheitenView.jsx ouvert ; greps avec `':!*lohn*' ':!*Lohn*' ':!src/lib/woche.js'`.
Zones interdites : rien modifié (gesamtEcht.js / echt.js seulement par PATCH). Fichiers épinglés : 0 ligne. 0 CSS, 0 `<select>`, 0 px,
0 lookbehind, dates TT.MM.JJJJ, aucune migration.
