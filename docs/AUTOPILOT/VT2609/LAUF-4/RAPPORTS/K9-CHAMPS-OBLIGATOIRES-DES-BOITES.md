# LAUF 4 · K9 — LES CHAMPS OBLIGATOIRES DES BOÎTES DE CONFIRMATION

**Relevé du 15.10.2026, en lecture seule de `src/`.** Tête : `l4c-k9`, socle `b450252e0`
(train 88). **Ce n'est pas une liste de travail que je donne à un autre lot : c'est la mesure
qui manque pour que ce travail soit faisable sans rouvrir l'app champ par champ.**

**POURQUOI ELLE EXISTE.** Quand une boîte de confirmation porte un champ obligatoire, l'app
refuse en **éteignant son OK** (`src/components/Bestaetigen.jsx:151`, `disabled={!frei}` avec
`textOk = !eingabe || !eingabe.pflicht || !!freitext.trim()` à la ligne 46) et met la raison
dans son `title` (`:152-156`). **La porte n'est jamais appelée**, aucun toast ne paraît.
Jusqu'au 15.10 mon juge en concluait `angenommen` → **FAIL classe B contre une interface qui
venait de refuser** ; il rend désormais `frage-pflichtfeld-offen` → **BLOCKED classe I**.

**ET UN BLOCKED RESTE UN GESTE NON JOUÉ.** Depuis la cible « 0 FAIL partout », retirer le FAIL
ne suffit pas : pour que le geste se **joue**, son gabarit doit **remplir** le champ que la
boîte exige. Mon instrument nomme maintenant ce champ sur la ligne de preuve
(`verbot.frage.feld = { label, mehrzeilig, platzhalter }`), lu sur la page au moment du jeu.
**Cette liste est le même renseignement, disponible AVANT le rejeu**, pour ne pas attendre
une journée de jeu pour savoir quoi écrire.

**CE QU'ELLE N'EST PAS.** Elle ne dit pas quelle **porte** du Drehbuch passe par quelle boîte
— ce rapprochement-là est une **attribution par nom de méthode** (celle qui donne l'ordre de
grandeur de 87 gestes), et je ne la confirme pas : **savoir quels gestes atteignent une boîte
dont l'OK reste éteint ne se mesure qu'au JEU.** Elle dit, pour chaque champ obligatoire de
l'app : **où il est, comment il s'appelle, et s'il est multiligne.**

