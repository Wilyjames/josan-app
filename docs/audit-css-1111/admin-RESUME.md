# Audit CSS 1111 — profil Admin (Administrator) — RÉSUMÉ

Base d'audit : `14d830855b + PATCH-App.jsx (arbre)` (prod 33 @8ccb1e3112 + corrections livrées, fusion locale) · généré 2026-11-12T09:10:52.901Z.

## Couverture

| | |
|---|---|
| Cases totales | **4 200** (210 écrans/onglets/modales × 10 largeurs × 2 thèmes) |
| Cases passées | **4 200 / 4 200** |
| Cases en erreur | **0** |
| Cases manquantes | **0** |
| Cases avec défaut | **2 733** |
| Cases sans défaut | **1 467** |
| Largeurs | 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 (tactile simulé ≤ 1180 px, souris au-delà) |
| Thèmes | dunkel, hell |

## Défauts par critère

| Critère | Occurrences |
|---|---|
| cible<44 souris (> 1180) | 14 704 |
|   ↳ souris 24 à 43 px (seuil tactile) | 11 676 |
| cible<44 tactile (≤ 1180) | 3 875 |
|   ↳ tactile 24 à 43 px (seuil tactile) | 3 473 |
| var-non-definie | 3 360 |
|   ↳ souris < 24 px (vrai aussi à la souris) | 3 028 |
| contraste | 1 956 |
| texte-deborde | 1 598 |
|   ↳ tactile < 24 px (vrai aussi à la souris) | 402 |
| chevauchement | 66 |
| sombre-casse | 64 |
| sticky-transparent | 8 |

La mesure du critère « cible<44 » reste à 44 px aux deux pointeurs (Wortlaut 185) ; seul
le comptage ci-dessus sépare le tactile (≤ 1180 px) de la souris.

**Comment lire « var-non-definie ».** La sonde ne relève les `var(--x)` qu'à la PREMIÈRE largeur de
chaque passe : le compte vaut donc *variables distinctes × passes*, et non une propagation à toutes
les cases. Une même variable morte compte autant de fois qu'il y a de passes où elle a été vue ; le
nombre de variables RÉELLEMENT en cause est celui du tableau des quinze défauts les plus répandus,
une ligne par variable.

## Les 15 défauts les plus répandus

