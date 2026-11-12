# Audit CSS complet — profil Büro (Verwaltung) · 12.11.2026

Mesure seule, aucune correction. Outils partagés `scripts/m3-css/` @`f6df498425` : abri commun (`abri.mjs`), sonde, `foto.mjs`, et le pilote de modales de ce poste. Local seulement (vite DEV + Chromium sur les sources, jamais `dist/`), jamais staging ni prod : les 7 variables Supabase sont forcées à `http://127.0.0.1:9` / bidon, `SUPABASE_ACCESS_TOKEN` retiré, HTTP **et** WebSocket coupés hors 127.0.0.1, monde vérifié après chaque `goto`. Chaque passage a fini sur « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».

| | |
|---|---|
| Base d'audit | `0092e9a204` = prod 33 `8ccb1e3112` + les 9 têtes livrées + la **garde navigateur** `6dfaaf9adb` + `PATCH-App.jsx` (arbre). Fusion LOCALE, jamais poussée. Preuve dans le fichier de preuve : **GARDE-OK (6dfaaf9adb ancêtre de 0092e9a204)**. |
| Lancement | **par vitest seulement** (décision A …1mqz) : `scripts/m3-css/lanceur-sur.sh env … npx vitest run --project baenke scripts/m3-css/instrument.test.js`. Les instruments refusent `node`. Les trois passages : `Tests 1 passed`, **« tentatives sortantes : 0 »**, `dist/` supprimé avant chacun. |
| Preuve de chaque passage | `GARDE-OK` · « env : aucune adresse Supabase réelle » · « clés bidon vérifiées (7 variables…) » · **« monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau »** · « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) » |
| Quand | 12.11.2026 : écrans et onglets 428 s (passe finale, outils @`f6df498425`) · découverte des modales 189 s · mesure des modales 109 s · 3 photos |
| Matrice | 26 écrans + 36 onglets internes + 9 modales = 71 vues × 10 largeurs × 2 thèmes |
| Largeurs | 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 (tactile simulé ≤ 1180, souris au-delà) |

## Couverture

- **cases passées : 1418/1420** — erreurs : 2 · manquantes : 0
- cases avec au moins un défaut : **870** · sans défaut : 548
- défauts relevés : **7526** en 191 groupes (sélecteur × critère)