**LA COMMANDE QUI LA REFAIT** (aucun artefact de chaîne n'est lu — seulement `src/`) :

```
grep -rn "pflicht: *true" src/ --include=*.jsx | grep -v __tests__ | wc -l     # 143
# le relevé complet avec libellés : scripts/v10/lauf4/ecran/README.md, § « champs obligatoires »
```

**143 champs sur 26 modules**, libellé lu pour **137**, **non trouvé pour 6** (le libellé n'est
pas sur la ligne du `pflicht` ni sur celle d'avant : ces six sont marqués, pas devinés).


### src/legacy/App.jsx — 24 champ(s)
- `src/legacy/App.jsx:2951` · « SharePoint-Link zur Excel-Datei einfügen »
- `src/legacy/App.jsx:3918` · « Grund (Pflicht) » · plusieurs lignes
- `src/legacy/App.jsx:6432` · « Grund (Pflicht) »
- `src/legacy/App.jsx:6469` · « Grund (Pflicht) »
- `src/legacy/App.jsx:9270` · « Grund (Pflicht) » · plusieurs lignes
- `src/legacy/App.jsx:9379` · « Grund (Pflicht) »
- `src/legacy/App.jsx:11461` · « Motiv »
- `src/legacy/App.jsx:11589` · « Antwort » · plusieurs lignes
- `src/legacy/App.jsx:12706` · « Grund (Pflicht) »
- `src/legacy/App.jsx:12813` · « Grund (Pflicht) » · plusieurs lignes
- `src/legacy/App.jsx:13259` · « Grund der Ablehnung (geht an den Antragsteller) » · plusieurs lignes
- `src/legacy/App.jsx:13529` · « Grund (Pflicht) »
- `src/legacy/App.jsx:14377` · « Grund (Pflicht) » · plusieurs lignes
- `src/legacy/App.jsx:14464` · « Grund der Ablehnung (geht an den Uploader) » · plusieurs lignes
- `src/legacy/App.jsx:14927` · « Grund »
- `src/legacy/App.jsx:15464` · « Grund der Löschung (wird protokolliert) »
- `src/legacy/App.jsx:19791` · « Grund der Ablehnung (Pflicht) — die Einsatzleitung muss Ersatz finden » · plusieurs lignes
- `src/legacy/App.jsx:20034` · « Was ist das Problem? (Heizung, Schlüssel, Platz, Sauberkeit …) » · plusieurs lignes
- `src/legacy/App.jsx:20117` · **libellé non lu sur la ligne** · plusieurs lignes
- `src/legacy/App.jsx:20220` · « Warum kannst du doch nicht mitfahren? (Pflicht) » · plusieurs lignes
- `src/legacy/App.jsx:20233` · « Warum kannst du nicht mitfahren? (Pflicht — die Planung organisiert neu) » · plusieurs lignes
- `src/legacy/App.jsx:20280` · « Was ist kaputt / was ist passiert? (Pflicht — der Fuhrpark schätzt danach die Reparaturkosten) » · plusieurs lignes
- `src/legacy/App.jsx:20483` · « Grund (Pflicht) » · plusieurs lignes
- `src/legacy/App.jsx:21003` · « Warum kannst du nicht? (geht an die Einsatzleitung) » · plusieurs lignes

### src/modules/material — 12 champ(s)
- `src/modules/material/components/MaterialVerbrauchsart.jsx:79` · « Grund »
- `src/modules/material/components/MaterialVerfolgung.jsx:429` · « Grund (Pflicht — z. B. Baustelle storniert, nicht abgeholt) »
- `src/modules/material/components/MaterialVerfolgung.jsx:475` · « Grund der Löschung (wird mit Ihrem Namen protokolliert) »
- `src/modules/material/components/MaterialVerfolgung.jsx:491` · « Grund für das Zurücksetzen (Pflicht) »
- `src/modules/material/components/MaterialVerfolgung.jsx:607` · « Grund »
- `src/modules/material/components/MaterialVerfolgung.jsx:638` · « Menge »
- `src/modules/material/components/MaterialVerfolgung.jsx:642` · **libellé non lu sur la ligne**
- `src/modules/material/components/MaterialVerfolgung.jsx:680` · « Grund der Korrektur (Pflicht) »
- `src/modules/material/components/MaterialVerfolgung.jsx:691` · « Grund (Pflicht) »
- `src/modules/material/components/MaterialVerfolgung.jsx:1373` · « Grund (Pflicht) »
- `src/modules/material/components/MaterialVerfolgung.jsx:1409` · « Grund (Pflicht) »
- `src/modules/material/components/MaterialVerfolgung.jsx:1469` · « Grund »

### src/modules/statistik — 12 champ(s)
- `src/modules/statistik/components/KostenInventar.jsx:125` · « Grund (Pflicht) »
- `src/modules/statistik/components/StatistikBereich.jsx:467` · « Grund (Pflicht) »
- `src/modules/statistik/components/StatistikBereich.jsx:503` · « Grund (Pflicht) »
- `src/modules/statistik/components/StatistikBereich.jsx:750` · « Grund »
- `src/modules/statistik/components/StatistikBereich.jsx:774` · « Grund (Pflicht) »
- `src/modules/statistik/components/StatistikBereich.jsx:1304` · « Grund »
- `src/modules/statistik/components/StatistikBereich.jsx:1340` · « Grund »
- `src/modules/statistik/components/StatistikBereich.jsx:1353` · « Grund »
- `src/modules/statistik/components/WirtschaftCockpit.jsx:279` · « Grund (Pflicht) »
- `src/modules/statistik/components/WirtschaftCockpit.jsx:559` · **libellé non lu sur la ligne**
- `src/modules/statistik/components/WirtschaftCockpit.jsx:599` · « Grund »
- `src/modules/statistik/components/WirtschaftCockpit.jsx:616` · « Grund »

### src/modules/unterkunft — 12 champ(s)
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:526` · « Grund »
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:569` · « Grund »
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx:654` · « Grund (Pflicht) »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:60` · « Grund (Pflicht) »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:99` · « Betrag € »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:118` · « Klärungsgrund »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:149` · « Gezahlt € (Ist) »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:158` · « Grund »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:172` · « Grund »
- `src/modules/unterkunft/components/UnterkunftVertraege.jsx:183` · « Grund »
- `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:88` · « Grund (Pflicht) »
- `src/modules/unterkunft/components/UnterkunftZuordnungen.jsx:104` · « Grund » · plusieurs lignes

### src/modules/verwaltung — 10 champ(s)
- `src/modules/verwaltung/components/RueckwegKnopf.jsx:54` · **libellé non lu sur la ligne** · plusieurs lignes
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:598` · **libellé non lu sur la ligne**
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:665` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1062` · « Grund »
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1091` · « Motiv (Pflicht) » · plusieurs lignes
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1409` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2081` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2468` · « Grund »
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2540` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/verwaltung/components/VerwaltungBereich.jsx:2569` · « Grund (Pflicht) » · plusieurs lignes

### src/modules/dateien — 9 champ(s)
- `src/modules/dateien/components/BaustellenPostfach.jsx:805` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/dateien/components/BaustellenPostfach.jsx:842` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/dateien/components/BaustellenPostfach.jsx:882` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/dateien/components/BaustellenPostfach.jsx:912` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/dateien/components/BaustellenPostfach.jsx:944` · « Grund »
- `src/modules/dateien/components/BaustellenPostfach.jsx:1003` · « Grund »
- `src/modules/dateien/components/DokumentAnsicht.jsx:686` · « Was stimmt nicht? (Pflicht) » · plusieurs lignes
- `src/modules/dateien/components/DokumentAnsicht.jsx:794` · « Grund der Ablehnung (Pflicht) » · plusieurs lignes
- `src/modules/dateien/components/DokumentAnsicht.jsx:811` · « Grund (Pflicht) » · plusieurs lignes

### src/modules/fahrgemeinschaft — 8 champ(s)
- `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:92` · « Grund (Pflicht) »
- `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx:425` · « Grund (Pflicht) »
- `src/modules/fahrgemeinschaft/components/FgProbleme.jsx:29` · « Lösung »
- `src/modules/fahrgemeinschaft/components/FgProbleme.jsx:40` · « Grund »
- `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:168` · « Grund »
- `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:196` · « Grund »
- `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:495` · « Fahrer »
- `src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:558` · « Problem »

### src/modules/fuhrpark — 7 champ(s)
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:406` · « Grund (Pflicht) »
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:790` · « Grund (Pflicht) »
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1039` · « Grund (Pflicht) »
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1116` · « Grund »
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1574` · « Grund (Pflicht) »
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1872` · « Grund (Pflicht) »
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx:1931` · « Grund (Pflicht) »

### src/modules/koordination — 7 champ(s)
- `src/modules/koordination/components/GfCockpit.jsx:792` · « Grund der Löschung (Pflicht) »
- `src/modules/koordination/components/GfCockpit.jsx:817` · « Grund » · plusieurs lignes
- `src/modules/koordination/components/TeamleiterBereich.jsx:248` · « Grund » · plusieurs lignes
- `src/modules/koordination/components/TeamleiterBereich.jsx:590` · « Was ist nachzubessern? » · plusieurs lignes
- `src/modules/koordination/components/TeamleiterBereich.jsx:614` · « Warum ist sie blockiert? » · plusieurs lignes
- `src/modules/koordination/components/TeamleiterBereich.jsx:1123` · « Was ist nachzubessern? » · plusieurs lignes
- `src/modules/koordination/components/TeamleiterBereich.jsx:1213` · « Grund der Löschung (Pflicht) »

### src/modules/lohn — 5 champ(s)
- `src/modules/lohn/components/BueroKalender.jsx:188` · « Grund (Pflicht) »
- `src/modules/lohn/components/BueroTab.jsx:415` · « Grund (Pflicht) »
- `src/modules/lohn/components/BueroTab.jsx:676` · « Grund (Pflicht) »
- `src/modules/lohn/components/KlaerungTab.jsx:489` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/lohn/components/LohnBereich.jsx:691` · « Grund (Pflicht) » · plusieurs lignes

### src/modules/zeitbefund — 5 champ(s)
- `src/modules/zeitbefund/components/Zeiterfassung.jsx:358` · **libellé non lu sur la ligne**
- `src/modules/zeitbefund/components/Zeiterfassung.jsx:363` · « Begründung » · plusieurs lignes
- `src/modules/zeitbefund/components/Zeiterfassung.jsx:413` · « Grund » · plusieurs lignes
- `src/modules/zeitbefund/components/Zeiterfassung.jsx:523` · « Name; Urlaub|Krank; 2026-09-21; 2026-09-25 »
- `src/modules/zeitbefund/components/Zeiterfassung.jsx:556` · « Grund » · plusieurs lignes

### src/modules/diagnose — 4 champ(s)
- `src/modules/diagnose/components/DiagnoseView.jsx:741` · « Grund für die globale Zurücksetzung (Pflicht) » · plusieurs lignes
- `src/modules/diagnose/components/DiagnoseView.jsx:769` · « Grund (Pflicht) »
- `src/modules/diagnose/components/DiagnoseView.jsx:850` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/diagnose/components/DiagnoseView.jsx:976` · « Grund (Pflicht) »

### src/modules/durchfuehrung — 4 champ(s)
- `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:267` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:195` · « Warum wird das nachträglich geändert? » · plusieurs lignes
- `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:264` · « Warum wird das nachträglich geändert? » · plusieurs lignes
- `src/modules/durchfuehrung/components/PraesenzKontrolle.jsx:474` · « Warum fehlt die Person? » · plusieurs lignes

### src/modules/anschlaege — 3 champ(s)
- `src/modules/anschlaege/components/MaAnschlaege.jsx:43` · « Grund (Pflicht) »
- `src/modules/anschlaege/components/SchwarzesBrett.jsx:86` · « Grund (Pflicht) »
- `src/modules/anschlaege/components/SchwarzesBrett.jsx:163` · « Grund (Pflicht) »

### src/modules/ln — 3 champ(s)
- `src/modules/ln/components/LnManagementView.jsx:204` · « Grund (Pflicht) »
- `src/modules/ln/components/LnManagementView.jsx:392` · « Notiz an den Sakra (was genau korrigieren?) » · plusieurs lignes
- `src/modules/ln/components/SakraLnBereich.jsx:129` · « Grund »

### src/modules/notation — 3 champ(s)
- `src/modules/notation/components/StellungnahmeBereich.jsx:288` · « Grund (Pflicht) »
- `src/modules/notation/components/StellungnahmeBereich.jsx:360` · « Grund (Pflicht) »
- `src/modules/notation/components/StellungnahmeBereich.jsx:523` · « Grund (Pflicht) »

### src/modules/projekte — 3 champ(s)
- `src/modules/projekte/components/KontrolleVorbereiten.jsx:239` · « Grund (Pflicht) »
- `src/modules/projekte/components/MachbarkeitPanel.jsx:400` · « Grund (Pflicht) »
- `src/modules/projekte/components/ProjekteBereich.jsx:335` · « Grund (Pflicht) »

### src/modules/antraege — 2 champ(s)
- `src/modules/antraege/components/MaSonstigeAntraege.jsx:301` · « Grund »
- `src/modules/antraege/components/MaSonstigeAntraege.jsx:335` · « Grund »

### src/modules/datencenter — 2 champ(s)
- `src/modules/datencenter/components/DatencenterSituationen.jsx:62` · « Grund (Pflicht) » · plusieurs lignes
- `src/modules/datencenter/components/DatencenterView.jsx:303` · « Grund (Pflicht) » · plusieurs lignes

### src/modules/notifications — 2 champ(s)
- `src/modules/notifications/components/NotificationBell.jsx:182` · « Antwort » · plusieurs lignes
- `src/modules/notifications/components/NotificationBell.jsx:217` · « Grund »

### src/modules/abwesenheit — 1 champ(s)
- `src/modules/abwesenheit/components/AbwesenheitenView.jsx:163` · « Warum wird die Entscheidung zurückgenommen? » · plusieurs lignes

### src/modules/bestaetigung — 1 champ(s)
- `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:373` · « Grund (Pflicht) » · plusieurs lignes

### src/modules/chat — 1 champ(s)
- `src/modules/chat/components/MaChatSchichten.jsx:360` · « Grund (Pflicht) »

### src/modules/erfahrung — 1 champ(s)
- `src/modules/erfahrung/components/ErfahrungAbschnitt.jsx:405` · « Grund » · plusieurs lignes

### src/modules/kraftstoff — 1 champ(s)
- `src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:59` · « Grund (Pflicht) » · plusieurs lignes

### src/modules/todo — 1 champ(s)
- `src/modules/todo/components/TodoEcke.jsx:441` · « Grund der Löschung (Pflicht) »