| # | Critère | Sélecteur | Pire mesure | Cases | Écrans | Porteur probable | Note |
|---|---|---|---|---|---|---|---|
| 1 | cible<44 souris (> 1180) | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | « Qualitätsmanagement » 144x18 (souris) | 1254 | 209 | src/modules/navigation/NavFaden.jsx, src/styles.js | vérifié à l'œil : défaut réel, souris seulement. Au pouce la feuille relève la cible : mesuré 60x44 à 768, 820 et 1180 px (pointer:coarse), et le balayage ne sort aucun cas tactile. À la souris les 804 cas font 18 px de haut — sous le plancher souris de 24x24 (WCAG 2.5.8) autant que sous 44. Correctif : du rembourrage vertical, pas un min-height de 44. |
| 2 | cible<44 souris (> 1180) | `button[data-anker="nav.favorit"].nav-faden-stern` | « ☆ » 28x57 (souris) | 1254 | 209 | src/modules/navigation/NavFaden.jsx | vérifié à l'œil : partiellement faux positif — 268 cas réels, 536 faux positifs. 44 est le plancher du POUCE : au tactile l'étoile est mesurée 44x44 à 768, 820 et 1180 px, et le balayage n'en sort aucun cas. Restent les cas souris : 28x57 et 28x36 (536 cas, 1440 et 1920 px) passent le plancher souris de 24x24 et tombent ; 28x18 à 1280 px (268 cas) reste un défaut. |
| 3 | var-non-definie | `--slate` | sans repli : .fuss-fremd ‹inline› | 840 | 210 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 4 | var-non-definie | `--t-basis` | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | 840 | 210 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 5 | var-non-definie | `--line-soft` | sans repli : .vb-kopf:hover ‹inline› | 840 | 210 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 6 | var-non-definie | `--st-err` | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | 840 | 210 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 7 | cible<44 souris (> 1180) | `button[data-anker="nav.link-kopieren"].nav-faden-link` | « 🔗Link kopieren » 144x36 (souris) | 630 | 209 | src/modules/navigation/NavFaden.jsx | vérifié à l'œil : partiellement faux positif — 268 cas réels, 164 faux positifs. Au pouce le bouton est mesuré 97x44 à 768, 820 et 1180 px, sans aucun cas tactile. À la souris, 132x36 et 144x36 (164 cas, 1440 et 1920 px) passent le plancher souris de 24x24 et tombent ; 97x18 à 1280 px (268 cas) reste un défaut. |
| 8 | texte-deborde | `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` | « ‹ » +6px (boite) | 600 | 50 | src/legacy/App.jsx | **faux positif** — la coupe de 6 px porte sur la BOÎTE du glyphe — getClientRects du nœud de texte, approche et chasse comprises — et non sur son encre. Photo bilanz/1440/hell agrandie 4x : « ‹ » et « › » sont entiers, rien n'est rogné. Les 468 cas tombent. |
| 9 | cible<44 souris (> 1180) | `div.fsearch.msuche > div.fsearch-bar > input` | « Abwesenheiten durchsuchen » 1485x34 (souris) | 444 | 75 | src/legacy/App.jsx, src/modules/datencenter/datencenterZiele.css | **faux positif** — aucun cas tactile (au pouce la cible atteint 44). Les 338 cas sont souris, et le champ y fait 34 px de haut pour 865 à 1485 px de large — au-dessus du plancher souris de 24x24. C'est le seuil du pouce appliqué à une souris. Le rembourrage de 8 px de .fsearch-bar n'est pas cliquable (une div, pas un label) : la remarque vaut d'être notée, elle ne fait pas le défaut. |
| 10 | contraste | `tr > td.r > span` | « ✓ » 2.71:1 (seuil 4.5) rgb(42, 107, 69) sur rgb(21,27,36) | 357 | 7 | — | vérifié à l'œil : défaut réel, confirmé en source. BaustellenPostfach.jsx:1330-1331 pose la couleur en STYLE EN LIGNE depuis C.green / C.red / C.amber, qui sont les teintes de la palette CLAIRE : le thème sombre en hérite tel quel. 2,34:1 au pire pour un seuil de 4,5, et le symbole « ✓ » / « — » porte SEUL l'information de la colonne (LN, RE) — il n'y a pas de libellé à côté. |
| 11 | cible<44 souris (> 1180) | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | « Leistungsnachweise » 132x18 (souris) | 318 | 53 | src/modules/navigation/NavFaden.jsx, src/styles.js | — |
| 12 | cible<44 souris (> 1180) | `button[data-anker="kompass-aufgabe-oeffnen"].btn-prim` | « Öffnen » 74x36 (souris) | 230 | 11 | src/components/Kompass.jsx, src/lib/tutorial/kapitel/chefin.js | — |
| 13 | cible<44 souris (> 1180) | `button[data-anker="zentrale.planung.quartal"].zentrale-glied` | « Wochen-ÜbersichtMehrere Wochen auf einen » 132x34 (souris) | 168 | 28 | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | — |
| 14 | cible<44 souris (> 1180) | `button[data-anker="zentrale.planung.notation"].zentrale-glied` | « Notation & StellungnahmeNotationen und S » 172x34 (souris) | 168 | 28 | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | — |
| 15 | cible<44 souris (> 1180) | `button[data-anker="zentrale.planung.cockpit"].zentrale-glied` | « CockpitDer Tag auf einen Blick: Einsätze » 65x34 (souris) | 168 | 28 | src/modules/dispoteam/komm/kommRahmen.css, src/modules/gemeinsam/ZentraleBand.jsx | — |

### var(--x) déjà corrigées ailleurs

Ces variables sont corrigées par `m3/css-styles-1111` @e2e8eaedbb, branche NON FONDUE, donc absente
de la base d'audit : elles ressortent ici, elles ne sont pas à rouvrir.

| Variable | Cases | Écrans |
|---|---|---|
| `--slate` | 840 | 210 |
| `--t-basis` | 840 | 210 |
| `--line-soft` | 840 | 210 |
| `--st-err` | 840 | 210 |

