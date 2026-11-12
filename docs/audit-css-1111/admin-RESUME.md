# Audit CSS 1111 — profil Admin (Administrator) — RÉSUMÉ

Base d'audit : `14d830855b + PATCH-App.jsx (arbre)` (prod 33 @8ccb1e3112 + corrections livrées, fusion locale) · généré 2026-11-12T07:39:31.479Z.

## Couverture

| | |
|---|---|
| Cases totales | **2 700** (135 écrans/onglets/modales × 10 largeurs × 2 thèmes) |
| Cases passées | **2 700 / 2 700** |
| Cases en erreur | **0** |
| Cases manquantes | **0** |
| Cases avec défaut | **1 768** |
| Cases sans défaut | **932** |
| Largeurs | 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 (tactile simulé ≤ 1180 px, souris au-delà) |
| Thèmes | dunkel, hell |

## Défauts par critère

| Critère | Occurrences |
|---|---|
| cible<44 souris (> 1180) | 9 414 |
| cible<44 tactile (≤ 1180) | 2 515 |
| var-non-definie | 2 160 |
| contraste | 1 388 |
| texte-deborde | 1 218 |
| chevauchement | 60 |
| sombre-casse | 17 |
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
| 1 | cible<44 souris (> 1180) | `button[data-anker="nav.faden-gruppe"].nav-faden-teil` | « Qualitätsmanagement » 144x18 (souris) | 804 | 134 | src/modules/navigation/NavFaden.jsx, src/styles.js | vérifié à l'œil : défaut réel, souris seulement. Au pouce la feuille relève la cible : mesuré 60x44 à 768, 820 et 1180 px (pointer:coarse), et le balayage ne sort aucun cas tactile. À la souris les 804 cas font 18 px de haut — sous le plancher souris de 24x24 (WCAG 2.5.8) autant que sous 44. Correctif : du rembourrage vertical, pas un min-height de 44. |
| 2 | cible<44 souris (> 1180) | `button[data-anker="nav.favorit"].nav-faden-stern` | « ☆ » 28x57 (souris) | 804 | 134 | src/modules/navigation/NavFaden.jsx | vérifié à l'œil : partiellement faux positif — 268 cas réels, 536 faux positifs. 44 est le plancher du POUCE : au tactile l'étoile est mesurée 44x44 à 768, 820 et 1180 px, et le balayage n'en sort aucun cas. Restent les cas souris : 28x57 et 28x36 (536 cas, 1440 et 1920 px) passent le plancher souris de 24x24 et tombent ; 28x18 à 1280 px (268 cas) reste un défaut. |
| 3 | var-non-definie | `--slate` | sans repli : .fuss-fremd ‹inline› | 540 | 135 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 4 | var-non-definie | `--t-basis` | sans repli : .ze-abr-vor b, .ze-abr-end b ‹inline› | 540 | 135 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 5 | var-non-definie | `--line-soft` | sans repli : .vb-kopf:hover ‹inline› | 540 | 135 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 6 | var-non-definie | `--st-err` | sans repli : .macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"]) .cak-ic.ton-kraftstoff ‹inline› | 540 | 135 | — | corrigé par m3/css-styles-1111 (non fondu) |
| 7 | texte-deborde | `div[data-anker="einsatzleiter-plan-semaine-naviguer"].wp > button` | « ‹ » +6px (boite) | 468 | 39 | src/legacy/App.jsx | **faux positif** — la coupe de 6 px porte sur la BOÎTE du glyphe — getClientRects du nœud de texte, approche et chasse comprises — et non sur son encre. Photo bilanz/1440/hell agrandie 4x : « ‹ » et « › » sont entiers, rien n'est rogné. Les 468 cas tombent. |
| 8 | cible<44 souris (> 1180) | `button[data-anker="nav.link-kopieren"].nav-faden-link` | « 🔗Link kopieren » 144x36 (souris) | 432 | 134 | src/modules/navigation/NavFaden.jsx | vérifié à l'œil : partiellement faux positif — 268 cas réels, 164 faux positifs. Au pouce le bouton est mesuré 97x44 à 768, 820 et 1180 px, sans aucun cas tactile. À la souris, 132x36 et 144x36 (164 cas, 1440 et 1920 px) passent le plancher souris de 24x24 et tombent ; 97x18 à 1280 px (268 cas) reste un défaut. |
| 9 | cible<44 souris (> 1180) | `div.fsearch.msuche > div.fsearch-bar > input` | « Abwesenheiten durchsuchen » 1485x34 (souris) | 338 | 57 | src/legacy/App.jsx, src/modules/datencenter/datencenterZiele.css | **faux positif** — aucun cas tactile (au pouce la cible atteint 44). Les 338 cas sont souris, et le champ y fait 34 px de haut pour 865 à 1485 px de large — au-dessus du plancher souris de 24x24. C'est le seuil du pouce appliqué à une souris. Le rembourrage de 8 px de .fsearch-bar n'est pas cliquable (une div, pas un label) : la remarque vaut d'être notée, elle ne fait pas le défaut. |
| 10 | contraste | `tr > td.r > span` | « ✓ » 2.71:1 (seuil 4.5) rgb(42, 107, 69) sur rgb(21,27,36) | 255 | 5 | — | vérifié à l'œil : défaut réel, confirmé en source. BaustellenPostfach.jsx:1330-1331 pose la couleur en STYLE EN LIGNE depuis C.green / C.red / C.amber, qui sont les teintes de la palette CLAIRE : le thème sombre en hérite tel quel. 2,34:1 au pire pour un seuil de 4,5, et le symbole « ✓ » / « — » porte SEUL l'information de la colonne (LN, RE) — il n'y a pas de libellé à côté. |
| 11 | cible<44 souris (> 1180) | `button[data-anker="nav.faden-schirm"].nav-faden-teil` | « Leistungsnachweise » 132x18 (souris) | 246 | 41 | src/modules/navigation/NavFaden.jsx, src/styles.js | — |
| 12 | cible<44 souris (> 1180) | `button[data-anker="kompass-aufgabe-oeffnen"].btn-prim` | « Öffnen » 74x36 (souris) | 170 | 8 | src/components/Kompass.jsx, src/lib/tutorial/kapitel/chefin.js | — |
| 13 | cible<44 tactile (≤ 1180) | `div.plan-toolbar.no-print > div.seg2.wrap > button` | « Nach Tag » 43x44 (tactile) | 152 | 10 | src/App.css, src/AuthGate.jsx | — |
| 14 | texte-deborde | `div.plan-toolbar.no-print > div.seg2.wrap > button` | « Ohne LN (Zeitraum)5 » +56px (boite) | 148 | 10 | src/App.css, src/AuthGate.jsx | — |
| 15 | cible<44 souris (> 1180) | `button[data-anker="verwaltung.dokument-anfordern"].linkbtn.no-print` | « 📨 Dokument anfordern » 137x15 (souris) | 140 | 14 | src/modules/verwaltung/components/VerwaltungBereich.jsx | — |

