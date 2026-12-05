# Intégration 7 (décision 111, D40) — M40-I7, 05.12.2026

**Branche** `m10/a-integration-7-1204` **@277b58100a** (poussée). **Base** `m10/a-integration-6-1204` @230e947068.
Rien n'est sur staging, en prod ni sur main. Aucune PR. Merge seulement, jamais de rebase.

## 1. Merges (un par lot, dans l'ordre)

| # | commit | lot | conflits | résolution |
|---|---|---|---|---|
| 1 | 0bfb941d05 | T3-bis `m10/a-t3bis-1204` @a0759699a1 | aucun | — |
| 2 | b75cef3e84 | T6a-bis `m10/a-t6a-bis-1204` @c70338b821 | `docs/schalter/ETAT-CIBLE.md` ; `vertretung-pglite.test.js` (NACH) ; `manifest-abweichungen.json` | **union**. ETAT-CIBLE.md : la ligne `netz:signal_kanal_1204` (int6), puis la ligne `netz:material_lage_1204` (lot). NACH : union triée, + 202210 et 202220, 200800 et 201990 de l'int6 gardés. Manifeste : le bloc 201990 de l'int6, puis les blocs 202210 et 202220 du lot. JSON valide. |
| 3 | 0705c54194 | T15-bis `m10/a-t15bis-1204` @40df6e7f76 | `vertretung-pglite.test.js` (NACH) ; `manifest-abweichungen.json` | **union**. NACH : union triée, 179 entrées (174 + 202100…202140) ; le commentaire de fin de ligne du lot (M40-T15B/T15C) est gardé, avec une note I7 en tête. Manifeste : blocs 201990/202210/202220, puis 202100…202140. JSON valide. ETAT-CIBLE.json : fusion automatique. |
| — | 277b58100a | banc de la chaîne (§4) | — | — |

Aucun conflit hors des listes attendues, aucun arrêt. Le code des lots est fusionné tel quel, sans aucune ligne réécrite.

## 2. 201910

- `git rev-parse HEAD:supabase/migrations/20261204201910_netz_eskalation_ablauf.sql` = **11a631ab65** : la version de l'int6, qui est l'int5 finale.
- md5 du fichier bcd0d915a40d9fd0ddc82d3a627b7235. L'ancienne version portée par T6a-bis et T15-bis (a35f9cdcdb, md5 ff61ff96…) n'est **pas** revenue : la diff à trois points des lots ne touchait pas ce fichier.
- Le banc §4 ① vérifie le md5, l'absence de l'ancien md5, la marque « Décision M10 n° 82 » et plus de 5 lignes « -- lot A1b ».

## 3. Migrations (une par numéro sur toute la chaîne)

Il y a une seule migration par numéro : 1351 fichiers, 0 numéro en double.

