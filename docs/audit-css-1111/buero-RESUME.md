# Audit CSS complet — profil Büro (Verwaltung) · 12.11.2026

Mesure seule, aucune correction. Outils partagés `scripts/m3-css/` @`b3013eee4d` : abri commun (`abri.mjs`), sonde, `foto.mjs`, et le pilote de modales de ce poste. Local seulement (vite DEV + Chromium sur les sources, jamais `dist/`), jamais staging ni prod : les 7 variables Supabase sont forcées à `http://127.0.0.1:9` / bidon, `SUPABASE_ACCESS_TOKEN` retiré, HTTP **et** WebSocket coupés hors 127.0.0.1, monde vérifié après chaque `goto`. Chaque passage a fini sur « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».

| | |
|---|---|
| Base d'audit — écrans du menu latéral | `ebca2fab48` = prod 33 `8ccb1e3112` + les 9 têtes livrées + `PATCH-App.jsx` (arbre). Passage du 12.11 06:25:57Z → 06:31:23Z. |
| Base d'audit — onglets et modales | `0092e9a204` = la même + la **garde navigateur** `6dfaaf9adb` (`a/garde-navigateur-1111`). Preuve : `git merge-base --is-ancestor 6dfaaf9adb HEAD` → **GARDE-OK**. Passages du 12.11 06:48Z → 06:58Z. |
| Matrice | 26 écrans + 27 onglets internes + 9 modales = 62 vues × 10 largeurs × 2 thèmes |
| Largeurs | 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 (tactile simulé ≤ 1180, souris au-delà) |

## Couverture

- **cases passées : 1238/1240** — erreurs : 2 · manquantes : 0
- cases avec au moins un défaut : **901** · sans défaut : 337
- défauts relevés : **6817** en 190 groupes (sélecteur × critère)

Les 2 cases en erreur, nommées : `lage⧉suche-app` à **320 px** (clair et sombre) — l'ouvreur `[data-anker="schale-suche-oeffnen"]` est `display:none` à cette largeur (vérifié dans la page : il existe, 0 rect). À 320 px la recherche s'ouvre par le menu latéral (`menue-suche`), chemin que le pilote n'emprunte pas. Aucune autre case ne manque.

## Défauts par critère