### var(--x) déjà corrigées ailleurs

Ces variables sont corrigées par `m3/css-styles-1111` @e2e8eaedbb, branche NON FONDUE, donc absente
de la base d'audit : elles ressortent ici, elles ne sont pas à rouvrir.

| Variable | Cases | Écrans |
|---|---|---|
| `--slate` | 540 | 135 |
| `--t-basis` | 540 | 135 |
| `--line-soft` | 540 | 135 |
| `--st-err` | 540 | 135 |

Les autres `var(--x)` sans définition restent ouvertes.

## Écrans, onglets et modales mesurés (135)

| Écran / onglet / modale | Genre | ok | avec défaut | erreur | manquante |
|---|---|---|---|---|---|
| `abweichungen` | écran | 0 | 20 | 0 | 0 |
| `abwesenheiten` | écran | 12 | 8 | 0 | 0 |
| `abwesenheiten›👥 Übersicht` | onglet | 12 | 8 | 0 | 0 |
| `abwesenheiten›🕐 Zeiterfassung` | onglet | 10 | 10 | 0 | 0 |
| `antr` | écran | 12 | 8 | 0 | 0 |
| `assistent` | écran | 0 | 20 | 0 | 0 |
| `assistent›Aufträge` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Favoriten` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Heute` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Unterhaltung` | onglet | 0 | 20 | 0 | 0 |
| `assistent›Verlauf` | onglet | 0 | 20 | 0 | 0 |
| `auditmappe` | écran | 0 | 20 | 0 | 0 |
| `berichte` | écran | 12 | 8 | 0 | 0 |
| `bestaetigungen` | écran | 12 | 8 | 0 | 0 |
| `bilanz` | écran | 6 | 14 | 0 | 0 |
| `cockpit` | écran | 12 | 8 | 0 | 0 |
| `datencenter` | écran | 10 | 10 | 0 | 0 |
| `datencenter›Dokumente` | onglet | 10 | 10 | 0 | 0 |
| `datencenter›Dossiers` | onglet | 6 | 14 | 0 | 0 |
| `datencenter›Zu klären` | onglet | 10 | 10 | 0 | 0 |
| `defizit` | écran | 12 | 8 | 0 | 0 |
| `diagnose` | écran | 5 | 15 | 0 | 0 |
| `dokumentation` | écran | 6 | 14 | 0 | 0 |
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
| `durchfuehrung` | écran | 12 | 8 | 0 | 0 |
| `durchfuehrung›✅ Durchführungs-Board` | onglet | 12 | 8 | 0 | 0 |
| `durchfuehrung›🕐 Zeiterfassung` | onglet | 12 | 8 | 0 | 0 |
| `entscheidungen` | écran | 0 | 20 | 0 | 0 |
| `fahrgemeinschaft` | écran | 10 | 10 | 0 | 0 |
| `finanzen` | écran | 8 | 12 | 0 | 0 |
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
| `fzadac` | écran | 6 | 14 | 0 | 0 |
| `fzereignis` | écran | 6 | 14 | 0 | 0 |
| `fzfahrten` | écran | 0 | 20 | 0 | 0 |
| `fzfuehrerschein` | écran | 12 | 8 | 0 | 0 |
| `fzkosten` | écran | 6 | 14 | 0 | 0 |
| `fzliste` | écran | 12 | 8 | 0 | 0 |
| `fzpostfach` | écran | 6 | 14 | 0 | 0 |
| `fzprotokoll` | écran | 6 | 14 | 0 | 0 |
| `fzversicherung` | écran | 6 | 14 | 0 | 0 |
| `fzwartung` | écran | 12 | 8 | 0 | 0 |
| `fzzuord` | écran | 6 | 14 | 0 | 0 |
| `fzzuord›Bedarf` | onglet | 6 | 14 | 0 | 0 |
| `fzzuord›Wochenrückblick` | onglet | 6 | 14 | 0 | 0 |
| `gfcockpit` | écran | 9 | 11 | 0 | 0 |
| `konto` | écran | 12 | 8 | 0 | 0 |
| `koord` | écran | 12 | 8 | 0 | 0 |
| `kosten` | écran | 10 | 10 | 0 | 0 |
| `lage` | écran | 12 | 8 | 0 | 0 |
| `lage›Diese Woche` | onglet | 12 | 8 | 0 | 0 |
| `lage›Dieser Monat` | onglet | 12 | 8 | 0 | 0 |
| `lage›Heute` | onglet | 12 | 8 | 0 | 0 |
| `lage›KW 46` | onglet | 12 | 8 | 0 | 0 |
| `lage›Ohne Datum` | onglet | 12 | 8 | 0 | 0 |
| `lage›Später` | onglet | 12 | 8 | 0 | 0 |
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
| `loehne` | écran | 10 | 10 | 0 | 0 |
| `lohn` | écran | 10 | 10 | 0 | 0 |
| `lohnauto` | écran | 0 | 20 | 0 | 0 |
| `lohnauto›Nach Person` | onglet | 0 | 20 | 0 | 0 |
| `lohnauto›Nach Ursache` | onglet | 0 | 20 | 0 | 0 |
| `lohnmonat` | écran | 0 | 20 | 0 | 0 |
| `material` | écran | 6 | 14 | 0 | 0 |
| `material›⚖️ Lager-Abgleich` | onglet | 10 | 10 | 0 | 0 |
| `material›📄 Mietmaterial` | onglet | 10 | 10 | 0 | 0 |
| `material›📉 Lage & Analyse` | onglet | 10 | 10 | 0 | 0 |
| `material›Bestand & Radar` | onglet | 0 | 20 | 0 | 0 |
| `material›Material-Lage mit Verbrauch` | onglet | 10 | 10 | 0 | 0 |
| `material›Verlauf` | onglet | 0 | 20 | 0 | 0 |
| `material›Woche (bearbeiten)` | onglet | 6 | 14 | 0 | 0 |
| `matverfolgung` | écran | 4 | 16 | 0 | 0 |
| `medizinisch` | écran | 10 | 10 | 0 | 0 |
| `monat` | écran | 0 | 20 | 0 | 0 |
| `notation` | écran | 12 | 8 | 0 | 0 |
| `plan` | écran | 6 | 14 | 0 | 0 |
| `plan›Einstellungen` | onglet | 6 | 14 | 0 | 0 |
| `plan›Vergleich` | onglet | 6 | 14 | 0 | 0 |
| `plan›Vorschlag` | onglet | 6 | 14 | 0 | 0 |
| `plan›Zu tun` | onglet | 6 | 14 | 0 | 0 |
| `postfach` | écran | 3 | 17 | 0 | 0 |
| `postfach›Deckung` | onglet | 3 | 17 | 0 | 0 |
| `postfach›Eingang` | onglet | 3 | 17 | 0 | 0 |
| `postfach›Nach Zeitraum` | onglet | 3 | 17 | 0 | 0 |
| `postfach›Zu tun` | onglet | 3 | 17 | 0 | 0 |
| `projekte` | écran | 4 | 16 | 0 | 0 |
| `psakleidung` | écran | 12 | 8 | 0 | 0 |
| `qmcockpit` | écran | 0 | 20 | 0 | 0 |
| `quartal` | écran | 12 | 8 | 0 | 0 |
| `rentab` | écran | 4 | 16 | 0 | 0 |
| `schulungen` | écran | 12 | 8 | 0 | 0 |
| `showroom` | écran | 6 | 14 | 0 | 0 |
| `speicher` | écran | 12 | 8 | 0 | 0 |
| `stamm` | écran | 0 | 20 | 0 | 0 |
| `statkosten` | écran | 12 | 8 | 0 | 0 |
| `statzuord` | écran | 6 | 14 | 0 | 0 |
| `todos` | écran | 10 | 10 | 0 | 0 |
| `todosall` | écran | 10 | 10 | 0 | 0 |
| `ueberwachung` | écran | 6 | 14 | 0 | 0 |
| `unbest` | écran | 12 | 8 | 0 | 0 |
| `unterkunft` | écran | 6 | 14 | 0 | 0 |
| `urlaubverw` | écran | 12 | 8 | 0 | 0 |
| `verlauf` | écran | 8 | 12 | 0 | 0 |
| `wa` | écran | 0 | 20 | 0 | 0 |
| `ziele` | écran | 12 | 8 | 0 | 0 |

> Les textes relevés sur les écrans de paie (lohn, lohnauto, lohnmonat, loehne) et tout nom de
> personne sont remplacés par « [masqué] » dans `admin.json` : sélecteurs et mesures restent intacts.


## Voiles relevés dans le code et NON mesurés

Les 12 voiles relevés dans le CODE (RAPPORT § 5) et NON mesurés. Les 12 écrans ont tous été visités par la découverte ; 7 des 8 écrans concernés y ont rendu un ouvreur (la carte d'aide de page). Les voiles ci-dessous ne s'ouvrent donc pas par un bouton de premier niveau portant un libellé, un aria-label ou un title — la seule chose que la découverte clique. Elle s'arrête en outre aux 30 premiers ouvreurs d'un écran.

| Écran | Voile | Source | Chemin qu'il faudrait |
|---|---|---|---|
| plan | Schicht-Detail | `src/legacy/App.jsx:12237` | ouvrir d'abord une CASE de la grille de la semaine (une vacation). Ce n'est pas un bouton libellé : la case porte son texte en enfants, pas en libellé d'ouvreur. |
| plan | Tag duplizieren | `src/legacy/App.jsx:12096` | passer par l'en-tête d'un JOUR de la grille, puis son action de duplication. |
| plan | Sollbesetzung | `src/legacy/App.jsx:11960` | en-tête de jour, puis l'action d'effectif cible. |
| plan | Änderungen übertragen | `src/legacy/App.jsx:12028` | n'apparaît qu'APRÈS une modification du plan : il faut d'abord changer quelque chose, ce que la découverte ne fait pas. |
| fzliste | Fahrzeug-Bereich (détail / création) | `src/modules/fuhrpark/components/FuhrparkBereich.jsx` | cliquer une LIGNE de véhicule de la liste. |
| fzprotokoll | Übergabe-Protokoll | `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` | cliquer une ligne de protocole, ou l'action de remise portée par la ligne. |
| material | Material-Aktion | `src/modules/material/components/MaterialAktionSheet.jsx` | cliquer une ligne de matériel, puis son action. |
| datencenter | Dokument-Ansicht + Prüf-Dialog | `src/modules/datencenter/components/{DatencenterView,DokumentPruefDialog}.jsx` | ouvrir une vignette ou une ligne de document ; le dialogue de contrôle vient ensuite, depuis la vue du document. |
| postfach | Datei-Vorschau du Baustellen-Postfach | `src/modules/dateien/components/BaustellenPostfach.jsx` | cliquer une ligne de FICHIER du postfach. Les boutons libellés de l'écran (Akte, Checkliste, Kontrolle vorbereiten, Postfach herunterladen) naviguent ou téléchargent, ils n'ouvrent pas de voile. |
| showroom | Team-Gruppen | `src/modules/chat/components/TeamGruppen.jsx` | SEUL écran des 67 où la découverte n'a trouvé AUCUN ouvreur, pas même la carte d'aide. L'entrée de groupe ne porte aucun libellé lisible par la découverte. |
| konto | Passwort ändern | `src/legacy/App.jsx:3607` | À VÉRIFIER : l'écran a été visité et a rendu un ouvreur. Donc, soit « Passwort ändern » n'était pas dans les 30 premiers ouvreurs collectés, soit il ouvre un panneau EN PLACE que la règle de calque (peint ET haut de plus de 80 px) refuse de compter comme voile. Les deux se tranchent en relançant la découverte sur ce seul écran, sans la limite de 30. |
| (tous) | Recherche globale · Bestätigen | `src/components/{GlobalSearch,Bestaetigen}.jsx` | la recherche globale s'ouvre par la loupe du BANDEAU, qui n'est ni dans main ni dans .inhalt : la découverte ne la voit pas. Bestätigen est une confirmation qui ne paraît qu'après une action destructrice — les garde-fous l'écartent EXPRÈS. Ces deux-là demandent un chemin nommé à la main, pas une découverte. |

**12 voiles non mesurés.** Le seul voile atteint — la carte d'aide de page —
n'était PAS dans le relevé par le code : la découverte en a trouvé un de plus, et aucun de ceux
qui étaient attendus.