Ordre de pose : chaîne de l'int6 jusqu'à 201990, puis
- **202100, 202110, 202120, 202130, 202140** (T15-bis),
- **202210, 202220** (T6a-bis),
- puis 300000 (OF-2 prod, déjà dans l'int6).

Chaque inverse (`supabase/rollback/…_inverse.sql`) refuse en **55000** sous sa clé AN :
- 2021xx : `netz:signale_server_plan_1204` ;
- 202210 : `zwilling:signal_regler_1204` ;
- 202220 : `netz:material_lage_1204`.

**Décision 108 (entre lots)** : aucune fonction de l'int6 n'est redéfinie par les 7 migrations, sauf `tagesbericht_netz_ereignisse_plan` (900800 → 202100), qu'aucun lot plus tardif ne touche. T6a-bis et T15-bis ne redéfinissent aucune fonction en commun. Il n'y a donc aucun lot plus tardif dont un inverse effacerait la marque, et la garde 108 n'a rien à protéger entre lots. Voir la question Q1 pour l'intérieur de T15-bis.

## 4. Rejeu PGlite de toute la chaîne — banc neuf `src/__tests__/m40-i7/integration-7-kette-pglite.test.js`

- ① **Fichiers.** Une migration par numéro. Les 7 migrations des lots sont présentes une fois chacune, dans l'ordre, et 202100 suit directement 201990. Chacune a son inverse. 201910 est la version de l'int6 à l'octet.
- ② **Chaîne entière.** `weltAufbauen()` la joue sans qu'aucune migration ne tombe, et les objets neufs des deux lots sont présents.
- ③ **Refus sous AN.** Chaque inverse refuse en 55000 sous sa clé AN, et rien ne change : la photo des fonctions publiques (signature, md5 du corps, definer, config, droits, volatilité) est identique avant et après.
- ④ **Aller-retour.** Clés AUS, les 7 inverses sont joués à rebours (202220 → 202100). Les fonctions publiques sont alors égales à un monde construit **SANS** les 7 migrations. Les 7 migrations rejouées dans l'ordre redonnent ensuite la chaîne d'avant **à l'octet**.

Résultat : **4/4 en UTC, 4/4 en Berlin.**

## 5. Clés — toutes AUS, ordre d'allumage

| clé | côté | état | ordre d'allumage (fiches des lots) |
|---|---|---|---|
| `netz:signal_einmal_kanaele_1204` (T3-bis) | client seul | AUS | pas de migration ; après GO M3 |
| `zwilling:signal_regler_1204` (T6a, consommée par T6a-bis 202210) | serveur + navigateur | AUS | poser 200700, 201960, **202210, 202220** ; poser le front ; puis allumer (fiche zwilling-signal-regler-t6abis-1204.md) |
| `netz:material_lage_1204` (T6a-bis) | serveur seul | AUS | optionnel, après `zwilling:signal_regler_1204` |
| `netz:signale_server_plan_1204` (T15-bis) | serveur | AUS (S80 double S108 : question M10 ; noms S57/S90 : question M3) | poser 202100 → 202140 ; `tagesbericht:netz` AN ; liens du catalogue S104–S108 ; puis la clé après GO M3 |

**AUS = int6 à l'octet.** L'empreinte AUS a été prise sur l'int6 nue (@230e947068, worktree détaché) **avant toute fusion**, avec les bancs AUS des lots en mode « écrire l'empreinte ».

| banc AUS | md5 sur l'int6 nue | md5 de la fixture sur l'int7 |
|---|---|---|
| `signal-einmal-kanaele-1204-aus.json` (T3-bis) | 4105b47514b0… | 4105b47514b0… (identique) |
| `t6abis-aus.json` (T6a-bis) | bf8651425a2e… | bf8651425a2e… (identique) |

Ces deux bancs AUS passent sur l'int7 en UTC et en Berlin (§6). Pour T15-bis, côté serveur, `t15bis-plan-pglite` compare l'AUS au monde SANS les migrations du lot : vert.

## 6. Bancs (`--maxWorkers=1`, UTC ET Europe/Berlin, lourds sous `flock /tmp/banc.lock`) sur @277b58100a

| banc | UTC | Berlin |
|---|---|---|
| Lots (24 fichiers). **T3-bis** : signal-einmal-kanaele ×3, dont l'AUS avec la fixture = int6 et le Chromium (browser) ; zwilling signal-einmal-kanaele. **T6a-bis** : t6abis-aus, -seuils, -material-lage pglite ; a16-signal-regler-waechter ; tuev serveur et fuhrpark ; v3-f2. **T15-bis** : m10-t15bis/*, soit plan (AUS = monde SANS), s22, s57, s70, s80, s90 (égalité serveur = navigateur) et draht. | 214/214 | 214/214 |
| Chaîne PGlite + aller-retour des inverses (§4) | 4/4 | 4/4 |
| Voisins (533 fichiers) : netz-vorschlaege*, netz-draht*, t12-etat-cible, vertretung* (dont vertretung-pglite avec NACH fusionné), src/modules/{fuhrpark, material, unterkunft, fahrgemeinschaft}/** | 5305/5305 | 5305/5305 |
| Manifeste `node scripts/db-manifest.mjs vergleich` | 0 écart (3239 acceptés), exit 0 | — |
| Build (adresses factices du hook, `distPruefen` = 0 adresse réelle) | **140** assets, exit 0 | — |
| eslint, 28 fichiers changés depuis l'int6 | 0 erreur, 1 avertissement | — |

- **Égalité serveur = navigateur de T15-bis** : bancs s57, s70, s80 et s90, et le lien S104–S108 de `t15bis-draht`. Tous verts dans la ligne « Lots », aux deux fuseaux.
- **Avertissement eslint** : `react-hooks/exhaustive-deps` dans FuhrparkWaechter.jsx l.104. Il est **hérité** : présent à l'identique sur l'int6 nue.
- **Regex** : aucun lookbehind dans src.

**Rouges : aucun.** Rien à classer hérité ou causé.

## 7. Questions

- **Q1 (à M10 ; garde 108 à l'intérieur de T15-bis).** Les inverses 202120, 202130 et 202140 rendent à `netz_plan_server_fakten` le corps de la règle d'avant, sans garde de marque. Leur en-tête dit « à rebours », mais rien ne l'impose.
  - **Mesure** (PGlite, chaîne entière, clé AUS) : l'inverse 202120 joué alors que 202130 et 202140 sont posées **passe sans erreur**. Le corps perd les appels S70 et S80, alors que `netz_plan_s70_fakten` et `netz_plan_s80_fakten` restent en place. C'est le défaut que vise la décision 108 : un effacement silencieux d'une règle posée plus tard, ici à l'intérieur d'un même lot.
  - **Risque** : nul tant qu'on joue les inverses dans l'ordre documenté. L'aller-retour à rebours est prouvé vert (§4).
  - **Pas corrigé dans l'intégration**, puisque c'est un fichier du lot. Proposition : une garde `strpos(prosrc, '<marque S70/S80>') > 0 → 55000` dans 202120⁻¹ et 202130⁻¹ (et dans 202110⁻¹ pour S90), à faire par le lot T15-bis. À décider par M10.
- **Q2 (rappel, déjà chez M10/M3).** `netz:signale_server_plan_1204` reste AUS : S80 double S108 (M10), et les noms lus par S57/S90 (M3).

## 8. Fin

- Worktree temporaire de l'int6 nue (bouchon `reglerSeuils.js` jamais poussé) retiré.
- Commits signés `M40-I7 <m40@bus>`, sans aucune autre attribution.
- Pas de stash, de `--no-verify`, de `add -A` ni de force-push.

## 9. Suite D43 (Q1 tranchée par M40) — nouvelle tête **@5b9e71d74f**

Un seul commit, séparé (5b9e71d74f) : 3 inverses durcis et le banc. Rien d'autre ne change, aucune migration posée n'est réécrite.

Les inverses 202110⁻¹, 202120⁻¹ et 202130⁻¹ refusent en **55000** tant que le corps en vigueur de `netz_plan_server_fakten` porte la marque d'une règle posée plus tard, détectée par strpos. Les marques sont les vraies, posées par les migrations :

| inverse | marques qui le font refuser |
|---|---|
| 202110⁻¹ | `-- lot T15-bis (S90, 20261204202120)`, `-- lot T15-bis (S70, 20261204202130)`, `-- lot T15-bis (S80, 20261204202140)` |
| 202120⁻¹ | S70 et S80 |
| 202130⁻¹ | S80 |

Les gardes sont dans le bloc `do $inv$`, après le refus sous AN. Le corps rendu reste à l'octet.

Banc `integration-7-kette-pglite` :
- **⑤ hors ordre** : les 3 inverses donnent 55000 et la photo des fonctions ne change pas. **Rouge avant la garde** : avec les inverses d'avant, 202110⁻¹ passe (« expected 'ok' to be '55000' »), journal d43-avant-UTC. **Vert après.**
- **④ à rebours** : toujours égal au monde SANS les 7 migrations, et le re-aller redonne la chaîne à l'octet.

Les bancs m10-t15bis/* (aller-retours du lot, joués à rebours) restent verts : **66/66 en UTC et 66/66 en Berlin** (8 fichiers). Manifeste : **0 écart**.

## int7-bis (M40-I7B)
Branche `m10/a-integration-7-1204` **@fadccde487** (de 5b9e71d74f). Base int6 **@155f393566** (base prod 92fc1205c6 ; la tête int6 finale —
merge afd5b1e51c + T15 ⑥ — donnera un dernier merge, petit). Auteur M40-I7B ; merges seulement ; rien n'est posé. MISSION-I7B.md, décision 121, D56.

### Commits
| commit | étape | conflits et choix |
|---|---|---|
| 3f8f297f2f | ① garde de 202100⁻¹ (R1 de R17, décisions 108/120, D43) : 55000 tant que `netz_plan_server_fakten` porte « -- lot T15-bis (S57/S90/S70/S80, 2021x0) » ; banc ⑤ 4e cas | — |
| c10886a256 | ② refusion : merge de l'int6 @155f393566 | **1 conflit** : `vertretung-pglite` NACH → union triée sans doublon (179 int7, 173 int6 → 180 ; l'int6 n'apporte que 20261204400000), commentaires des deux côtés. `roles.js`, `styles.js` = int6 = prod 92fc1205c6, entrés sans conflit |
| 1c22146b9b | ③ `a16c-ordre-de-pose` : monde B = `ohne [...INT6, ...INT7]`, puis INT6, puis INT7 (écrit en tête du banc) | — |
| fadccde487 | ③ (suite) `g6-inverse-gardes` (décision 120) : POSE = int5, int6, **int7** | même cause, vue au rejeu (non listée par R17) |

### ① 202100⁻¹
Rouge sur 5b9e71d74f (l'inverse passe « ok » et efface ; ④ tombe en cascade), vert après. ④ : à rebours = monde SANS, re-aller à l'octet.

### ③ les deux bancs de l'int6 qui jouaient l'int7 dans un monde « sans int6 »
- `a16c-ordre-de-pose` : sans ③, `202210 : 20261204200700 (T6a) doit être posée avant` ; avec, 3/3 UTC et Berlin.
- `g6-inverse-gardes` : même refus au montage du monde SANS (fichier entier rouge) ; avec INT7 dans POSE (② retour : les 7 de l'int7 d'abord ;
  ③ re-aller : à la fin), 4/4 UTC et Berlin. Ajouts de listes seulement, aucune assertion retirée, aucune borne relevée.

### Bancs (`--maxWorkers=1`, flock), UTC ET Berlin, sur fadccde487 — 33 fichiers
integration-7-kette (chaîne int7 : aller, retour, re-aller ; gardes D43 + 202100⁻¹), m10-t15bis/* (7), m10-t6abis/* (2), t6abis-aus,
signal-einmal-kanaele (lib et AUS), a16c-inverse-gardes (décision 108), g6-inverse-gardes (décision 120), a16c-ordre-de-pose,
a16c-ausfuehren-marken, a1-t45-inverse-garde, a16-signal-regler-waechter, a16-kette-fusion-t2, a16-verantwortung-motor,
zwilling-katalog (pglite, an, aus), ketten-500 (4), push-kette-uhr, r10-journal-kette, k3-dokument-kette-archiv, vertretung, t12-etat-cible.
- **UTC : 286/287 ; Berlin : 286/287.** Le seul rouge : `m10-t6abis/t6abis-material-lage-pglite` ③ — **hérité** : rouge aussi sur 3f8f297f2f
  (avant la refusion) ; absent de l'int6 (pas de prod nue où le jouer). Cause : le banc ancre ses mouvements sur le **04.12 07:00** (`tag(-10)`,
  « 10 jours dehors ») alors que le serveur compte depuis l'heure réelle : le 05.12, il lit 11. Banc dépendant de l'horloge, du lot T6a-bis ;
  non touché ici — **à corriger par son auteur** (ancrer sur la date du jour), signalé à M40.
- Manifeste `db-manifest vergleich` : **0 écart ×2** (3239 acceptés).
- Build (D70 : les 4 VITE_SUPABASE_* factices, URL/KEY génériques retirées) : **140 assets**, MAX_ASSETS 140 ; **0 fichier de dist/ avec une valeur réelle**, distPruefen 0 ; rien de dist/ commité.
- eslint (fichiers touchés) : 0.
- Note : un premier lancement des 33 avait une liste vide (fichier écrit hors du scratchpad) et jouait toute la suite : arrêté (TaskStop), aucun résultat retenu, relancé.

### Pour la suite
Dernier merge quand la tête int6 finale existe (afd5b1e51c + T15 ⑥). Relecture du delta : R17 (décision 121).
