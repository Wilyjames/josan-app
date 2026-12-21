# L2 P-V2-TAFEL-BAHNHOF — résultat par partie (C3, 21.12.2026, ordre n°138)

Clé : `planspiel:v2_tafel_bahnhof_1221`, livrée AUS (fiche `docs/schalter/planspiel-v2-tafel-bahnhof-1221.md`, 1 ligne `src/modules/v2/pilot/plan.js`).
Base : prod 173df27d63, prod c4640bbdd1 fusionnée en avant (L6 gardé). Carte : `PLANSPIEL-CARTE-CONCEPT-1221.md` (branche c3/planspiel-carte-1221 @4db629b9e0).
Montage : l'intérieur d'une gare (registre des pieds host/innenPied1221.js + host/pied1221/tafelBahnhof.js, lu par host/innenMotor.jsx → host/innenSchicht.jsx, prop `fuss`) reçoit la section « Tafel V2 dieses Bahnhofs » (host/TafelBahnhof1221.jsx, chargée à la demande) qui MONTE les écrans V2 existants. Aucun fichier épinglé touché.

| § | Partie | Résultat | Chemin dans le Planspiel (clé AN) | Captures 390 (avant / après) |
|---|---|---|---|---|
| 4.2 | Parcours à prolonger (preuves, Beleg, Nachweis) | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) (Beleg-Stand + Machbarkeitsnachweis) · LV-Ursache **BLOQUÉ** : les alarmes LV viennent de Projekte (domaine refusé) | Planspiel › Karte › gare 2…5 ou 7 › intérieur › « Belege und Nachweis » | avant-g4.jpg / apres-4.2.jpg |
| 6.2 | Deux axes de qualification | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) | gare › « Tafel V2 » › « Alle acht Kennzahlen » déplié › « Wie belastbar ist jeder Wert? » + « Art jedes Werts » (données réelles seulement ; sur la copie : « nicht gelesen. Nur mit echten Daten ») | avant-g4.jpg / apres-6.2.jpg |
| 6.3 | Trois calculs (gain marginal) | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) | gare › « Tafel V2 » › « Gewinn je Maßnahme, neu gerechnet » (droit « Plan » + données réelles ; sinon la section dit « nicht gelesen » et pourquoi) | avant-g4.jpg / apres-6.3.jpg |
| 6.4 | Tableau de bord et dénominateurs (perte, corrections) | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) | gare › « Tafel V2 » › « Kennzahlen · Zähler und Nenner » (8 indicateurs, Verlust/Korrekturen par concept:v2_verlust_korrektur_1220) | avant-g4.jpg / apres-6.4.jpg |
| 6.6 | Rapprocher deux indicateurs | **FAISABLE** | gare n › « Zwei Kennzahlen abgleichen » : WirktAuf du maillon n sur le Verlauf lu par le Planspiel ; non lu → « Verlauf der Kette: nicht gelesen. » | avant-g4.jpg / apres-6.6.jpg |
| 6.7 | Heures distinctes | **BLOQUÉ** (reprise 21.12 : V2_HOSTS gelé, n°146 — « nicht verfügbar » ; ancien chemin ci-après) | gare › « Tafel V2 » › « Bedrohte Stunden, jede nur einmal » (clic : Einsätze je Dienst) | avant-g4.jpg / apres-6.7.jpg |

Gare 6 (Freigegeben, paie-1) : « nur sichtbar », rien lu ni monté (avant-g6.jpg / apres-g6.jpg). Gare 1 (Projekte) : pas d'intérieur (Projekte refusé), la fiche d'hier.

## Banc

- `src/modules/planspiel1215/host/__tests__/tafel-bahnhof-1221.test.jsx` (17 ; dont le registre des pieds et la date TT.MM.JJJJ) : AUS = aucun pied, couche au même HTML ; AN = pied de SA gare (g2…g7), rien ailleurs ; chaque partie présente, « eingeschaltet » / « ausgeschaltet », aucun ✓ ; « nicht gelesen » si rien sous une partie ; gare 6 nur sichtbar ; règles d'écran.
- Captures : `node scripts/planspiel-carte-1221/carte-390.mjs --lot=tafel-bahnhof` (Europe/Berlin, images + texte.json) et `--tz=UTC` (texte-utc.json) : 10/10 vues OK dans les deux fuseaux. AUS : aucune « Tafel V2 » dans le texte des gares.
- Voisins (planspiel1215, v2/__tests__, tafel, tafelZusatz, ressourcen, q6, pilot ; + bancs de fichenIndex/schalterManifest) en UTC et Europe/Berlin : 28 rouges, les MÊMES qu'en prod 173df27d63 ; 0 nouveau rouge.