`cible<44` est comptée en quatre seuils depuis l'outil @`ff64088383` : le plancher est 44×44 au doigt, 24×24 à la souris (WCAG 2.5.8). Une cible **souris de 24 à 43 px** manque la cible tactile mais tient le plancher souris — c'est le cas de 3748 des 5578 relevés, dont tout le bandeau Ressort (34 px). Les **1040 relevés souris sous 24 px** (fil d'Ariane, 18 px) et les **118 tactiles sous 24 px** sont les plus durs ; 672 relevés tactiles sont entre 24 et 43 px. Le défaut reste nommé « cible<44 » dans le JSON.

`var-non-definie` n'est relevée qu'à la **première largeur de chaque passe** : son compte vaut « variables × passes », ce n'est pas une propagation sur toutes les largeurs.

Les 2 cases en erreur, nommées : `lage⧉suche-app` à **320 px** (clair et sombre) — l'ouvreur `[data-anker="schale-suche-oeffnen"]` est `display:none` à cette largeur (vérifié dans la page : il existe, 0 rect). À 320 px la recherche s'ouvre par le menu latéral (`menue-suche`), chemin que le pilote n'emprunte pas. Aucune autre case ne manque.

## Défauts par critère

| critère | défauts | groupes | cases touchées | |
|---|---:|---:|---:|---|
| cible<44 **souris** 24–43 px | 3748 | 130 | 426 |  |
| cible<44 **souris** < 24 px | 1040 | 16 | 426 |  |
| cible<44 **tactile** 24–43 px | 672 | 50 | 134 |  |
| cible<44 **tactile** < 24 px | 118 | 3 | 38 |  |
| var-non-definie | 1128 | 4 | 282 | *(les 4 jetons : corrigés par `m3/css-styles-1111` @`e2e8eaedbb`, pas encore fondu, donc absent de la base d'audit)* |
| contraste | 444 | 5 | 138 | *(aucun badge de harnais : l'abri ne force plus `VITE_UMGEBUNG` et `weltPruefen` refuse de mesurer un écran qui en porterait un)* |
| texte-deborde | 316 | 10 | 180 |  |
| sombre-casse | 60 | 3 | 10 |  |
| hscroll | 0 | 0 | 0 | |
| chevauchement | 0 | 0 | 0 | |
| sticky-transparent | 0 | 0 | 0 | |
| cls | 0 | 0 | 0 | |

## Les 15 défauts les plus répandus

« cases » = cases (écran × largeur × thème) où le défaut apparaît ; « pire mesure » = la plus mauvaise valeur relevée.

| # | critère | sélecteur | cases | vues | pire mesure | porteur probable |
|---:|---|---|---:|---:|---|---|
| 1 | cible<44 | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | 420 | 70 | « Personal » 54x18 (souris) | src/modules/navigation/NavFaden.jsx, src/styles.js |
| 2 | cible<44 | `button[data-anker="nav.favorit"].nav-faden-stern` | 420 | 70 | « ☆ » 28x18 (souris) | src/modules/navigation/NavFaden.jsx |
| 3 | var-non-definie | `--slate` | 282 | 71 | sans repli : .fuss-fremd ‹inline› | src/styles.js |
| 4 | var-non-definie | `--t-basis` | 282 | 71 | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | src/styles.js |
| 5 | var-non-definie | `--line-soft` | 282 | 71 | sans repli : .vb-kopf:hover ‹inline› | src/modules/smart/verbunden.css.txt, src/styles.js |
| 6 | var-non-definie | `--st-err` | 282 | 71 | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | src/styles/maPremium.js |
| 7 | cible<44 | `button[data-anker="nav.link-kopieren"].nav-faden-link` | 176 | 70 | « 🔗Link kopieren » 97x18 (souris) | src/modules/navigation/NavFaden.jsx |
| 8 | cible<44 | `div.fsearch.msuche > div.fsearch-bar > input` | 162 | 27 | « Abwesenheiten durchsuchen » 865x34 (souris) | src/legacy/App.jsx, src/modules/datencenter/datencenterZiele.css |
| 9 | cible<44 | `button[data-anker="zentrale.personal.schulungen"].zentrale-glied` | 126 | 21 | « SchulungenSchulungen und [masqué]en. » 92x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
| 10 | cible<44 | `button[data-anker="zentrale.personal.urlaubverw"].zentrale-glied` | 126 | 21 | « UrlaubUrlaub verwalten. » 59x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
| 11 | cible<44 | `button[data-anker="zentrale.personal.kosten"].zentrale-glied` | 126 | 21 | « KostenPersonalkosten. » 62x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
| 12 | cible<44 | `button[data-anker="zentrale.personal.psakleidung"].zentrale-glied` | 126 | 21 | « PSA & KleidungPSA und Arbeitskleidung. » 111x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
| 13 | cible<44 | `button[data-anker="zentrale.personal.medizinisch"].zentrale-glied` | 126 | 21 | « Medizin. UnterlagenMedizinische Unterlag » 139x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
| 14 | cible<44 | `button[data-anker="zentrale.personal.bestaetigungen"].zentrale-glied` | 126 | 21 | « BestätigungenBestätigungen der Mitarbeit » 105x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
| 15 | cible<44 | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | 114 | 19 | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx |
## Vérification à l'œil des défauts les plus répandus

Photos prises par `foto.mjs` **sous vitest** (`instrument.test.js`, lanceur-piège, « tentatives sortantes : 0 »), arbre gardé `0092e9a204`. Aucun bandeau de monde de test n'y est peint : `weltPruefen` refuserait de mesurer sinon.

| # | défaut | ce que montre la photo / la source | verdict |
|---:|---|---|---|
| 1, 2, 7 | `cible<44` sur le fil d'Ariane (`nav-faden-teil`, `nav-faden-stern`, `nav-faden-link`), 420 / 420 / 176 cases | photo `lage` 1440 clair : la ligne « Assistenz › Lage » en haut à gauche et « ☆ · 🔗 Link kopieren » en haut à droite sont des boutons de texte fin, 18 px de haut. | **réel**, confirmé à l'œil. Voulu en souris : `src/styles/bueroEcrans.js:30` enferme toutes les règles « 44 px » dans `@media (pointer:coarse)`. Décision du chef (Wortlaut 185) : la mesure reste, les comptes souris et tactile sont séparés ci-dessus, et le conflit avec HOTFIX-ECRANS bureau ② part à A. |
| 3 à 6 | `var-non-definie` : `--slate`, `--t-basis`, `--line-soft`, `--st-err`, 282 cases chacun | invisible par nature (une déclaration invalide tombe) : établi dans les sources de l'arbre mesuré — aucune définition pour les quatre, hors bancs et diagnostics ; les jetons voisins existants sont `--line` et `--c-line`. | **réel**, et **déjà corrigé** par `m3/css-styles-1111` @`e2e8eaedbb` (rendu à A, pas encore fondu, donc absent de la base d'audit). Ce sont les 4 seules `var` mortes du profil. |
| 8 | `cible<44` sur l'`input` de recherche, 162 cases | photo `abwesenheiten` 1280 clair + mesure dans la page : la barre `.fsearch-bar` fait **948×52**, l'`input` qu'elle contient **865×34** (padding 8 px haut et bas). La barre est un `div` sans `label` ni curseur de clic : la cible réelle est bien l'`input`. | **réel**, faible gravité : il manque 10 px de hauteur et la barre a déjà la place (`min-height:44px` sur l'`input` suffit). |
| 9 à 15 | `cible<44` sur le bandeau Ressort (`zentrale-glied`), 126 et 114 cases | photo `bestaetigungen` 1280 clair : la rangée « Personal · Dokumente & Befähigungen · Schulungen · Urlaub · Bestätigungen · Kosten · PSA & Kleidung · Medizin. Unterlagen », des onglets de 34 px de haut. | **réel**, même cause que 1/2/7 : `bueroEcrans.js:49` pose `height:var(--tap,44px)` **uniquement** sous `@media (pointer:coarse)`. |

**Aucun faux positif dans les 15 premiers.** Le badge `⚠ STAGING · TEST` qui dominait une mesure antérieure a disparu : il venait du harnais, pas de l'app ; `weltPruefen` refuse désormais de mesurer un écran qui en porterait un. `sticky-transparent` est à 0 dans ce profil : aucun voile de modale à nommer.

## Noms de la démonstration

Chaîne de porte passée avant le commit : `masquer.mjs`, puis `porte.mjs` sur le JSON, puis `porte.mjs --texte` sur ce RÉSUMÉ et sur le RAPPORT — **code 0** partout : « 0 nom de personne, 0 contact, 0 texte de paie en clair (128 noms surveillés, relus dans les sources) ». 532 textes mesurés portaient un nom ou un contact : tous masqués, sélecteur et mesure conservés. Aucune mesure de paie dans ce profil.

La recherche se fait **en sous-chaîne** dans le JSON, sans frontière de mot : la sonde relève du `textContent` collé, donc un nom apparaît soudé à ce qui l'entoure (`Person<Prénom Nom>2Pflicht offen: 2`). Un contrôle par `\b…\b` passerait à côté. Revers connu, signalé au chef : le masquage mord alors dans des mots allemands ordinaires (`Mitarbeiter` → `Mit[masqué]`, `Unterweisungen` → `[masqué]en`) et dans le nom du produit ; la lisibilité du JSON en souffre, la sûreté non.

## Écrans, onglets et modales mesurés

### Écrans du menu latéral (26)

`abweichungen`, `abwesenheiten`, `antr`, `assistent`, `bestaetigungen`, `bilanz`, `datencenter`, `dokumentation`, `dokumente`, `fzkosten`, `fzversicherung`, `konto`, `kosten`, `lage`, `medizinisch`, `monat`, `plan`, `postfach`, `psakleidung`, `quartal`, `schulungen`, `showroom`, `stamm`, `todos`, `unterkunft`, `urlaubverw`

### Onglets internes (36)

Noms stables de la sonde (compteur retiré du libellé ; le code de qualification des écrans `dokumente` est conservé). Les 9 onglets d'`assistent` et de `plan` ne sont apparus qu'avec la sonde @`5ddac4a119` : leurs barres sont à deux niveaux, et au pointeur fin les autres groupes sont `display:none`.

`abwesenheiten›👥 Übersicht`, `abwesenheiten›🕐 Zeiterfassung`, `assistent›Aufträge`, `assistent›Favoriten`, `assistent›Heute`, `assistent›Unterhaltung`, `assistent›Verlauf`, `datencenter›Dokumente`, `datencenter›Dossiers`, `datencenter›Zu klären`, `dokumente›100 SI`, `dokumente›150 SA`, `dokumente›175 SA W`, `dokumente›200 HELFER`, `dokumente›225 ARB W`, `dokumente›250 BAE`, `dokumente›275 MO LF`, `dokumente›300 SAS`, `dokumente›325 BÜP`, `dokumente›350 HBÜP`, `dokumente›375 HIB`, `dokumente›400 ATWS BED`, `dokumente›425 WS HFE`, `lage›Diese Woche`, `lage›Dieser Monat`, `lage›Heute`, `lage›Ohne Datum`, `lage›Später`, `plan›Einstellungen`, `plan›Vergleich`, `plan›Vorschlag`, `plan›Zu tun`, `postfach›Deckung`, `postfach›Eingang`, `postfach›Nach Zeitraum`, `postfach›Zu tun`

### Modales et tiroirs (9)

Trouvés par le pilote de ce poste : il clique les ouvreurs candidats de chaque écran et guette le calque commun des 5 pilotes (`.mx-sheet.on`, `.modal-bg`, `[role="dialog"]` / `[aria-modal="true"]` non masqués, voiles maison), peint et plus haut que 80 px. **58 ouvertures, 9 modales distinctes** — les deux premières sont partout (tiroir « Auf diesem Schirm » sur les 26 écrans, recherche globale sur 25).

| case | ce que c'est | ouvreur |
|---|---|---|
| `lage⧉band-schirm` | le tiroir « Auf diesem Schirm » du bandeau d'assistance — présent sur les 26 écrans | `josan-knopf` |
| `lage⧉suche-app` | la recherche dans toute l'app — présente sur 25 écrans | `schale-suche-oeffnen` |
| `datencenter⧉datei-vorschau` | l'aperçu d'un document (👁) | `datencenter.fiche.oeffnen` |
| `datencenter⧉dokument-pruefen` | « Dokument prüfen » (🔍) | bouton « 🔍 Prüfen » |
| `datencenter⧉dokument-bearbeiten` | « Dokument bearbeiten » (✎) | bouton « ✎ Bearbeiten » |
| `dokumente⧉dokument-anfordern` | « Dokument beim Mitarbeiter anfordern » | `verwaltung.dokument-anfordern` |
| `dokumente⧉dokumenttyp-in-gebrauch` | le refus « Dokumenttyp noch in Gebrauch » | `verwaltung.verwaltung.dokument-typ-loeschen` |
| `konto⧉passwort-aendern` | « Passwort ändern » | bouton « 🔑 Passwort ändern » |
| `postfach⧉datei-herunterladen` | le téléchargement d'une pièce jointe | bouton « 📎 öffnen » |