Les autres `var(--x)` sans définition restent ouvertes.

## Écrans, onglets et modales mesurés (210)

| Écran / onglet / modale | Genre | ok | avec défaut | erreur | manquante |
|---|---|---|---|---|---|
| `abweichungen` | écran | 0 | 20 | 0 | 0 |
| `abweichungen⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `abwesenheiten` | écran | 12 | 8 | 0 | 0 |
| `abwesenheiten›👥 Übersicht` | onglet | 12 | 8 | 0 | 0 |
| `abwesenheiten›🕐 Zeiterfassung` | onglet | 10 | 10 | 0 | 0 |
| `abwesenheiten⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `antr` | écran | 12 | 8 | 0 | 0 |
| `antr⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `assistent` | écran | 0 | 20 | 0 | 0 |
| `assistent›Aufträge` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Favoriten` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Heute` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Unterhaltung` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Verlauf` | onglet | 0 | 20 | 0 | 0 |
| `assistent⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `auditmappe` | écran | 0 | 20 | 0 | 0 |
| `auditmappe⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `berichte` | écran | 12 | 8 | 0 | 0 |
| `berichte⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `bestaetigungen` | écran | 12 | 8 | 0 | 0 |
| `bestaetigungen⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `bilanz` | écran | 6 | 14 | 0 | 0 |
| `bilanz⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `cockpit` | écran | 12 | 8 | 0 | 0 |
| `cockpit⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `datencenter` | écran | 10 | 10 | 0 | 0 |
| `datencenter›Dokumente` | onglet | 10 | 10 | 0 | 0 |
| `datencenter›Dossiers` | onglet | 6 | 14 | 0 | 0 |
| `datencenter›Zu klären` | onglet | 10 | 10 | 0 | 0 |
| `datencenter⧉Dokument-Ansicht` | modale | 10 | 10 | 0 | 0 |
| `datencenter⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `defizit` | écran | 12 | 8 | 0 | 0 |
| `defizit⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `diagnose` | écran | 5 | 15 | 0 | 0 |
| `diagnose⧉Seitenhilfe` | modale | 5 | 15 | 0 | 0 |
| `dokumentation` | écran | 6 | 14 | 0 | 0 |
| `dokumentation⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `dokumente` | écran | 12 | 8 | 0 | 0 |
| `dokumente›100 SI` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›150 SA` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›175 SA W` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›200 HELFER` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›225 ARB W` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›250 BAE` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›275 MO LF` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›300 SAS` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›325 BÜP` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›350 HBÜP` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›375 HIB` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›400 ATWS BED` | onglet | 12 | 8 | 0 | 0 |
| `dokumente›425 WS HFE` | onglet | 12 | 8 | 0 | 0 |
| `dokumente⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `durchfuehrung` | écran | 12 | 8 | 0 | 0 |
| `durchfuehrung›✅ Durchführungs-Board` | onglet | 12 | 8 | 0 | 0 |
| `durchfuehrung›🕐 Zeiterfassung` | onglet | 12 | 8 | 0 | 0 |
| `durchfuehrung⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `entscheidungen` | écran | 0 | 20 | 0 | 0 |
| `entscheidungen⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `fahrgemeinschaft` | écran | 10 | 10 | 0 | 0 |
| `fahrgemeinschaft⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `finanzen` | écran | 8 | 12 | 0 | 0 |
| `finanzen⧉Seitenhilfe` | modale | 8 | 12 | 0 | 0 |
| `fuel` | écran | 0 | 20 | 0 | 0 |
| `fuel›↩ Rückzahlungen` | onglet | 0 | 20 | 0 | 0 |
| `fuel›⇄ Ausgabe · Rückgabe` | onglet | 0 | 20 | 0 | 0 |
| `fuel›⚙ Einstellungen` | onglet | 0 | 20 | 0 | 0 |
| `fuel›⛽ Anfragen` | onglet | 0 | 20 | 0 | 0 |
| `fuel›📈 Verbrauch` | onglet | 0 | 20 | 0 | 0 |
| `fuel›🧭 Navigation` | onglet | 0 | 20 | 0 | 0 |
| `fuel›🧾 Belege & Konten` | onglet | 0 | 20 | 0 | 0 |
| `fuel›🛠 Zuordnung` | onglet | 0 | 20 | 0 | 0 |
| `fuel›Σ Bericht` | onglet | 0 | 20 | 0 | 0 |
| `fuel⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `fzadac` | écran | 6 | 14 | 0 | 0 |
| `fzadac⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `fzereignis` | écran | 6 | 14 | 0 | 0 |
| `fzereignis⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `fzfahrten` | écran | 0 | 20 | 0 | 0 |
| `fzfahrten⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `fzfuehrerschein` | écran | 12 | 8 | 0 | 0 |
| `fzfuehrerschein⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `fzkosten` | écran | 6 | 14 | 0 | 0 |
| `fzkosten⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `fzliste` | écran | 12 | 8 | 0 | 0 |
| `fzliste⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `fzpostfach` | écran | 6 | 14 | 0 | 0 |
| `fzpostfach⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `fzprotokoll` | écran | 6 | 14 | 0 | 0 |
| `fzprotokoll⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `fzprotokoll⧉Uebergabe-Protokoll` | modale | 6 | 14 | 0 | 0 |
| `fzversicherung` | écran | 6 | 14 | 0 | 0 |
| `fzversicherung⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `fzwartung` | écran | 12 | 8 | 0 | 0 |
| `fzwartung⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `fzzuord` | écran | 6 | 14 | 0 | 0 |
| `fzzuord›Bedarf` | onglet | 6 | 14 | 0 | 0 |
| `fzzuord›Wochenrückblick` | onglet | 6 | 14 | 0 | 0 |
| `fzzuord⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `gfcockpit` | écran | 9 | 11 | 0 | 0 |
| `gfcockpit⧉Seitenhilfe` | modale | 9 | 11 | 0 | 0 |
| `konto` | écran | 12 | 8 | 0 | 0 |
| `konto⧉Passwort-aendern` | modale | 0 | 20 | 0 | 0 |
| `konto⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `koord` | écran | 12 | 8 | 0 | 0 |
| `koord⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `kosten` | écran | 10 | 10 | 0 | 0 |
| `kosten⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `lage` | écran | 12 | 8 | 0 | 0 |
| `lage›Diese Woche` | onglet | 12 | 8 | 0 | 0 |
| `lage›Dieser Monat` | onglet | 12 | 8 | 0 | 0 |
| `lage›Heute` | onglet | 12 | 8 | 0 | 0 |
| `lage›KW 46` | onglet | 12 | 8 | 0 | 0 |
| `lage›Ohne Datum` | onglet | 12 | 8 | 0 | 0 |
| `lage›Später` | onglet | 12 | 8 | 0 | 0 |
| `lage⧉Recherche-globale` | modale | 0 | 20 | 0 | 0 |
| `lage⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `ln` | écran | 5 | 15 | 0 | 0 |
| `ln›⇄ Ausgabe · Rückgabe +2 in and` | onglet | 0 | 20 | 0 | 0 |
| `ln›LN-Dossier` | onglet | 10 | 10 | 0 | 0 |
| `ln›LNW-Vorbereitung` | onglet | 10 | 10 | 0 | 0 |
| `ln›Nach Tag` | onglet | 5 | 15 | 0 | 0 |
| `ln›Ohne LN (Zeitraum)` | onglet | 5 | 15 | 0 | 0 |
| `ln›Postfach` | onglet | 3 | 17 | 0 | 0 |
| `ln›Präsenz` | onglet | 0 | 20 | 0 | 0 |
| `ln›Rechnungen` | onglet | 4 | 16 | 0 | 0 |
| `ln›Sakra-Qualität` | onglet | 5 | 15 | 0 | 0 |
| `ln⧉Seitenhilfe` | modale | 5 | 15 | 0 | 0 |
| `loehne` | écran | 10 | 10 | 0 | 0 |
| `loehne⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `lohn` | écran | 10 | 10 | 0 | 0 |
| `lohn⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `lohnauto` | écran | 0 | 20 | 0 | 0 |
| `lohnauto›Nach Person` | onglet | 0 | 20 | 0 | 0 |
| `lohnauto›Nach Ursache` | onglet | 0 | 20 | 0 | 0 |
| `lohnauto⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `lohnmonat` | écran | 0 | 20 | 0 | 0 |
| `lohnmonat⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `material` | écran | 6 | 14 | 0 | 0 |
| `material›⚖️ Lager-Abgleich` | onglet | 10 | 10 | 0 | 0 |
| `material›📄 Mietmaterial` | onglet | 10 | 10 | 0 | 0 |
| `material›📉 Lage & Analyse` | onglet | 10 | 10 | 0 | 0 |
| `material›Bestand & Radar` | onglet | 0 | 20 | 0 | 0 |
| `material›Material-Lage mit Verbrauch` | onglet | 10 | 10 | 0 | 0 |
| `material›Verlauf` | onglet | 0 | 20 | 0 | 0 |
| `material›Woche (bearbeiten)` | onglet | 6 | 14 | 0 | 0 |
| `material⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `matverfolgung` | écran | 4 | 16 | 0 | 0 |
| `matverfolgung⧉Material-Aktion` | modale | 5 | 15 | 0 | 0 |
| `matverfolgung⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `medizinisch` | écran | 10 | 10 | 0 | 0 |
| `medizinisch⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `monat` | écran | 0 | 20 | 0 | 0 |
| `monat⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `notation` | écran | 12 | 8 | 0 | 0 |
| `notation⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `plan` | écran | 6 | 14 | 0 | 0 |
| `plan›Einstellungen` | onglet | 6 | 14 | 0 | 0 |
| `plan›Vergleich` | onglet | 6 | 14 | 0 | 0 |
| `plan›Vorschlag` | onglet | 6 | 14 | 0 | 0 |
| `plan›Zu tun` | onglet | 6 | 14 | 0 | 0 |
| `plan⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `plan⧉Sollbesetzung` | modale | 3 | 17 | 0 | 0 |
| `plan⧉Tag-duplizieren` | modale | 3 | 17 | 0 | 0 |
| `plan⧉Zwilling-uebertragen` | modale | 3 | 17 | 0 | 0 |
| `postfach` | écran | 3 | 17 | 0 | 0 |
| `postfach›Deckung` | onglet | 3 | 17 | 0 | 0 |
| `postfach›Eingang` | onglet | 3 | 17 | 0 | 0 |
| `postfach›Nach Zeitraum` | onglet | 3 | 17 | 0 | 0 |
| `postfach›Zu tun` | onglet | 3 | 17 | 0 | 0 |
| `postfach⧉Datei-Vorschau` | modale | 3 | 17 | 0 | 0 |
| `postfach⧉Seitenhilfe` | modale | 3 | 17 | 0 | 0 |
| `projekte` | écran | 4 | 16 | 0 | 0 |
| `projekte⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `psakleidung` | écran | 12 | 8 | 0 | 0 |
| `psakleidung⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `qmcockpit` | écran | 0 | 20 | 0 | 0 |
| `qmcockpit⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `quartal` | écran | 12 | 8 | 0 | 0 |
| `quartal⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `rentab` | écran | 4 | 16 | 0 | 0 |
| `rentab⧉Seitenhilfe` | modale | 4 | 16 | 0 | 0 |
| `schulungen` | écran | 12 | 8 | 0 | 0 |
| `schulungen⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `showroom` | écran | 6 | 14 | 0 | 0 |
| `speicher` | écran | 12 | 8 | 0 | 0 |
| `speicher⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `stamm` | écran | 0 | 20 | 0 | 0 |
| `stamm⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `statkosten` | écran | 12 | 8 | 0 | 0 |
| `statkosten⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `statzuord` | écran | 6 | 14 | 0 | 0 |
| `statzuord⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `todos` | écran | 10 | 10 | 0 | 0 |
| `todos⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `todosall` | écran | 10 | 10 | 0 | 0 |
| `todosall⧉Seitenhilfe` | modale | 10 | 10 | 0 | 0 |
| `ueberwachung` | écran | 6 | 14 | 0 | 0 |
| `ueberwachung⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `unbest` | écran | 12 | 8 | 0 | 0 |
| `unbest⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `unterkunft` | écran | 6 | 14 | 0 | 0 |
| `unterkunft⧉Seitenhilfe` | modale | 6 | 14 | 0 | 0 |
| `urlaubverw` | écran | 12 | 8 | 0 | 0 |
| `urlaubverw⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |
| `verlauf` | écran | 8 | 12 | 0 | 0 |
| `verlauf⧉Seitenhilfe` | modale | 8 | 12 | 0 | 0 |
| `wa` | écran | 0 | 20 | 0 | 0 |
| `wa⧉Seitenhilfe` | modale | 0 | 20 | 0 | 0 |
| `ziele` | écran | 12 | 8 | 0 | 0 |
| `ziele⧉Seitenhilfe` | modale | 12 | 8 | 0 | 0 |