| critère | défauts | groupes | cases touchées | |
|---|---:|---:|---:|---|
| cible<44 **souris** | 4312 | 142 | 372 |  |
| var-non-definie | 984 | 4 | 246 | *(les 4 jetons : corrigés par `m3/css-styles-1111` @`e2e8eaedbb`, pas encore fondu, donc absent de la base d'audit)* |
| contraste | 853 | 6 | 508 | *(dont **409 cases du seul badge de harnais** `⚠ STAGING · TEST` — faux positif, voir plus bas)* |
| cible<44 **tactile** | 458 | 52 | 104 |  |
| texte-deborde | 198 | 9 | 86 |  |
| sombre-casse | 12 | 3 | 2 |  |
| hscroll | 0 | 0 | 0 | |
| chevauchement | 0 | 0 | 0 | |
| sticky-transparent | 0 | 0 | 0 | |
| cls | 0 | 0 | 0 | |

## Les 15 défauts les plus répandus

« cases » = cases (écran × largeur × thème) où le défaut apparaît ; « pire mesure » = la plus mauvaise valeur relevée.

| # | critère | sélecteur | cases | vues | pire mesure | porteur probable |
|---:|---|---|---:|---:|---|---|
| 1 | contraste | `div` | 409 | 41 | « ⚠ STAGING · TEST » 3.64:1 (seuil 4.5) rgb(255, 255, 255) sur rgb(138,110,46) | — |
| 2 | cible<44 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | 366 | 61 | « Personal » 54x18 (souris) | src/modules/navigation/NavFaden.jsx, src/styles.js |
| 3 | cible<44 | `button[data-anker="nav.favorit"].nav-faden-stern` | 366 | 61 | « ☆ » 28x18 (souris) | src/modules/navigation/NavFaden.jsx |
| 4 | var-non-definie | `--slate` | 246 | 62 | sans repli : .fuss-fremd ‹inline› | src/styles.js |
| 5 | var-non-definie | `--t-basis` | 246 | 62 | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | src/styles.js |
| 6 | var-non-definie | `--line-soft` | 246 | 62 | sans repli : .vb-kopf:hover ‹inline› | src/modules/smart/verbunden.css.txt, src/styles.js |
| 7 | var-non-definie | `--st-err` | 246 | 62 | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | src/styles/maPremium.js |
| 8 | cible<44 | `div.fsearch.msuche > div.fsearch-bar > input` | 162 | 27 | « Abwesenheiten durchsuchen » 865x34 (souris) | src/legacy/App.jsx, src/modules/datencenter/datencenterZiele.css |
| 9 | cible<44 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | 142 | 61 | « 🔗Link kopieren » 97x18 (souris) | src/modules/navigation/NavFaden.jsx |
| 10 | cible<44 | `button[data-anker="zentrale.personal.schulungen"].zentrale-glied` | 126 | 21 | « SchulungenSchulungen und Unterweisungen. » 92x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 11 | cible<44 | `button[data-anker="zentrale.personal.urlaubverw"].zentrale-glied` | 126 | 21 | « UrlaubUrlaub verwalten. » 59x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 12 | cible<44 | `button[data-anker="zentrale.personal.kosten"].zentrale-glied` | 126 | 21 | « KostenPersonalkosten. » 62x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 13 | cible<44 | `button[data-anker="zentrale.personal.psakleidung"].zentrale-glied` | 126 | 21 | « PSA & KleidungPSA und Arbeitskleidung. » 111x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 14 | cible<44 | `button[data-anker="zentrale.personal.medizinisch"].zentrale-glied` | 126 | 21 | « Medizin. UnterlagenMedizinische Unterlag » 139x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
| 15 | cible<44 | `button[data-anker="zentrale.personal.bestaetigungen"].zentrale-glied` | 126 | 21 | « BestätigungenBestätigungen der Mitarbeit » 105x34 (souris) | src/modules/gemeinsam/ZentraleBand.jsx, src/styles/bueroEcrans.js |
## Vérification à l'œil des défauts les plus répandus

Photos prises avec `foto.mjs` (durci) dans l'arbre gardé, 12.11 ~06:58Z.

| # | défaut | ce que montre la photo / la source | verdict |
|---:|---|---|---|
| 1 | `contraste` sur `div` — `« ⚠ STAGING · TEST »` 3.64:1, 409 cases | photo `lage` 1440 clair : une pastille ambre à texte blanc, en bas à droite, par-dessus l'écran. `src/main.jsx:39` la pose `position:fixed` **si et seulement si** `IST_STAGING` ; l'abri du harnais (`abri.mjs` @`ee0b24ae22`) force `VITE_UMGEBUNG=staging`, donc elle apparaît dans toute mesure faite après cette tête. En production `IST_STAGING` est faux : la pastille n'existe pas. | **FAUX POSITIF — artefact du harnais.** Il n'est pas retiré du `.json` (la mesure reste la mesure) mais il ne compte pas comme défaut de l'app. Sans lui, `contraste` retombe à 444 relevés. Signalé au chef : il touche les 5 profils et écrase le classement. |
| 2, 3, 9 | `cible<44` sur le fil d'Ariane (`nav-faden-teil`, `nav-faden-stern`, `nav-faden-link`), 366 / 366 / 142 cases | photo `lage` 1440 clair : la ligne « Assistenz › Lage » en haut à gauche et « ☆ · 🔗 Link kopieren » en haut à droite sont bien des boutons de texte fin, 18 px de haut. | **réel** (mesure confirmée à l'œil). Voulu en souris par `src/styles/bueroEcrans.js:30` : toutes les règles « 44 px » y sont enfermées dans `@media (pointer:coarse)`. Décision du chef : la mesure reste, les comptes souris/tactile sont séparés ; le conflit avec HOTFIX-ECRANS bureau ② part à A. |
| 4 à 7 | `var-non-definie` : `--slate`, `--t-basis`, `--line-soft`, `--st-err`, 246 cases chacun | invisible par nature (une déclaration invalide tombe) : vérifié dans les sources de l'arbre mesuré — `grep -rn -- "--slate *:" src index.html` ne trouve aucune définition, pour les quatre ; les jetons voisins existants sont `--line` et `--c-line`. | **réel**, et **déjà corrigé** par `m3/css-styles-1111` @`e2e8eaedbb` (rendu à A, pas encore fondu, donc absent de la base d'audit). Les 984 relevés tombent avec ce wagon ; ce sont les 4 seules `var` mortes du profil. |
| 8 | `cible<44` sur l'`input` de recherche, 162 cases | photo `abwesenheiten` 1280 clair + mesure dans la page : la barre `.fsearch-bar` fait **948×52**, l'`input` qu'elle contient **865×34** (padding 8 px haut et bas). La barre est un `div` sans `label` ni curseur de clic : la cible réelle est bien l'`input`. | **réel**, faible gravité : la hauteur manque de 10 px et la correction tient en une règle (`min-height:44px` sur l'`input`, la barre a déjà la place). |
| 10 à 15 | `cible<44` sur le bandeau Ressort (`zentrale-glied`), 126 cases chacun | photo `bestaetigungen` 1280 clair : la rangée « Personal · Dokumente & Befähigungen · Schulungen · Urlaub · Bestätigungen · Kosten · PSA & Kleidung · Medizin. Unterlagen » — des onglets de 34 px de haut. | **réel** (mesure confirmée), même cause que 2/3/9 : `bueroEcrans.js:49` pose `height:var(--tap,44px)` **uniquement** sous `@media (pointer:coarse)`. |

Aucun autre faux positif trouvé dans les 15 premiers.

## Noms de la démonstration

Les noms de `src/lib/demoData.js` sont de **vrais collègues** : toutes leurs formes sont masquées dans `buero.json`. 5 personnes y sont définies, 5 apparaissaient dans les textes relevés — 30 occurrences remplacées par `[masqué]`, sélecteur et mesure conservés. Les lieux (`Kaiserslautern Hbf`, `Karlsruhe Gbf`, `Mannheim Rbf`, `Ludwigshafen Rbf`, `Homburg (Saar)`) sont gardés : ce sont des chantiers.

**La recherche doit se faire en SOUS-CHAÎNE, sans frontière de mot** : la sonde relève du `textContent` collé, donc un nom apparaît soudé à ce qui l'entoure (`Person<Prénom Nom>2Pflicht offen: 2`). Un contrôle par `\b…\b` ou `(?<![\w-])…` passe à côté de ces formes.

## Écrans, onglets et modales mesurés

### Écrans du menu latéral (26)

`abweichungen`, `abwesenheiten`, `antr`, `assistent`, `bestaetigungen`, `bilanz`, `datencenter`, `dokumentation`, `dokumente`, `fzkosten`, `fzversicherung`, `konto`, `kosten`, `lage`, `medizinisch`, `monat`, `plan`, `postfach`, `psakleidung`, `quartal`, `schulungen`, `showroom`, `stamm`, `todos`, `unterkunft`, `urlaubverw`

### Onglets internes (27)

Noms stables de la sonde @`b3013eee4d` (compteur retiré du libellé ; le code de qualification des écrans `dokumente` est conservé).

`abwesenheiten›👥 Übersicht`, `abwesenheiten›🕐 Zeiterfassung`, `datencenter›Dokumente`, `datencenter›Dossiers`, `datencenter›Zu klären`, `dokumente›100 SI`, `dokumente›150 SA`, `dokumente›175 SA W`, `dokumente›200 HELFER`, `dokumente›225 ARB W`, `dokumente›250 BAE`, `dokumente›275 MO LF`, `dokumente›300 SAS`, `dokumente›325 BÜP`, `dokumente›350 HBÜP`, `dokumente›375 HIB`, `dokumente›400 ATWS BED`, `dokumente›425 WS HFE`, `lage›Diese Woche`, `lage›Dieser Monat`, `lage›Heute`, `lage›Ohne Datum`, `lage›Später`, `postfach›Deckung`, `postfach›Eingang`, `postfach›Nach Zeitraum`, `postfach›Zu tun`

### Modales et tiroirs (9)

Trouvés par le pilote de ce poste : il clique les ouvreurs candidats de chaque écran et guette le calque commun des 5 pilotes (`.mx-sheet.on`, `.modal-bg`, `[role="dialog"]` / `[aria-modal="true"]` non masqués, voiles maison), peint et plus haut que 80 px. **58 ouvertures, 9 modales distinctes** — les deux premières sont partout (band Josan sur les 26 écrans, recherche globale sur 25).

| case | ce que c'est | ouvreur |
|---|---|---|
| `lage⧉josan-band` | le tiroir « Auf diesem Schirm » du band Josan — présent sur les 26 écrans | `josan-knopf` |
| `lage⧉suche-app` | la recherche dans toute l'app — présente sur 25 écrans | `schale-suche-oeffnen` |
| `datencenter⧉datei-vorschau` | l'aperçu d'un document (👁) | `datencenter.fiche.oeffnen` |
| `datencenter⧉dokument-pruefen` | « Dokument prüfen » (🔍) | bouton « 🔍 Prüfen » |
| `datencenter⧉dokument-bearbeiten` | « Dokument bearbeiten » (✎) | bouton « ✎ Bearbeiten » |
| `dokumente⧉dokument-anfordern` | « Dokument beim Mitarbeiter anfordern » | `verwaltung.dokument-anfordern` |
| `dokumente⧉dokumenttyp-in-gebrauch` | le refus « Dokumenttyp noch in Gebrauch » | `verwaltung.verwaltung.dokument-typ-loeschen` |
| `konto⧉passwort-aendern` | « Passwort ändern » | bouton « 🔑 Passwort ändern » |
| `postfach⧉datei-herunterladen` | le téléchargement d'une pièce jointe | bouton « 📎 öffnen » |

