# Audit CSS complet — profil Büro (Verwaltung) · 12.11.2026

Mesure seule, aucune correction. Sonde partagée `scripts/m3-css/sonde.mjs` @444a8ce680 (durcie : 7 variables Supabase forcées à `http://127.0.0.1:9` / bidon avant vite, `SUPABASE_ACCESS_TOKEN` retiré, `ctx.route` + `ctx.routeWebSocket` hors 127.0.0.1). Local seulement (vite DEV + Chromium, sources, jamais `dist/`), jamais staging ni prod.

| | |
|---|---|
| Base d'audit | prod 33 `8ccb1e3112` + fusion LOCALE des 9 têtes livrées = `ebca2fab48` + `PATCH-App.jsx` (arbre) |
| Matrice | 26 écrans + 27 onglets internes × 10 largeurs × 2 thèmes |
| Largeurs | 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 (tactile simulé ≤ 1180, souris au-delà) |
| Réseau | requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) |

## Couverture

- **cases passées : 1060/1060** — erreurs : 0 · manquantes : 0
- cases avec au moins un défaut : **573** · sans défaut : 487
- défauts relevés : **5458** en 184 groupes (sélecteur × critère)

## Défauts par critère

| critère | défauts | groupes | cases touchées | |
|---|---:|---:|---:|---|
| cible<44 **souris** (> 1180) | 3668 | 140 | 318 |
| cible<44 **tactile** (≤ 1180) | 426 | 51 | 90 |
| var-non-definie | 848 | 4 | 212 | *(les 4 jetons : corrigés par `m3/css-styles-1111` @`e2e8eaedbb`, pas encore fondu, donc absents de la base d'audit)* |
| contraste | 306 | 2 | 50 |
| texte-deborde | 198 | 9 | 86 |
| sombre-casse | 12 | 3 | 2 |
| hscroll | 0 | 0 | 0 |
| chevauchement | 0 | 0 | 0 |
| sticky-transparent | 0 | 0 | 0 |
| cls | 0 | 0 | 0 |

## Les 15 défauts les plus répandus

« cases » = cases (écran × largeur × thème) où le défaut apparaît ; « pire mesure » = la plus mauvaise valeur relevée.

| # | critère | sélecteur | cases | écrans | pire mesure | porteur probable |
|---:|---|---|---:|---:|---|---|
| 1 | cible<44 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | 312 | 52 | « Personal » 54x18 (souris) | src/modules/navigation/NavFaden.jsx, src/styles.js |
| 2 | cible<44 | `button[data-anker="nav.favorit"].nav-faden-stern` | 312 | 52 | « ☆ » 28x18 (souris) | src/modules/navigation/NavFaden.jsx |
| 3 | var-non-definie | `--slate` | 212 | 53 | sans repli : .fuss-fremd ‹inline› | src/styles.js |
| 4 | var-non-definie | `--t-basis` | 212 | 53 | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | src/styles.js |
| 5 | var-non-definie | `--line-soft` | 212 | 53 | sans repli : .vb-kopf:hover ‹inline› | src/modules/smart/verbunden.css.txt, src/styles.js |
| 6 | var-non-definie | `--st-err` | 212 | 53 | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | src/styles/maPremium.js |
| 7 | cible<44 | `div.fsearch.msuche > div.fsearch-bar > input` | 150 | 25 | « Abwesenheiten durchsuchen » 865x34 (souris) | src/legacy/App.jsx, src/modules/gemeinsam/ListenFilter.jsx |
| 8 | cible<44 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | 120 | 52 | « 🔗Link kopieren » 97x18 (souris) | src/modules/navigation/NavFaden.jsx |
| 9 | cible<44 | `button[data-anker="zentrale.personal.schulungen"].zentrale-glied` | 114 | 19 | « SchulungenSchulungen und Unterweisungen. » 92x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 10 | cible<44 | `button[data-anker="zentrale.personal.urlaubverw"].zentrale-glied` | 114 | 19 | « UrlaubUrlaub verwalten. » 59x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 11 | cible<44 | `button[data-anker="zentrale.personal.kosten"].zentrale-glied` | 114 | 19 | « KostenPersonalkosten. » 62x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 12 | cible<44 | `button[data-anker="zentrale.personal.psakleidung"].zentrale-glied` | 114 | 19 | « PSA & KleidungPSA und Arbeitskleidung. » 111x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 13 | cible<44 | `button[data-anker="zentrale.personal.medizinisch"].zentrale-glied` | 114 | 19 | « Medizin. UnterlagenMedizinische Unterlag » 139x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 14 | cible<44 | `button[data-anker="zentrale.personal.bestaetigungen"].zentrale-glied` | 114 | 19 | « BestätigungenBestätigungen der Mitarbeit » 105x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 15 | cible<44 | `button[data-anker="zentrale.personal.dokumente"].zentrale-glied.an` | 84 | 14 | « Dokumente & BefähigungenDokumente und Be » 185x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |

## Vérification à l'œil des 10 premiers

**Partielle** : ordre A …bg3j (12.11, ~06:32Z) — plus aucun navigateur, aucun vite, jusqu'au feu vert ; les photos (`foto.mjs`) reprennent alors. Ce qui a pu être établi **sans navigateur**, dans les sources, figure ci-dessous ; deux des trois lignes sont tranchées, la troisième reste à vérifier à l'œil.

| défaut | vérification statique | verdict |
|---|---|---|
| `var(--slate)`, `var(--t-basis)`, `var(--line-soft)`, `var(--st-err)` | `grep -rn -- "--slate *:" src index.html` → aucune définition, pour les quatre ; les jetons voisins existants sont `--line` et `--c-line` | **À VÉRIFIER à l'œil** (aucune photo encore) — la preuve statique est forte : la déclaration est invalide et tombe, sans repli. **Déjà corrigé** par `m3/css-styles-1111` @`e2e8eaedbb` (rendu à A, pas encore fondu, donc absent de la base d'audit). Les 848 relevés tombent avec ce wagon ; ce sont les 4 seules `var` mortes du profil. |
| `cible<44` relevées « (souris) » — 3668 des 4094 | `src/styles/bueroEcrans.js:30` ouvre `@media (pointer:coarse)` et toutes les règles qui posent `min-height:var(--tap,44px)` — `.nav-faden-teil` (l. 48), `.zentrale-glied` (l. 49), `.linkbtn` (l. 50) — se ferment avec ce bloc l. 54. En pointeur fin, rien ne les relève : mesuré 18 px (fil d'Ariane), 34 px (bandeau Ressort). | **À VÉRIFIER à l'œil** (aucune photo encore) ; la mesure est **gardée telle quelle** (décision M3.chef-css §5, 12.11 : Wortlaut 185 « 44 px … partout, à toutes les largeurs », et `c-stat-08` étend les 44 px au bureau). Les deux comptes sont séparés dans le tableau ci-dessus. Le conflit avec le lot HOTFIX-ECRANS bureau ② est un **constat pour A**, porté au regroupement par le chef ; rien n'est tranché ici. |
| les 8 autres défauts du top 15 | non vérifiés | **À VÉRIFIER à l'œil** : en attente du feu vert navigateur ; aucune photo n'a encore confirmé un seul défaut de ce rapport. |

## Noms de la démonstration

Les noms de `src/lib/demoData.js` sont de **vrais collègues** : toute forme est masquée dans `buero.json`. 5 personnes y sont définies ; 5 apparaissaient dans les textes relevés (`Timon Neuber`, `Fabian Nack`, `Bertil Bornemann`, `Milan Alder`, `Dorian Hellmann`), remplacées par `[masqué]` — 30 occurrences en tout, sélecteur et mesure conservés.

**La recherche doit se faire en SOUS-CHAÎNE, sans frontière de mot** : la sonde relève `textContent` collé, donc un nom y apparaît soudé à ce qui l'entoure (`PersonFabian Nack2Pflicht offen: 2`). Un contrôle par `\b…\b` ou `(?<![\w-])…` passe à côté de ces formes — c'est ce qui m'était arrivé.

## Écrans, onglets et modales mesurés

### Écrans du menu latéral (26)

`abweichungen`, `abwesenheiten`, `antr`, `assistent`, `bestaetigungen`, `bilanz`, `datencenter`, `dokumentation`, `dokumente`, `fzkosten`, `fzversicherung`, `konto`, `kosten`, `lage`, `medizinisch`, `monat`, `plan`, `postfach`, `psakleidung`, `quartal`, `schulungen`, `showroom`, `stamm`, `todos`, `unterkunft`, `urlaubverw`

### Onglets internes (27)

**À rejouer au feu vert** : 20 de ces 27 onglets portent un compteur collé au libellé (`lage›Heute22`, `datencenter›Dossiers18`, `dokumente›100 SI 🔒5`…). La sonde partagée @`35a774b863` nomme désormais la case par un attribut stable, sinon par le libellé sans puce ni chiffres collés. Les noms ci-dessous sont donc ceux de l'ancien nommage ; au feu vert, seuls les onglets sont rejoués (les 26 écrans du menu latéral sont acquis) et les lignes `view` contenant « › » de ce premier passage sont retirées avant d'agréger. Attention pour les 14 `dokumente›…` : le code de la qualification (« 100 SI », « 425 WS HFE ») fait partie du libellé, seul le chiffre collé au 🔒 est un compteur.

`abwesenheiten›👥 Übersicht`, `abwesenheiten›🕐 Zeiterfassung`, `datencenter›Dokumente`, `datencenter›Dossiers18`, `datencenter›Zu klären23`, `dokumente›100 SI 🔒5`, `dokumente›150 SA 🔒4`, `dokumente›175 SA W 🔒4`, `dokumente›200 HELFER 🔒2`, `dokumente›225 ARB W 🔒4`, `dokumente›250 BAE 🔒2`, `dokumente›275 MO LF 🔒4`, `dokumente›300 SAS 🔒3`, `dokumente›325 BÜP 🔒5`, `dokumente›350 HBÜP 🔒4`, `dokumente›375 HIB 🔒4`, `dokumente›400 ATWS BED 🔒4`, `dokumente›425 WS HFE 🔒4`, `lage›Diese Woche4`, `lage›Dieser Monat0`, `lage›Heute22`, `lage›Ohne Datum3`, `lage›Später0`, `postfach›Deckung`, `postfach›Eingang`, `postfach›Nach Zeitraum`, `postfach›Zu tun`

### Modales et tiroirs

**Pas encore mesurés** — le pilote est écrit et contrôlé (`node --check`), il n'a jamais été lancé : l'arrêt navigateur est tombé avant. Il mesure chaque modale aux 10 largeurs × 2 thèmes et écrit `view = "<écran>⧉<modale>"` dans le même `.jsonl`. Code dans `RAPPORT-m3-audit-buero-1111.md` ; il passe par l'abri commun `scripts/m3-css/abri.mjs` et par le calque commun des 5 pilotes (`.mx-sheet.on`, `.modal-bg`, `[role="dialog"]`/`[aria-modal="true"]` non masqués, voiles maison `.datei-vorschau-bg`, `.phc-voile`, `.kmo-voile`, `.k2-modal`, `.pa2-schleier`, `.tut-schleier`), peint et plus haut que 80 px.