> Les textes relevés sur les écrans de paie (lohn, lohnauto, lohnmonat, loehne) et tout nom de
> personne sont remplacés par « [masqué] » dans `admin.json` : sélecteurs et mesures restent intacts.


## Voiles relevés dans le code et NON mesurés

Compte des voiles du profil Admin. MESURÉS : 75 — la carte d'aide de page sur 66 écrans, plus les 9 voiles atteints par chemin nommé à la main (plan ×3, fzprotokoll, matverfolgung, datencenter, postfach, konto, recherche globale), chacun à 10 largeurs × 2 thèmes. Le relevé par le CODE (RAPPORT § 5) en annonçait 12 ; la mesure en a confirmé 9, en a écarté 3 pour les raisons ci-dessous, et a trouvé un voile de plus que le code n'avait pas vu (la carte d'aide). Aucune de ces trois lignes n'est un échec de méthode : chacune est une mesure.

| Écran | Voile | Source | Chemin qu'il faudrait |
|---|---|---|---|
| plan | Schicht-Detail | `src/legacy/App.jsx:12237` | NON MESURABLE SANS ÉCRIRE UNE DONNÉE. Le conteneur `[data-anker="wochenplan.schichten"]` est VIDE : la semaine de démonstration (KW 46) ne porte aucune vacation, il n'y a rien à cliquer. Les quatre candidats ont été essayés sur un écran remis à neuf (wochenplan.karte, .besetzung, .zeile, et les enfants de .schichten) : clic réussi, aucun voile. L'atteindre demanderait de CRÉER une vacation. La consigne de ce poste est de mesurer et de ne rien corriger : je ne crée pas de donnée pour ouvrir une modale. |
| fzliste | Fahrzeug-Bereich (détail / création) | `src/modules/fuhrpark/components/FuhrparkBereich.jsx` | N'EST PAS UN VOILE. Après la tuile « Fahrzeugliste », le clic réussit sur la ligne `fp.fahrzeug` COMME sur `fp.fahrzeug-bearbeiten`, et aucun voile ne s'ouvre : c'est un panneau en ligne (`kf-item blau rf-fuhrpark-form`). Il était classé modale dans le relevé par le code ; il n'en est pas une. |
| showroom | Team-Gruppen | `src/modules/chat/components/TeamGruppen.jsx` | N'APPARTIENT PAS AU PROFIL ADMIN. Le menu de l'écran (`team.kopf.menue`) donne Gruppeninfo, Name & Gruppenbild ändern, Suchen, Umfrage erstellen, Stummschalten, Favoriten — pas de « Gruppen ». `TeamGruppen` est rendu par `TeamMaB1` quand `ansicht === "gruppen"`, c'est-à-dire l'app Mitarbeiter : ce voile est à mesurer dans le profil MA, pas ici. |
| (tous) | Bestätigen (confirmation) | `src/components/Bestaetigen.jsx` | EXCLU PAR CONSTRUCTION, sur décision du chef. Cette confirmation ne paraît qu'après une action destructrice ; les garde-fous du pilote écartent exprès ces ouvreurs. L'atteindre demanderait de déclencher ce qu'elle sert à retenir. |

**4 voiles non mesurés, et chacun pour une raison mesurée** — non pour un
chemin qui aurait manqué. Deux d'entre eux ne s'atteignent qu'en AGISSANT sur les données
(créer une vacation, déclencher une suppression) : un audit qui mesure et ne corrige rien
ne les ouvre pas. Un troisième n'est pas une modale, un quatrième appartient à un autre profil.