## Écarts déclarés

- Accroche commune aux lots L2, L8, L9 : registre `host/innenPied1221.js` (import.meta.glob de `host/pied1221/*.js`, un fichier par lot) ; les lignes ajoutées à `innenMotor.jsx` et `innenSchicht.jsx` et le registre sont IDENTIQUES dans les trois branches (fusion sans conflit de code). Conflits restants attendus à la fusion des trois lots : la liste `HORS_V2` de pilot-173-174 (union des trois fiches), les générés fichenIndex.json / schalterManifest.json (relancer leurs scripts).

- Banc de capture de la carte copié sur la branche (scripts/planspiel-carte-1221/) et étendu : `--lot=<nom>` et `--tz=` ; vues du lot dans `vues-tafel-bahnhof.mjs` (elles attendent PL_APP.innen avant le clic : sans cette attente, le clic tombe avant le moteur des intérieurs et ouvre la fiche d'hier).
- Captures : clés des parties simulées AN (concept:v2_messwert_art_1220 est « non lu » en prod d'après la carte : s'il est AUS, la ligne dit « ausgeschaltet, nicht gezeigt »). Données inventées de la scène : les lectures disent « nicht gelesen ».
- `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` : la fiche ajoutée à la liste EXACTE `HORS_V2` (même geste que P-INNEN-UNIVERS) ; aucune assertion retirée.
- Date « Stand » : fix:datum_anzeige_1219 n'est PAS AN en prod (absente de CLES-AN-PROD 19.12 09:10Z et de toute ligne FAIT d'ORDRES-C3) ; la Tafel montée l'écrit donc en ISO. Corrigé DANS la section seulement, derrière la clé du lot : `DatumTT` (TafelBahnhof1221.jsx) passe le texte des lignes `[data-v2t-stand]` par la même fonction que le fix (`v2/zeit/anzeigeDatum.js`) → « Stand: 21.12.2026 » (vérifié en Berlin et UTC, texte.json / texte-utc.json). L'écran V2Tafel n'est pas touché.
- La Tafel V2 est montée sans relire sa propre clé d'écran (concept:v2_ecran_tafel_1219) : la porte est planspiel:v2_tafel_bahnhof_1221.

## Reprise K-PS-REPRISE (21.12.2026) — prod ebbec784f9 fusionnée, V2_HOSTS inchangé (n°146)

- `zeit.test.js` et `recette.test.js` : identiques à la prod ebbec784f9.
- Fusion : `carte-390.mjs` = union (`--lot`/`--tz` du lot + `--sortie`/`--vues` de L3 en prod) ; `pilot-173-174.test.js` HORS_V2 = union
  (L11, L1, L2) ; `plan.js` : les trois lignes ; fichenIndex et schalterManifest régénérés (`--pruefen` 0).
- **§6.6 : FAISABLE** (q6/WirktAuf.jsx, hors v2 ; inchangé).
- **§6.2, §6.3, §6.4, §6.7 et §4.2 : BLOQUÉ** — cause : `v2/ansicht/tafel/V2Tafel.jsx`, `v2/ansicht/ressourcen/V2BelegStand.jsx` et
  `V2Nachweis.jsx` (avec `anschluss/leserHook.js`, `anschluss/schalter.js`, `zeit/anzeigeDatum.js`) lisent et rendent ; aucun hôte
  inscrit au registre exact V2_HOSTS ne les donne, et le registre est gelé. Sous la clé AN, la section dit « … : nicht verfügbar ».
  La date « Stand » TT.MM.JJJJ (DatumTT) servait la Tafel montée : retirée avec elle.
- Banc tafel-bahnhof-1221 : 16 tests verts UTC et Berlin (④ adapté : les blocs bloqués disent « nicht verfügbar » ; ④b : aucun fichier du lot hors v2 n'importe la V2).
- Treffer V2_HOSTS du lot : vide ; R33 vert (UTC, Berlin). Captures 390 refaites (Berlin + UTC).
