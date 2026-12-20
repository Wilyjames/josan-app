# TRAIN-PRÊT 7 — c3/train7-1220 (K-TRAIN-7, compte 3, ordre COORD2 n°99, puis n°101 et n°106)

Fenêtre K-TRAIN-7, 20.12.2026. Rien n'a été déployé et aucune migration n'a été appliquée : c'est COORD2 qui s'en charge.

## Tête

- **Code et bancs : `9213973643`.** Les commits du rapport viennent par-dessus ; seul `ls-remote` donne la tête finale.
- **Base : prod `af681c95c5`** (ordre n°101 : 9d60604025 + hotfix quelle-fehlt eae3427d38 + p-innen-bau-lesen 9d564d5f5d). La branche a été créée depuis 9d60604025 (vérifiée = reprise/c2-hotfix-objq-1220), puis la nouvelle prod y a été fusionnée.
- **Différence avec la prod `af681c95c5`** : 241 fichiers, +13 195 / −965 lignes. Aucun chemin de paie, aucun fichier épinglé (App.jsx, AssistentFrage*, ZwillingModulBand*, MeinZwilling.jsx, V2MeinZwilling.jsx, LeitstandPremium*, planZwilling*, NetzCockpit*, KraftstoffLeitstand*, PlanspielTor*, f5bAppHosts.js, styles.js). Aucun `.skip`, `.only` ni `skipIf` ajouté.
- **Écart déclaré sur l'historique.** preex-c a été prise en avance rapide. Or son commit `a709a7acc5` est une fusion dont le 1er parent est la branche preex-c. L'histoire en 1er parent de la branche passe donc par preex-c ; toutes les fusions ci-dessous restent dans l'ascendance.

## Fusions (toutes en `git merge --no-ff`, jamais de rebase), dans l'ordre

| # | Tête | Branche | Commit de fusion | Conflit |
|---|---|---|---|---|
| 1 | 2f655be215 | c3/rouges-d6-voie-b-1220 | e12658b07e | — |
| 2 | d8244f33a6 | c3/ps-captures-1220 | 16ecf90665 | — |
| 3 | cf666f97d3 | c3/v2-assistent-deckung-funktion-1220 | d1670349079 | — |
| 4 | 772441fbd5 | c3/v2-basis-auftrag-1220 | 11739af8cf | — |
| 5 | 388597fc7a | c3/v2-baustelle-abschluss-1220 | 94c83e8983 | — |
| 6 | 1b2779b14c | c3/v2-empfaenger-pruefung-1220 | cffe73f8ce | plan.js |
| 7 | fd72ffecc4 | c3/v2-gesten-natur-1220 | c953db1080 | — |
| 8 | b1b20a8483 | c3/v2-messwert-art-1220 | bf115cc550 | — |
| 9 | f69243bf27 | c3/v2-mz-pflicht-alarm-1220 | e4af3f1a25 | — |
| 10 | 46c8187333 | c3/v2-personentag-uhrzeit-1220 | 85928b1b32 | — |
| 11 | 6f45151ee9 | c3/v2-rot-datum-1220 | 750a2f5ac8 | audit54.test.js (écart) |
| 12 | 8e842d5c46 | c3/v2-verdikt-rolle-1220 | 127a5e229d | — |
| 13 | 858a418706 | c3/v2-rueckkehr-ecran-1220 | eecaec83a8 | — |
| 14 | 7250eeb3a3 | c3/v2-horizont-90-1220 | dcae357dc7 | — |
| 15 | fb4f5071d3 | c3/rouges-kontrollen-1220 | aee5e1b299 | — |
| 16 | 5336f60109 | c3/v2-dossier-ohne-id-1220 | 86b0fec830 | — |
| 17 | a295517174 | c3/rouges-r7d-2-1220 | 6a09078b99 | — |
| 18 | afed71e92d | c3/v2-storno-bedingungen-1220 | b10bdabb10 | — |
| 19 | 4d449ae8b3 | c3/v2-lage-verbraucher-1220 | 71c6788cfd | lage.js |
| 20 | ee599cc2d3 | c3/rouges-hors-liste-hotes-1220 | bab4853685 | — |
| 21 | 2287660d38 | c3/v2-personal-ohne-id-1220 (COORD3 11:50Z) | 28e0c16e18 | — |
| — | af681c95c5 | nouvelle prod (n°101) | dans l'ascendance | — |
| — | 6edcdd3abc | c3/rouges-preex-a-1220 (COORD3 12:30Z) | dans l'ascendance | — |
| — | 83f9e38635 | c3/rouges-preex-b-1220 (COORD3 12:28Z) | dans l'ascendance | — |
| — | a709a7acc5 | c3/rouges-preex-c-1220, en avance rapide | — | — |

