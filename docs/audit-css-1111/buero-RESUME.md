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

| critère | défauts | groupes | cases touchées |
|---|---:|---:|---:|
| cible<44 | 4094 | 166 | 408 |
| var-non-definie | 848 | 4 | 212 |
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

**En attente** : ordre A …bg3j (12.11, ~06:32Z) — plus aucun navigateur, aucun vite, jusqu'au feu vert. Les photos (`foto.mjs`) et l'ouverture des modales reprennent au feu vert. Ce qui a pu être vérifié **sans navigateur**, dans les sources, figure ci-dessous.

| défaut | vérification statique | verdict |
|---|---|---|
| `var(--slate)`, `var(--t-basis)`, `var(--line-soft)`, `var(--st-err)` | `grep -rn -- "--slate *:" src index.html` → aucune définition, pour les quatre ; les jetons voisins existants sont `--line` et `--c-line` (`src/styles.js`) | **réel** : la déclaration est invalide et tombe, sans repli |
| `cible<44` relevées « (souris) » (n° 1, 2, 7 à 15) | `src/styles/bueroEcrans.js:30` ouvre `@media (pointer:coarse)` et TOUTES les règles qui posent `min-height:var(--tap,44px)` — dont `.nav-faden-teil` (l. 48), `.zentrale-glied` (l. 49), `.linkbtn` (l. 50) — se ferment avec ce bloc l. 54. En pointeur fin, rien ne les relève : mesuré 18 px (fil d'Ariane), 34 px (bandeau Ressort). | **réel, mais voulu par le lot HOTFIX-ECRANS bureau ②** : la mise à 44 px est tactile seulement. Reste à trancher : le cahier écrit « cible < 44×44 » sans distinction, la sonde applique donc 44 aux deux. **Je ne retire rien seul** — si le chef retient 24×24 en souris (WCAG 2.2 AA), les n° 9 à 15 (34 px de haut) deviennent conformes, tandis que les n° 1, 2 et 8 (18 px) restent des défauts. Décision au chef : elle vaut pour les 5 profils. |
| n° 3 à 6 — portée | les 4 jetons manquants sont dans des fichiers partagés (`src/styles.js`, `src/styles/maPremium.js`, `src/modules/smart/verbunden.css.txt`) : ils touchent les 5 profils, pas seulement Büro | **réel**, à remonter au chef pour un seul correctif commun |

## Écrans, onglets et modales mesurés

### Écrans du menu latéral (26)

`abweichungen`, `abwesenheiten`, `antr`, `assistent`, `bestaetigungen`, `bilanz`, `datencenter`, `dokumentation`, `dokumente`, `fzkosten`, `fzversicherung`, `konto`, `kosten`, `lage`, `medizinisch`, `monat`, `plan`, `postfach`, `psakleidung`, `quartal`, `schulungen`, `showroom`, `stamm`, `todos`, `unterkunft`, `urlaubverw`

### Onglets internes (27)

`abwesenheiten›👥 Übersicht`, `abwesenheiten›🕐 Zeiterfassung`, `datencenter›Dokumente`, `datencenter›Dossiers18`, `datencenter›Zu klären23`, `dokumente›100 SI 🔒5`, `dokumente›150 SA 🔒4`, `dokumente›175 SA W 🔒4`, `dokumente›200 HELFER 🔒2`, `dokumente›225 ARB W 🔒4`, `dokumente›250 BAE 🔒2`, `dokumente›275 MO LF 🔒4`, `dokumente›300 SAS 🔒3`, `dokumente›325 BÜP 🔒5`, `dokumente›350 HBÜP 🔒4`, `dokumente›375 HIB 🔒4`, `dokumente›400 ATWS BED 🔒4`, `dokumente›425 WS HFE 🔒4`, `lage›Diese Woche4`, `lage›Dieser Monat0`, `lage›Heute22`, `lage›Ohne Datum3`, `lage›Später0`, `postfach›Deckung`, `postfach›Eingang`, `postfach›Nach Zeitraum`, `postfach›Zu tun`

### Modales et tiroirs

**Pas encore mesurés** — le pilote est écrit et contrôlé (`node --check`), il n'a jamais été lancé : l'arrêt navigateur est tombé avant. Il mesure chaque modale aux 10 largeurs × 2 thèmes et écrit `view = "<écran>⧉<modale>"` dans le même `.jsonl`. Code dans `RAPPORT-m3-audit-buero-1111.md`.