Les 20 têtes de l'ordre n°99 sont toutes dans l'ascendance (vérifié avec `merge-base --is-ancestor`).

## Conflits et résolutions

1. **`src/modules/v2/pilot/plan.js`** (fusion 6) : union des lignes, une par clé. 0 clé en double, vérifié aussi sur la tête finale.
2. **`src/modules/v2/modell/__tests__/audit54.test.js`** (fusion 11). **Écart** : conflit hors de la liste connue. Le registre exact `ERWARTET` prend l'union des deux têtes : + `dossier/beziehungWortTor.js` et + `ansicht/lage/UeberfaelligMarke.jsx`, dans l'ordre alphabétique du parcours. Le motif d'import couvre les deux branches. `toEqual` est gardé.
3. **`src/modules/v2/anschluss/lage.js`** (858a418706 × 4d449ae8b3, fusion 19) : les DEUX segments sont gardés. `rueckkehr` reste après `vertrag`. `verbraucher` va à la place que lui donne 4d449ae8b3 (après `kopf`), sans doublon de l'ancienne position.
4. `src/modules/v2/anschluss/sicht.js` : aucun conflit (fusion automatique).

## Fichiers générés (régénérés par leur script, en commits séparés)

| Commit | Fichiers | Générateur |
|---|---|---|
| 8446186d8e | fichenIndex.json, schalterManifest.json | scripts/zwilling-fichen-index.mjs, scripts/messung-schalter-manifest.mjs |
| 75a49abbfe | fichenIndex.json (après la 21e tête) | scripts/zwilling-fichen-index.mjs |
| 33701ecede | fichenIndex.json, schalterManifest.json (après prod + preex-a + preex-b) | les deux mêmes |
| ef6f57b8d0 | `src/modules/v2/ansicht/__tests__/_montagesFremd.js` (signalé par les bancs) | scripts/c2-montages-fremd.mjs |

Sur la tête finale, les trois `--pruefen` sont à 0. Le manifeste compte 1356 Schalter, 5 sans fiche, 0 sans retour.

### Ordre n°106 — référence `ref/vergleich-tete-a5f889b827.json` (banc c2-vsk-1219/inverse-sicht-1219)

- **Générateur.** Le dépôt n'en avait pas : la référence avait été écrite à la main dans 9feb1d5ac87. Il est maintenant committé, avec sa config : `src/__tests__/c2-vsk-1219/ref/vergleich-ref-erzeugen.gen.jsx` et `erzeugen.config.mjs`, commit 3484929ad2. Ces deux fichiers sont hors de la suite.
- **Preuve.** Rejoué sur 184f9ac3a22 (avant la 1re cause), il reproduit l'ancienne référence à l'octet.
- **Référence régénérée** (783d7e4c99). Les 7 causes acceptées par C3, avec le nombre de rendus touchés sur 32 :

  | # | Cause | Rendus |
  |---|---|---|
  | 1 | 80c181a24f (feuille V2E_ECHT_CSS) | 16 |
  | 2 | dates en TT.MM.JJJJ | 5 |
  | 3 | d73380cd49 (quellen-zeit-voll) | 10 |
  | 4 | 2f2ebfb35d (domaenen) | 10 |
  | 5 | 685b97f513 (entlastung-belegt) | 2 |
  | 6 | e8321f49d3 (ohne-id-null) | 16 |
  | 7 | 5f393f0a83 (vergleich-nicht-gelesen) | 20 |

- **Contrôle.** Chaque écart a été vérifié par motif : 0 non attribué. Le banc n'a pas été touché ; il passe 13/13 en UTC et en Berlin.
- **Écart déclaré.** n°106 citait 3 causes : C3 a accepté les causes 4 à 7.

## Migration D6 (tête 2f655be215, jamais appliquée)

- Delta : `supabase/migrations/20261220060000_jumeau_katalog_lernen_d6.sql`. C'est la dernière migration par ordre de nom, juste après `20261219693000_v2_ln_ruecklauf.sql`.
- Inverse : `supabase/rollback/20261220060000_jumeau_katalog_lernen_d6_inverse.sql`. Elle est rangée dans `rollback/`, pas dans `migrations/`, ce qui est la convention du dépôt (C3 l'a accepté).
- Ce sont les deux seuls fichiers `supabase/` ajoutés par le train.

## Bancs

- **Commande** : `BANK_AUSSCHLUSS='**/*[lL][oO][hH][nN]*/**,**/*[lL][oO][hH][nN]*' node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run --maxWorkers=1`.
- **Environnement** : deux arbres de travail identiques, `node_modules` commun, `dist/` factice rebâti dans chacun.
- **Écart déclaré** (repli décidé par COORD3) :
  - UTC complet sur le train et sur la prod ;
  - puis passe ciblée en UTC ET en Berlin : les bancs touchés par les têtes, la 21e et son hôte, preex-a/b/c et la nouvelle prod, plus ceux dont le résultat UTC différait.
  - Il n'y a pas eu de passe complète en Berlin.

### UTC complet — train `8446186d8e` contre prod `9d60604025`

| | Fichiers | Fichiers rouges | Tests | Échecs | Passés | Sautés |
|---|---|---|---|---|---|---|
| train | 9 396 | 2 212 | 84 052 | 9 211 | 73 093 | 1 748 |
| prod | 9 368 | 2 224 | 83 539 | 9 231 | 72 538 | 1 770 |

Le train guérit 18 rouges de la prod et apporte 6 NOUVEAUX (voir plus bas).

### Passe ciblée — train `ef6f57b8d0` contre prod `af681c95c5`, 211 bancs demandés

| Fuseau | | Fichiers | Fichiers rouges | Tests | Échecs |
|---|---|---|---|---|---|
| UTC | train | 202 | 25 | 2 723 | 79 |
| UTC | prod | 171 | 53 | 2 259 | 92 |
| Europe/Berlin | train | 202 | 24 | 2 723 | 78 |
| Europe/Berlin | prod | 171 | 53 | 2 259 | 93 |

Le train guérit 31 rouges de la prod dans chaque fuseau.

### Rouges NOUVEAUX (présents sur le train, absents de la prod)

| Banc | Cause (une ligne) | Tête | Sort |
|---|---|---|---|
| scripts/__tests__/c2-montages-fremd.test.mjs | registre généré `_montagesFremd.js` périmé : V2LageVoll.jsx complété par deux têtes | interaction 858a418706 × 6f45151ee9 | **CORRIGÉ** (régénéré, ef6f57b8d0) ; vert UTC + Berlin |
| src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx | même cause (6 lignes changées contre ≤ 4 hors paires) | interaction 858a418706 × 6f45151ee9 | **CORRIGÉ** (même commit) ; vert UTC + Berlin |
| src/__tests__/lauf4/liens-format.test.js | STACK_TRACE_ERROR sous charge | aucune | vert seul sur la tête |
| src/modules/v2/bildschirme/__tests__/bildschirme-1219.test.js | ENOENT sur un fichier `.vorher-ohne-id` | — | vert sur la tête (corrigé par preex) |
| src/modules/v2/ressourcen/__tests__/rueckkehr-1219.test.js | « aucun fichier n'importe le moteur » : `anschluss/rueckkehrEcht1220.js` importe `ressourcen/rueckkehr.js` | **858a418706 seule** (rouge sur la tête elle-même) | **CORRIGÉ** sur décision C3 (c6cd1d8688). L'import est voulu : fiche de la clé, AUS = octet. Le registre exact (`toEqual`) cite 858a418706. 15/15 UTC + Berlin |
| src/modules/v2/gedaechtnis/__tests__/lernen-ln-1220.test.js | registre exact `git grep` : `fichenIndex.json`, régénéré par son script, nomme la clé | **1b2779b14c seule** (fiche livrée avec un index périmé) | **CORRIGÉ** sur décision C3 (9213973643). Le registre exact (`toEqual`) reçoit la liste complète et cite 1b2779b14c ainsi que la régénération de l'index. 9/9 UTC + Berlin |
| src/modules/tagesbericht/__tests__/zwilling-lernen-komplett-1204.test.jsx (passe ciblée UTC) | banc de temps (75 ms contre < 50) sous charge | aucune | vert seul sur le train (UTC et Berlin, 0/20 échec) |

Bilan : **0 rouge NOUVEAU sur le train.** Les deux registres de rueckkehr-1219 et lernen-ln-1220 suivent l'évolution voulue de leur tête, sur décision C3 (fenêtres des lots fermées). Dans la passe ciblée, liens-format, bildschirme-1219 et rueckkehr-ecran-1220 (AUS = octet) sont verts en UTC et en Berlin.

## Clés nouvelles du train, toutes AUS

### 27 clés neuves dans `plan.js`, par rapport à la prod af681c95c5

concept:v2_abschluss_nachweis_1220 · concept:v2_assistent_anwendung_1220 · concept:v2_assistent_deckung_funktion_1220 ·
concept:v2_assistent_typen_1220 · concept:v2_ausfuehrung_basis_1220 · concept:v2_basis_auftrag_1220 · concept:v2_baustelle_abschluss_1220 ·
concept:v2_distinkt_klick_1220 · concept:v2_dossier_vier_sichten_1220 · concept:v2_empfaenger_pruefung_1220 ·
concept:v2_erste_schicht_bedingungen_1220 · concept:v2_fuenf_fragen_1220 · concept:v2_gesten_natur_1220 · concept:v2_gewinn_marginal_1220 ·
concept:v2_horizont_90_1220 · concept:v2_lernen_ln_1220 · concept:v2_messwert_art_1220 · concept:v2_naechste_24_std_1220 ·
concept:v2_plan_staende_1220 · concept:v2_reserve_soll_1220 · concept:v2_rueckkehr_ecran_1220 · concept:v2_storno_bedingungen_1220 ·
concept:v2_stufe5_messung_1220 · concept:v2_teil_neuberechnung_1220 · concept:v2_verdikt_rolle_1220 · concept:v2_vertrag_felder_1220 ·
concept:v2_wiederaufnahme_1220

Aucune clé retirée. Chaque clé a sa fiche dans `docs/schalter`, avec AUS dans l'en-tête. distinkt_klick, fuenf_fragen, gewinn_marginal et reserve_soll avaient déjà leur fiche en prod.

### 7 clés `fix:` neuves, avec leur fiche (AUS dans l'en-tête), hors plan.js

fix:knopf_grund_1220 · fix:v2_beziehung_wort_1220 · fix:v2_dossier_ohne_id_1220 · fix:v2_mz_pflicht_alarm_1220 · fix:v2_personal_ohne_id_1220 ·
fix:v2_personentag_uhrzeit_1220 · fix:v2_rot_datum_1220

## Réserves

1. Deux registres de bancs (rueckkehr-1219, lernen-ln-1220) ont été mis à jour par le train et non par leurs lots, sur décision C3 : ce n'étaient pas des interactions entre têtes.
2. Il n'y a pas eu de passe complète en Berlin (repli COORD3) ; Berlin n'a été joué que sur les 211 bancs ciblés.
3. La passe UTC complète a tourné sur 8446186d8e contre 9d60604025. Tout ce qui a été ajouté après (21e tête, prod af681c95c5, preex-a/b/c, n°106, _montagesFremd) n'a été couvert que par la passe ciblée.
4. Pour la 21e tête, la liste « 89 de l'hôte » n'existait pas dans le dépôt. J'ai pris les 126 bancs qui citent directement echt.js, datenFehlen.js, personalKeineId1220.js ou _lotsBloecke.json.
5. Les comptes absolus de rouges sont élevés sur la prod comme sur le train (≈ 2 200 fichiers en UTC complet), pour des raisons d'environnement et de charge (4 cœurs, 2 passes en parallèle). La comparaison reste valable parce qu'elle se fait fichier par fichier, dans le même environnement.
6. Les bancs de temps (zeitbaenke) rougissent sous charge. Ceux qui ont rougi ont été rejoués seuls.
