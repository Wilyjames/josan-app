# Arbeitsfluss — Lohn & Gehalt · Controlling · Projekte

Lecture du code pour la fenêtre « refonte front » (W4, W7, W8, W9 du 05.11.2026). Groupe « lohn-controlling-projekte » : trois Ressorts, trois profils propriétaires (`eigner`) : Lohn, Statistiker, Projektmanager.

Règle tenue partout : rien n'est retiré, renommé ni fusionné (n°60, `docs/ANFORDERUNGEN-WORTLAUT.md:984-985`, cité par `rapports/lesen-wortlaut-doktrin.md:494-502`) ; aucun écran caché ; seuls l'ORDRE et la PLACE changent. Pas de règle métier neuve, pas d'écriture de données : les guidages proposés sont des liens profonds, des compteurs lus à des sources existantes, des ordres d'affichage.

Les primitives (ModulKopf, ModulBereiche, ZentraleBand, patrons A/B/B') sont inventoriées dans `rapports/lesen-modul-schirme.md` [30]-[33] et son opportunité [3] (« généraliser le patron A aux modules du patron B sans toucher le menu ») ; je m'y appuie sans refaire. « AUJOURD'HUI » = ce que le code rend le 05.11.2026 ; les mots d'interface sont ceux du code ; « nicht gemessen » quand aucune source ne porte le chiffre.

## Socle commun

Chaque profil entre par la Lage (« Heute im Einsatz », « Jetzt erledigen », « Deine Aufgaben », Kompass, « Mehr » : `src/modules/smart/components/Lage.jsx:96-362`) ; l'écran de métier reste dans `DROLE_START` : statistiker → `rentab`, projektmanager → `projekte`, lohn → `lohnauto` (`src/lib/roles.js:617-626, 650-680`). La ZentraleBand montre « Ressort · n Module », titre, `satz`, une carte par module visible (`label` + `unter`), sans chiffre ni geste (`gemeinsam/ZentraleBand.jsx:24-52`) ; un Ressort `einzeln` porte ModulKopf (`kennzahl` en anneau, `aktionen`) et ModulBereiche (`zahlen` = badges) (`ModulKopf.jsx:9-15`, `ModulBereiche.jsx:16-20`, `zentralen.js:150-154, 255-259`). Pastilles du menu = `zaehlerFuerMenue` (somme des `anzahl` par `ziel`, « — » si source muette, `entscheidungen.js:1349-1368`). Kompass : `KOMPASS_SCHWERPUNKT.lohn = ["lohn_ist_abweichung"]`, **aucune ligne pour statistiker ni projektmanager** (`kompass.js:148-186`). Cloche : Bestätigen/Ablehnen inline, « Öffnen », « Zur Kenntnis genommen », « Erinnerung », Antworten ; aucun type propre à ce groupe (`notifications/logic.js:268-302, 374-420`). Lien profond vers un onglet : `tabZielFuer(view, {tab, monat})`, lu par le LohnBereich (`kurzwege.js:16-22` ; `LohnBereich.jsx:2643`).

---

# Ressort 1 — Lohn & Gehalt (`lohn`)

## §1 Qui travaille ici et quand

| Profil | Voit | Atterrit | Rythme | Source |
|---|---|---|---|---|
| **lohn** (eigner) | STATS_BASE + `lohnauto`, `lohnmonat`, `lohn`, `loehne`, `unbest`, `durchfuehrung`, `fuel`, `antr`, `abwesenheiten`, `msgs`, `todos`, `konto`, `showroom`, `urlaubverw` | Lage → `lohnauto` | jour (Ist-Abweichungen, Büro), semaine (Klärung, Abzüge), mois (Prüfen → Freigeben → Schließen → DATEV) | `roles.js:354, 626` |
| master, chefin | les quatre écrans | — | mois (lecture, Freigabe, réouverture) | `roles.js:222-223` |
| einsatzleiter, qm | `lohnauto` en « nur Suivi » : l'onglet **Büro** seul | — | ponctuel | `roles.js:274-279, 540` ; `lohn/rechte.js:91` ; `LohnBereich.jsx:2641-2643, 2770-2778` |
| profils sans droit aux montants | bandeau LohnBetragHinweis « Beträge je Person nur für Lohn, Geschäftsführung und Administrator … » | — | — | `App.jsx:5870-5891` |

Attente à l'ouverture : combien de points bloquent le mois, qui est libéré, le mois est-il fermé. Le code le dit sur trois cartes éloignées : Prüfassistent (haut de `lohnauto`), « Alle prüfbaren freigeben (n) » (sous la table), « MONATSABSCHLUSS » (tout en bas). Le menu LOHN garde l'ordre d'avant le commit 12f0ef4 : « Lohn (automatisch) · Lohnabrechnungen · Lohn-Monat · Stundenlöhne » (`App.jsx:3474-3476`) ; la bande suit `zentralen.js:88-95` (Lohn-Monat avant Lohnabrechnungen). Deux ordres pour quatre mots (question §7).

## §2 Les tâches dans l'ordre du travail

Ordre tiré du Tutorial (`src/lib/tutorial/kapitel/lohn.js:19-98` : « Die Stunden des Monats prüfen » → « Eine Abweichung klären und abrechnen » → « Den Monat abschließen »), de la clôture (`abschluss/logic.js:70-120` : « bereit » exige zéro `offeneKlaerungen`, zéro `lohnBlocker`, Nachweise complets) et de la file.

| n° | Quand | Tâche | Écran › Bereich › geste | Donnée | AUJOURD'HUI | Clics depuis la Lage |
|---|---|---|---|---|---|---|
| 1 | jour | Abrechnen les Ist-Abweichungen bestätigées | Lohn-Monat › **Zeiterfassung** › « Abrechnen » → « Speichern » | `lohnIstAbweichung` | 4e et dernier segment (`App.jsx:16671-16678`, anker `lm-volet-zeit`), monté `:16924` | Kompass « Öffnen » → `lohnmonat` sans onglet (pas d'ancre : `entscheidungen.js:876-887`) → +1 = **2** ; menu = **3** |
| 2 | jour | Büro-Stunden erfassen / prüfen | Lohn (automatisch) › **Büro** › « Erfassen », « prüfen », « Monat schließen » (Büro) | buero | 4e onglet (`LohnBereich.jsx:2773`) ; « BÜRO-STUNDEN · {Monat} » `BueroTab.jsx:510`, Erfassen `:661`, prüfen `:724`, schließen `:921` | **2** |
| 3 | semaine | Trancher Kraftstoff-Abzüge et Vorschüsse (15.) | Lohn (automatisch) › **Abzüge** › « Bestätigen » / « Zurücknehmen » | `kraftstoffOffen`, vorschuesse | 5e onglet ; « VORSCHÜSSE — ÜBERSICHT & ABZUG AM 15. » `LohnabzuegeTab.jsx:461` puis « KRAFTSTOFF-ABZÜGE » `:623` (anker = `ENTSCHEIDUNG_ANKER.kraftstoff_offen`, `entscheidungen.js:880`) | **2** (la règle vise `fuel` : `entscheidungen.js:282-288`) |
| 4 | semaine | Répondre aux Klärungsfälle | Lohn (automatisch) › **Klärung** | `offeneFaelleImMonat` | 6e onglet ; « LOHN-KLÄRUNG — FÄLLE, DIE DER LOHN NICHT ALLEIN ENTSCHEIDET » `KlaerungTab.jsx:190` | **2** |
| 5 | fin de mois | Lire le Prüfassistent, corriger | Lohn (automatisch) › **Lohn-Monat** › « PRÜFASSISTENT · {Monat} » › « Nach Ursache / Nach Person » › lignes → `zielOeffnen` | `abschlussPruefung` | première carte de l'onglet (`LohnBereich.jsx:1044` ; `PruefassistentPanel.jsx:120-201`) ; d-lohnauto : « 2 schwere Punkte offen », 5 Kennzahlen | **1** |
| 6 | fin de mois | Libérer le Lohn | même onglet › « LOHN-MONAT — AUTOMATISCH » › « 💶 Alle prüfbaren freigeben (n) » ; ou Lohn-Monat › Alle Mitarbeiter › « abgerechnet » / « LO setzen ✓ » | `lohnRepository.freigaben()` | table `:1050`, bouton `:1204` (`SammelFreigabeKnopf.jsx:54-55`) ; `App.jsx:16856-16859` | 1 + scroll |
| 7 | fin de mois | AZK du mois, Abwesenheiten | même onglet › AzkMonatsentscheid, AbwesenheitHinweise | azk*, antraege | `LohnBereich.jsx:1305` | 1 + scroll |
| 8 | fin de mois | Fermer le mois | même onglet › « MONATSABSCHLUSS — {Monat} » › « 🔒 Monat schließen » / « Trotzdem schließen » | abschlussRepository | dernière carte (`:1307` ; `MonatsAbschluss.jsx:255-334`), états `:258-266` | 1 + scroll long (px nicht gemessen ; sur d-lohnauto le Prüfassistent remplit le premier écran) |
| 9 | après | Exporter | même onglet › « DATEV-Export », « Gesamt-Export » ; Lohn-Monat › « CSV exportieren · DATEV-Export · Drucken » | res | `:1117-1120` ; `App.jsx:16685-16688` | 1 + scroll |
| 10 | après | Déposer la Lohnabrechnung | **Lohnabrechnungen** › « LOHNABRECHNUNG HOCHLADEN » › « Hochladen » ; « ABGELEGTE ABRECHNUNGEN (n) » | fichiers | `App.jsx:13894, 13922, 13925` | **2** |
| 11 | rare / lecture | Taux, conditions ; un Mitarbeiter sur l'année | **Stundenlöhne** ; Lohn (automatisch) › **Konditionen**, **AZK-Einstellungen**, **Mitarbeiter-Verlauf**, **Nachweis** | loehne, lohnKonfig, einsaetze | `App.jsx:14072-14276` ; `LohnBereich.jsx:1778, 1869, 2222-2565` ; `AzkEinstellungen.jsx:92-165` ; `NachweisTab.jsx:257` | 2 |

## §3 L'en-tête du Ressort (la scène)

**Tuiles** : **Lohn (automatisch) · Lohn-Monat · Lohnabrechnungen · Stundenlöhne** = l'ordre de `zentralen.js:88-95` et l'ordre du mois : le travail commence et finit dans `lohnauto` (Prüfen → Freigeben → Schließen), passe par `lohnmonat` au jour le jour (Zeiterfassung), finit par `lohn` (dépôt), `loehne` est le réglage.

**Trois Kennzahlen** (mois courant) :

| | Libellé | Source |
|---|---|---|
| 1 | « Offene Punkte der Abschlussprüfung » | `pruefung` = `abschlussPruefung` lue dans MonatTab (`LohnBereich.jsx:1044`, `abschluss/logic.js:70`) ; hors de l'onglet : `monatNichtAbschliessbar` (`entscheidungen.js:745-752`) via `zaehlerFuerMenue(...).lohnmonat` ; sinon « nicht gemessen » |
| 2 | « Freigegeben n / N Mitarbeiter » | `freigaben` (`Q_FREIGABEN`, `LohnBereich.jsx:312, 750-751`) contre `res.rows` de « LOHN-MONAT — AUTOMATISCH » |
| 3 | « Monat offen · bereit · geschlossen » | `abschlussRepository.fuerMonat(mk)` (requête `["abschluss", mk]`, MonatTab) ; mots de `MonatsAbschluss.jsx:258-266` |

« Brutto gesamt » (692,56 € sur d-lohnauto, `PruefassistentPanel.jsx:152`) reste sur le Prüfassistent : la scène est vue par des profils sans droit aux montants.

**Satz** : « Der Lohn von der automatischen Berechnung bis zur Abrechnung. » (inchangé, `zentralen.js:89`).

**Geste or** de la page (`lohnauto`), un seul selon l'étape : « Prüfassistent öffnen (n Punkte) » tant que des points sont ouverts ; « Alle prüfbaren freigeben (n) » tant qu'il y a des lignes prüfbar ; « Monat schließen » quand bereit ; « DATEV-Export » quand geschlossen. Chacun existe (`PruefassistentPanel.jsx:132-137`, `SammelFreigabeKnopf.jsx:54`, `MonatsAbschluss.jsx:332`, `LohnBereich.jsx:1117`) : le Kopf en porte UN en or et renvoie à sa carte par ancre. Par écran : `lohnmonat` → « Zeiterfassung » ; `lohn` → « Hochladen » ; `loehne` → aucun or (réglage, souvent lecture seule, `App.jsx:14071`).

## §4 Sous l'en-tête, écran par écran

### `lohnauto` — Lohn (automatisch) (`LohnBereich.jsx:2609-2807`)

| | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va chaque chose |
|---|---|---|---|---|
| Barre `seg2` (`:2770-2778`) | Lohn-Monat · Mitarbeiter-Verlauf · Nachweis · Büro · Abzüge · Klärung · Konditionen · AZK-Einstellungen + « Mitarbeiter suchen … » | trois **Bereiche** (patron A, comme `pjBereiche.js`), chaque onglet = un Reiter au mot exact : **Monat** = Lohn-Monat · Klärung · Abzüge ; **Stunden** = Büro · Nachweis · Mitarbeiter-Verlauf ; **Regeln** = Konditionen · AZK-Einstellungen. Badges : offene Punkte, `offeneFaelleImMonat`, Kraftstoff offen + Vorschüsse, « offen nach Abschluss » (`BueroTab.jsx:883`) | les trois Reiter de Monat sont ce que la clôture compte (`abschluss/logic.js:70-120`) ; aujourd'hui Klärung est 6e, Abzüge 5e, derrière deux onglets de lecture | les 8 onglets gardent mot et `seg` ; la recherche reste dans la barre ; `nurSuivi` ne voit que Büro (un Bereich, un Reiter) |
| Onglet Lohn-Monat (MonatTab `:331`) | Prüfassistent `:1044` → « LOHN-MONAT — AUTOMATISCH » `:1050` (mois `:1093`, exports `:1117-1120`, table, Ausgleich `:1201`, Sammelfreigabe `:1204`) → AbwesenheitHinweise + AzkMonatsentscheid `:1305` → MONATSABSCHLUSS `:1307` | même ordre vertical (il EST Prüfen → Freigeben → Schließen) ; un **rail d'étape** dans le Kopf « 1 Prüfen (n) · 2 Freigeben (n/N) · 3 Schließen (Stand) », chaque pas = ancre vers sa carte ; les exports descendent sous MONATSABSCHLUSS | sur d-lohnauto la clôture est hors du premier écran | seuls les boutons d'export (`:1117-1120`) changent de place |
| Onglet Abzüge | VORSCHÜSSE `:461` puis KRAFTSTOFF-ABZÜGE `:623` | Kraftstoff d'abord quand `az.liste.length > 0`, sinon ordre actuel | la règle `kraftstoff_offen` ancre ici (`entscheidungen.js:880`) | rien retiré |
| Onglets Klärung, Büro, Nachweis, Verlauf, Konditionen (`:2222-2565`), AZK | une ou plusieurs sections | inchangés ; badges dans les Reiter | — | — |
| Bannière LohnBetragHinweis (`App.jsx:5891`) | au-dessus de la barre | reste, sous la scène | imposée aux profils sans montants | — |

### `lohnmonat` — Lohn-Monat (`App.jsx:16213-17007`)

| | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va chaque chose |
|---|---|---|---|---|
| Segments (`:16671-16678`) | Alle Mitarbeiter · Mitarbeiter-Verlauf · Zuschläge & Feiertage · Zeiterfassung | **Zeiterfassung · Alle Mitarbeiter · Mitarbeiter-Verlauf · Zuschläge & Feiertage** ; défaut inchangé (« Alle Mitarbeiter ») sauf arrivée par le Kompass (`tab:"zeit"`) | le Tutorial commence trois fois par `lm-volet-zeit` (`lohn.js:21-23, 50-52, 80-82`) ; `lohn_ist_abweichung` et `monat_nicht_abschliessbar` visent cet écran (`entscheidungen.js:417, 745`) | les quatre mots restent ; case « nur Erfolgreich / Ausfall bezahlt », recherche et « CSV exportieren · DATEV-Export · Drucken » restent dans la barre de Alle Mitarbeiter (`:16685-16688`) |
| Bannières (`:5878`, `:14239`) ; sections de Alle Mitarbeiter (« LOHN-GRUNDLAGE {MONAT} — ALLE MITARBEITER » `:16693` → « LOHN-FREIGABE (LO) — OFFEN IM {MONAT} » `:16856` → hint `:16859`) | LohnBetragHinweis puis LohnZustaendig ; prüfen → freigeben | inchangés | — | — |

### `lohn` — Lohnabrechnungen (`App.jsx:13848-13942`)

AUJOURD'HUI : « LOHNABRECHNUNG HOCHLADEN » `:13894` (« Hochladen » `:13922`) puis « ABGELEGTE ABRECHNUNGEN (n) » `:13925`. PROPOSÉ : inchangé ; mois pré-sélectionné = mois courant (`:13851`) ; hypothèse : le dernier mois fermé serait plus juste.

### `loehne` — Stundenlöhne (`App.jsx:14246-14276` ; `LohnSaetze` `:13943-14217`)

AUJOURD'HUI : LohnZustaendig → hint nur-lesen `:14071` → « FUNKTIONSZUSATZ (€/H) … » `:14072` → « VERTRAGSVOLUMEN (STD./MONAT) — JE VERTRAGSART » `:14090` → « VERTRAGLICHE WOCHENSTUNDEN — JE MITARBEITER (STUNDENKONTO) » `:14099` → table par Mitarbeiter (StKl., DATEV-PNr., Funktionen) `:14100-14120` → « STUNDENLÖHNE OHNE MITARBEITER » `:14206` → « KONDITIONEN MIT GÜLTIG-AB » `:14276`. PROPOSÉ : la **table par Mitarbeiter** en premier (la seule cherchée par nom : `satzZiel` du Prüfassistent y mène, `App.jsx:4762`), le reste dans l'ordre actuel ; `SichtbarBlock` (`:14100, 14276`) suit sa section.

## §5 Le guidage

| Pas suivant | D'où | Vers où (aujourd'hui) | Proposé (front seul) |
|---|---|---|---|
| « Ist-Stunden weichen vom Plan ab » | `lohn_ist_abweichung`, besitzer lohn, tête du Kompass | `lohnmonat`, sans onglet | porter `{tab:"zeit"}` par `tabZielFuer` (`kurzwege.js:16`) : 1 clic du Kompass à la Zeiterfassung |
| « Monat lässt sich so nicht abschließen » (ab dem 25.) | `monat_nicht_abschliessbar`, source `onVorschau` posée par le MonatTab de `lohnauto` | `lohnmonat` | **incohérence mesurée** : la Prüfung vit dans `lohnauto › Lohn-Monat` (`LohnBereich.jsx:1044`) ; cible d'affichage `lohnauto` + `{tab:"monat"}` (question §7) |
| « Kraftstoff-Anfrage offen » | `kraftstoff_offen` ; ancre `lohn-abzuege-kraftstoff-decide` | `fuel` | badge du Reiter Abzüge (même source) ; `lohn_abrechnung_ungesehen` (besitzer chefin → `durchfuehrung`) ne change rien côté Lohn |

Enchaînements déjà câblés : Leistungsnachweise → `nachweisTage` (`LohnBereich.jsx:2676-2683`) → Monat schließen ; Kraftstoff → Abzüge ; Antrag/Abwesenheit → AbwesenheitHinweise (`:1305`) ; Lohn → Controlling (`lohnSeaue`, `StatistikBereich.jsx:2139`) ; Monat & Statistik « Lohnsumme : im Lohn → » → `goto("lohnauto",{tab:"monat",monat})` (`App.jsx:12618`). « Was heute zählt » de la page (sources mesurées, dans l'ordre) : offene Punkte der Abschlussprüfung ; Ist-Abweichungen offen ; Klärungsfälle offen ; Kraftstoff-Abzüge offen ; Freigaben n/N ; Monat-Stand.

## §6 Chemins mesurés

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Abrechnen une Ist-Abweichung | Kompass → Alle Mitarbeiter → Zeiterfassung = 2 ; menu = 3 | Kompass → Zeiterfassung = **1** ; menu = **2** |
| Monat schließen | Lohn & Gehalt (1) → scroll long → bouton (2) | Lohn & Gehalt (1) → or du Kopf « Monat schließen » (2), sans défiler |
| Trancher un Kraftstoff-Abzug | Lohn & Gehalt → Abzüge → (sous Vorschüsse) Bestätigen = 3 | Reiter Abzüge (badge) → Bestätigen en tête = **3**, premier écran |

Barre du pouce (4 + Mehr, `docs/DESIGN-PREMIUM.md:214-219` ; composition courante non mesurée ici), hypothèse pour lohn : **Lage · Lohn (automatisch) · Lohn-Monat · Mitteilungen · Mehr**.

## §7 Ce qui ne bouge pas, et les questions

Bornes : les quatre entrées LOHN à l'identique (n°60) ; Einsatzleitung en lecture du suivi Büro (Bloc 15, `roles.js:274-278` ; `rechte.js:91`) ; QM lit la paie « pour signaler quand l'info est manquante » (clause 309, `LohnBereich.jsx:2626-2636`) ; montants invisibles hors lohn/GF/admin ; Konditionen mit Gültig-ab « ne retire rien » (Wortlaut 219, `App.jsx:14252-14258`) ; Stundenkonto JE Mitarbeiter (27.10, `App.jsx:14099`) ; la paie voit les congés (QCM B7, `roles.js:354`) ; bancs `pruefassistent.erreichbar` (`LohnBereich.jsx:2631`), `audit.menues` (`roles.js:317`), `zentralen` (`zentralen.js:18`).

Questions (une image, une question) :
1. d-lohnauto — « Les huit onglets de Lohn (automatisch) en trois Bereiche Monat · Stunden · Regeln, tous les mots gardés : oui ? »
2. d-lohnauto — « Le geste or du Kopf change avec l'étape (Prüfen → Freigeben → Schließen → DATEV), ou un seul geste fixe ? »
3. d-lohnmonat — « Zeiterfassung en premier segment de Lohn-Monat (le Kompass y mène), atterrissage par défaut inchangé : oui ? »
4. bande Lohn — « La bande suit la Zentrale (Lohn-Monat avant Lohnabrechnungen) et le menu garde son ordre, ou aligner la bande sur le menu ? »

---

# Ressort 2 — Controlling (`statistik`)

## §1 Qui travaille ici et quand

| Profil | Voit | Atterrit | Rythme | Source |
|---|---|---|---|---|
| **statistiker** (eigner) | STATS_BASE (dont `monat`) + `rentab`, `statzuord`, `statkosten`, `defizit`, `projekte`, `finanzen`, `msgs`, `todos`, `konto`, `showroom` | Lage → `rentab` | semaine (Kosten qui remontent → Zuordnung), mois (Rentabilität, Wirtschaft, Entscheidungen) | `roles.js:280-284, 298, 624` |
| master, chefin | les six | — | mois | `roles.js:222-223` |
| teamleiter | `monat`, `finanzen`, `rentab` (tranche une Entscheidung ; ni Regeln ni Zuordnung) | — | ponctuel | `roles.js:255-269` |
| projektmanager | `rentab`, `monat` | — | mois | `roles.js:359` |
| tous | `monat` (STATS_BASE) | — | — | `roles.js:199` |

Attente à l'ouverture : quelles Baustellen sont rouges, ce qui n'est pas zugeordnet, quelles Erlöse ne sont pas gesichert. Le code le porte en tête de `rentab` : « WIRTSCHAFTS-ALARME (8) » sur d-rentab, « BAUSTELLEN-PILOTAGE — 🔴 3 · 🟠 0 · ⚪ 10 · 🟢 2 » sous le pli (y ≈ 895).

Mesuré : le Statistiker n'a **aucune règle** dans la file (`entscheidungen.js:235-860`) ni dans le Kompass ; ses alertes passent par la cloche (`statistik/alarmGlocken.js:22-57`, destinataires `["statistiker","chefin"]`, `statistik/entscheidungen.js:26`). Les deux juges l'ont noté (`richten-auge-des-inhabers-aufgabe-zuerst.md:89`, `richten-nutzer-vor-ort-aufgabe-zuerst.md:87`).

## §2 Les tâches dans l'ordre du travail

Ordre : P7 (« consolide TOUS les Kosten … Vorschlag de Zuordnung … rentabilité … propres Kosten … chantiers déficitaires », `roles.js:280-284`) ; Wortlaut 25.07 (27) « inventaire … ENSUITE le Vorschlag » (`StatistikBereich.jsx:2084-2086`) ; Tutorial (`tutorial/kapitel/statistiker.js:25-104`, sicht `defizit`) : lire Kosten/Erlös d'une Baustelle → expliquer la Lücke par des Beiträge → comparer, lire la Reihe.

| n° | Quand | Tâche | Écran › section › geste | Donnée | AUJOURD'HUI | Clics |
|---|---|---|---|---|---|---|
| 1 | ouverture | Lire alarmes et rouges | Rentabilität je Baustelle › « WIRTSCHAFTS-ALARME (n) » › « Öffnen » ; « BAUSTELLEN-PILOTAGE » | `wirtschaftsAlarme` (`wirtschaft.js:460`), `pilotUebersicht` (`:387`) | `WirtschaftCockpit.jsx:353-363, 389`, au-dessus de la table (`StatistikBereich.jsx:2113-2116`) | **1** |
| 2 | semaine | Affecter les Kosten | Kosten-Zuordnung › « KOSTEN-INVENTAR (n) » puis « KOSTEN-ZUORDNUNG — VORSCHLÄGE (n) » › entscheide ; « BEREITS ZUGEORDNET (n) » | `st` | `:2088-2111` ; `KostenInventar.jsx:248` ; `:591, 635` | **2** |
| 3 | semaine | Eigene Kosten, Kosten der Abteilungen | Kostenmodell › « EIGENE KOSTEN ERFASSEN » › « EIGENE KOSTEN (n) » › « PAPIERKORB … » › « KOSTEN AUS DEN ABTEILUNGEN (n) » | `st.*Kosten` | `:1582, 1727, 1795, 1838` | 2 |
| 4 | mois | Lire et exporter la Rentabilität | Rentabilität › « RENTABILITÄT JE BAUSTELLE » › PeriodSwitch (« Jahr » par défaut), tri, « PDF · Excel · CSV · DATEV Buchungsstapel (FiBu) » ; « RENTABILITÄT JE KUNDE » | `useRentabilitaet` (`:264`) | `:1238-1264, 1427` ; `KundenAuswertung.jsx:30` ; défaut `:2052-2054` | 1 + scroll |
| 5 | mois | Analyser une rouge, proposer une Entscheidung | Rentabilität › ligne › « Analysieren » → Wirtschaft ; Cockpit › « KOSTENSTRUKTUR & ERLÖSE », « URSACHEN », « ENTSCHEIDUNGSCENTER (n) » › « Vorschlagen », « Wirkung erfassen » ; « SIMULATION » | entscheidungRepository | `:1382` ; `WirtschaftCockpit.jsx:682-893` ; `Wirtschaft.jsx:362-633` | 2-3 |
| 6 | mois | Sécuriser les Erlöse | Wirtschaft › « ERLÖS JE SCHICHT — RECHNUNGSAUSGANG → SCHICHT, GELDEINGANG → BAUSTELLE » | rechnreg | `ln/components/ErloesSchirm.jsx:83`, sous Wirtschaft (`:2125-2128`) | 2 + scroll |
| 7 | mois (GF/TL) | Kosten & Erlöse | onglets « Baustellen · Überblick · Zeit & Trend · Rentabilität · Bericht · Stammdaten » | fin, rechnreg | `App.jsx:17258`, défaut « Baustellen » `:17011`, sections `:17357-17604` ; « GEWINN » → `rentab` (`:17500`) | 2 |
| 8 | mois (tous) | Le mois en heures | Monat & Statistik › « Monat / Gesamt » › 8 Kpi › « MITARBEITER (n) — STUNDEN », « FUNKTIONEN », « TOP BAUSTELLEN », « STATUS » › MONATSABSCHLUSS | allEinsaetze | `App.jsx:12585-12673` ; aucun montant ici (n°5, `:12528`) | 2 |

## §3 L'en-tête du Ressort (la scène)

**Tuiles proposées** : **Rentabilität je Baustelle · Wirtschaft · Kosten-Zuordnung · Kostenmodell · Kosten & Erlöse · Monat & Statistik** (aujourd'hui Rentabilität · Kosten-Zuordnung · Kostenmodell · Wirtschaft · Monat & Statistik · Kosten & Erlöse, `zentralen.js:96-105`). Radar → analyse → donnée → réglage → écrans partagés : « Analysieren » mène de Rentabilität à Wirtschaft (`:1382`, `:2127`) ; Wirtschaft nomme ses « Lücken » (`Wirtschaft.jsx:380-390`) qui se règlent dans Kosten-Zuordnung ; Kostenmodell alimente l'Inventar ; les deux derniers écrans sont vus par d'autres profils. Rentabilität reste première : écran de métier décidé (`roles.js:624`), porteur des alarmes.

**Trois Kennzahlen** :

| | Libellé | Source |
|---|---|---|
| 1 | « Wirtschafts-Alarme » | `alarme.length + doppel.length` (`WirtschaftCockpit.jsx:353` ; `wirtschaftsAlarme` `wirtschaft.js:460`, `doppelVerdacht` `:50`) |
| 2 | « Baustellen rot » | `pilot.kennzahlen.rot` (`WirtschaftCockpit.jsx:389` ; `pilotUebersicht` `wirtschaft.js:387`) |
| 3 | « Zuordnungs-Vorschläge offen » | `offen.length` de ZuordnungTab (`StatistikBereich.jsx:591`) |

Avant lecture de `useStatistik` : « nicht gemessen » (squelette `:2066-2078`). **Satz** inchangé (`zentralen.js:97`).

**Geste or** de la page (`rentab`) : « Erste rote Baustelle öffnen » = le premier « Öffnen » des WIRTSCHAFTS-ALARME (`WirtschaftCockpit.jsx:363`) ; sans alarme : « Vorschläge zuordnen (n) » → `statzuord`. Par écran : `statzuord` → premier « entscheide » ; `statkosten` → « Erfassen » ; `defizit` → « Baustelle wählen » (`wirtschaft.baustelle-wahl`, premier pas du Tutorial) ; `finanzen`, `monat` → aucun or (lecture).

## §4 Sous l'en-tête, écran par écran

| Écran | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va chaque chose |
|---|---|---|---|---|
| `rentab` (`:2113-2116`) | ALARME → PILOTAGE → WIRTSCHAFTS-REGELN → « RENTABILITÄT JE BAUSTELLE » (exports, PeriodSwitch, DatevEinstellungen, table, herkunft) → « RENTABILITÄT JE KUNDE » | ALARME → PILOTAGE → RENTABILITÄT JE BAUSTELLE → RENTABILITÄT JE KUNDE → **WIRTSCHAFTS-REGELN** ; dans la carte : PeriodSwitch avant les exports | les Regeln (`WirtschaftCockpit.jsx:451-489`) sont un réglage qui sépare le pilotage de la table qu'il commente | WIRTSCHAFTS-REGELN en fin d'écran ; DatevEinstellungen près des exports (`:1264`) |
| `statzuord` (`:2088-2111`) | KostenInventar puis ZuordnungTab | inchangé (Wortlaut 25.07) ; `offen.length` sur la tuile | borne | — |
| `statkosten` (`:1489`) | ERFASSEN → EIGENE KOSTEN → PAPIERKORB → KOSTEN AUS DEN ABTEILUNGEN | ERFASSEN → EIGENE KOSTEN → **KOSTEN AUS DEN ABTEILUNGEN** → PAPIERKORB | la corbeille est le dernier besoin | — |
| `defizit` (`:2125-2128`) | Wirtschaft (Baustelle wählen → Vollständigkeit → Urteil → « Erlöse in drei Stufen » → Kosten → « Wer trägt die Lücke » → « Vergleichbare Referenz » → « Verlauf » → « Budget des Projekts » → « Szenario » → « Befunde und Aufgaben ») puis ErloesSchirm | inchangé : l'ordre des trois chapitres du Tutorial ; DefizitTab reste démonté (27.10, `:2127`) | borne | — |
| `finanzen` (`App.jsx:17258`) | Baustellen (défaut) · Überblick · Zeit & Trend · Rentabilität · Bericht · Stammdaten | **Überblick** premier et par défaut, puis Baustellen · Zeit & Trend · Rentabilität · Bericht · Stammdaten | Überblick porte GEWINN / Marge / Lohn / Kraftstoff (`:17497-17505`) : la lecture de la GF | six mots gardés ; « Stammdaten » reste dernier |
| `monat` (`App.jsx:12585-12673`) | Monat/Gesamt → mois → 8 Kpi → sections → MONATSABSCHLUSS | inchangé ; « Kritisch » et « Doppel (Gemeldet) » en tête des Kpi (seuls colorés par état, `:12621-12623`) | ce qui demande un regard d'abord | les 8 Kpi restent |

## §5 Le guidage

- Aucune règle de la file ne porte le Statistiker ; le pas suivant vient des **Wirtschafts-Alarme** (cloche, envoyées au premier geste, `alarmGlocken.js:42-55`) et de la file des Vorschläge. « Was heute zählt » de la page : Alarme (n) ; Baustellen rot (n) ; Vorschläge offen (n) ; Erlöse nicht gesichert (somme des alarmes de cette sorte, `wirtschaft.js:460-490`) ; Entscheidungen « Vorgeschlagen / In Prüfung » (`entscheidungRepository`, `statistik/entscheidungen.js:347`). Tout est déjà calculé dans WirtschaftCockpit ; le Kopf le lit.
- Enchaînements : Lohn-Monat (`lohnSeaue`, `StatistikBereich.jsx:2139-2146`) et Kraftstoff (`:128`) → Rentabilität ; Verwaltung/Fuhrpark → « KOSTEN AUS DEN ABTEILUNGEN » → Inventar → Vorschläge ; Rechnungen → ErloesSchirm → « Erlöse in drei Stufen » ; Projekte → « Budget des Projekts » (`Wirtschaft.jsx:539`) ; « Analysieren » → Wirtschaft ; « GEWINN » (Kosten & Erlöse) → Rentabilität ; « Lohnsumme » (Monat) → Lohn. Non proposé (règle métier) : une règle de file « Baustelle rot ohne Entscheidung » (question §7).

## §6 Chemins mesurés

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Ouvrir la première Baustelle rouge | Controlling (1) → « Öffnen » (2) | or du Kopf (2), visible sans défiler |
| Affecter un Vorschlag | Controlling → Kosten-Zuordnung → scroll sous l'Inventar → entscheide = 3 + scroll | identique (borne Wortlaut) ; badge « n offen » sur la tuile |
| Expliquer la Lücke d'une Baustelle | Controlling → Wirtschaft (4e tuile) → Baustelle wählen → Beitrag vorschlagen = 4 | Wirtschaft en 2e tuile, ou « Analysieren » = **3** |

Barre du pouce (statistiker, hypothèse) : **Lage · Rentabilität · Kosten-Zuordnung · Mitteilungen · Mehr**.

## §7 Ce qui ne bouge pas, et les questions

Bornes : inventaire AVANT Vorschlag (Wortlaut 25.07 (27), `StatistikBereich.jsx:2084-2086`) ; « rien ne doit être redondant » (27.10, `:2127`) ; aucun montant dans Monat & Statistik (n°5/n°6, `App.jsx:12528-12531, 17008`) ; le mois courant entre toujours dans la barre (K-1417, `App.jsx:12540-12560`) ; Teamleiter tranche mais n'écrit ni Regeln ni Zuordnung (`roles.js:255-269`) ; CSS Rentabilität corrigé le 04.11 (`lesen-wortlaut-doktrin.md:1285-1288`) ; ancres `statistiker-*`, `statistik.wirtschaft`, `wirtschaft.*`.

Questions :
1. d-rentab — « Wirtschaft en deuxième tuile après Rentabilität (Analysieren y mène), Kosten & Erlöse et Monat & Statistik en fin de bande : oui ? »
2. d-rentab — « WIRTSCHAFTS-REGELN descend en fin d'écran, sous la table : oui ? »
3. page Ressort — « Le Statistiker n'a aucun fait dans la file : la page lit-elle les Wirtschafts-Alarme comme « Was heute zählt », ou veux-tu une règle de file (décision métier, hors refonte) ? »

---

# Ressort 3 — Projekte (`projekt`)

## §1 Qui travaille ici et quand

| Profil | Voit | Atterrit | Rythme | Source |
|---|---|---|---|---|
| **projektmanager** (eigner) | `projekte`, STATS_BASE, `rentab`, `msgs`, `todos`, `konto`, `showroom` | Lage → `projekte` | semaine (Ist contre Soll KW für KW ; Nummern ohne Projekt), mois (Nachträge ; Machbarkeit avant un Auftrag) | `roles.js:88, 359, 625` |
| statistiker, teamleiter, qm, master, chefin | `projekte` | — | lecture ; la GF décide les Nachträge (ancre `chefin-nachtrag`) | `roles.js:222-223, 269, 298, 540` ; `ProjekteBereich.jsx:1084` |

Attente : combien de Nachträge attendent, quelles Baustellen du plan n'ont pas de projet, où le budget déborde. Le Kopf le dit déjà : Satz « 2 Projekte · 2 Nachträge offen · 4 Kunden im Register », anneau « 2 NACHTRÄGE OFFEN », badges 2 et 11 (d-projekte ; `ProjekteBereich.jsx:426-427`). Aucune règle de file ni de Kompass pour ce profil.

## §2 Les tâches dans l'ordre du travail

Ordre : Tutorial (`tutorial/kapitel/projektmanager.js:22-100` : « Ein Projekt lesen » → « Die Machbarkeit prüfen » → « Einen Nachtrag stellen ») et le hint de l'écran (« Budget & Soll werden am Anfang eingestellt; das Ist kommt aus dem Plan, KW für KW. Abweichungen werden zu Nachtrags-Kandidaten — erfasst, eingereicht, entschieden, abgerechnet. », `:436`).

| n° | Quand | Tâche | Bereich › section › geste | Donnée | AUJOURD'HUI | Clics |
|---|---|---|---|---|---|---|
| 1 | semaine | Donner un projet aux numéros du plan | Baustellen-Register › « Nummern im Plan OHNE Projekt — übernehmen legt das Projekt an » › bouton par numéro ; « Baustellen-Register — nach Kunde, Projekt-Nr, A-Nummer, SAP » › recherche | `vorschlaege`, `register` | `:561-600` ; badge `nOhne` (11) | Projekte (1) → Bereich (2) → bouton (3) |
| 2 | début | Créer le projet, Budget & Soll | Projekte & Nachträge › « ➕ Neues Projekt » › feuille `pm-projekt-anlegen` › « Anlegen » ; projet › « SOLL — WAS DER KUNDE BESTELLT HAT » | repository | `:427` (or), `:431-434`, `:448`, `:834` | 2 |
| 3 | avant un Auftrag | Machbarkeit | projet › « MACHBARKEIT PRÜFEN » › « Machbarkeit prüfen » › tabelle, optionen, wirtschaft › « Variante speichern » | plan, Nachweise, Abwesenheiten, Material, Unterkünfte | `:775-776`, première section du détail | 2 |
| 4 | semaine | Ist contre Soll | carte (BUDGET · SOLL · IST · ABWEICHUNG `:519-540`) › projet › « BAUSTELLEN DES PROJEKTS » (« übernehmen » `:810`) › SOLL › « VERLAUF — … » | `pIst`, `sollStunden` | `:786, 834, 919` | 2 |
| 5 | mois | Écarts → Nachträge | projet › « NACHTRAG-KANDIDATEN — DIE MASCHINE ERKENNT, DER MENSCH ENTSCHEIDET (n) » › « ⚖ Als Nachtrag erfassen » ; « NACHTRÄGE (n) » › « PDF (für den Kunden) », « → {status} » | nachtraege | `:961, 1013, 1023, 1122-1124` | 2 + scroll |
| 6 | début | Prix | Preiskatalog › « Preiskatalog je Kunde (€/h Verkauf) » | katalog | `:622-647` ; sans prix : « Kein Preis hinterlegt — Budgetverbrauch nicht messbar » (`:60`) | 2 |

## §3 L'en-tête du Ressort (la scène)

Ressort `einzeln` : les tuiles sont les **Bereiche** (`pjBereiche.js:12-16`). **Ordre : Projekte & Nachträge · Baustellen-Register · Preiskatalog**, inchangé : le travail se lit et se décide dans le premier ; le Register nourrit les projets ; le Katalog rend le budget mesurable.

**Trois Kennzahlen** :

| | Libellé | Source |
|---|---|---|
| 1 | « Nachträge offen » | `nOffen` (erfasst/pruefung/eingereicht, `:426`) — déjà l'anneau |
| 2 | « Nummern ohne Projekt » | `nOhne = vorschlaege.length` (`:426`, badge du Register ; 0 sans droit d'écriture) |
| 3 | « Projekte ohne Budget oder Preis » | hypothèse : comptable depuis `pStand` / `BudgetBalken` (`:59-60`, « Kein Budget gesetzt », « Kein Preis hinterlegt ») ; aucune variable de liste aujourd'hui → « nicht gemessen » tant qu'elle n'existe pas |

**Satz** : le Kopf porte un satz chiffré (`:427`), mesuré : à garder ; la phrase de `zentralen.js:152` n'est pas affichée.

**Geste or** : aujourd'hui « Neues Projekt → » fixe, « Baustellen-Register » en ghost (`:427`). Proposé, selon l'état : `nOhne > 0` → « Nummern übernehmen (n) » (ancre Register) ; sinon `nOffen > 0` → « Nachträge offen (n) » (ancre vers la première carte « Nachtrag offen ») ; sinon « Neues Projekt → », qui reste toujours présent (ghost sinon). Dans le détail : sans Soll → « Soll einstellen » ; `kandidaten.length > 0` → « Als Nachtrag erfassen » ; Nachträge « erfasst » → « PDF (für den Kunden) ».

## §4 Sous l'en-tête

| Écran / état | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va chaque chose |
|---|---|---|---|---|
| Liste (`:426-660`) | Kopf → Bereiche → « PROJEKTE & NACHTRÄGE (n) » (+ « ➕ Neues Projekt ») → hint (3 lignes) → feuille (si ouverte) → cartes (ordre du repository) | cartes triées : « Nachtrag offen » d'abord, puis budget rouge/orange (`STUFE_FARBE`), puis le reste ; le hint `:436` en bas de section | ce qui attend une décision en haut | hint conservé, déplacé ; la feuille reste sous l'en-tête de section |
| Register (`:561-600`), Katalog (`:622-647`) | à faire, puis à lire | inchangés | — | — |
| Détail (`:665-1150`) | titre + « ← Alle Projekte » + löschen → MACHBARKEIT PRÜFEN → BAUSTELLEN DES PROJEKTS → SOLL → VERLAUF → NACHTRAG-KANDIDATEN → NACHTRÄGE | BAUSTELLEN → SOLL → VERLAUF → NACHTRAG-KANDIDATEN → NACHTRÄGE → **MACHBARKEIT PRÜFEN** en dernier quand le projet a des Ist-Stunden (`pIst.gesamtStunden > 0`) ; en premier tant qu'il n'en a pas | « Bevor du einen Auftrag annimmst » (Tutorial `:48`) ; sur un projet en cours on cherche Ist/Soll et Nachträge, aujourd'hui 4e à 6e sections | la section garde `machbarkeit.tor` et son contenu ; seule sa position dépend de l'état (question §7) |

## §5 Le guidage

- Aucune règle de file ; « Was heute zählt » lit : Nachträge offen (n) ; Nummern ohne Projekt (n) ; Nachtrag-Kandidaten — nicht gemessen au niveau liste (calculés par projet ouvert, `:961`) ; Projekte ohne Budget/Preis (hypothèse §3).
- Enchaînements : Wochenplan (Nummern im Kasten) → Register → Projekt ; Projekt → « Budget des Projekts » (`Wirtschaft.jsx:539`) ; Nachträge → Erlös (`projektZeitraeume` `wirtschaft.js:217`, `NachtragErloesStreifen` `StatistikBereich.jsx:916`) ; Nachtrag « eingereicht » → GF (`chefin-nachtrag`, `:1084`) → « genehmigt » compte dans « RENTABILITÄT JE BAUSTELLE », d'où `rentab` chez le Projektmanager. Lien manquant mesuré : rien ne mène un Nachtrag « eingereicht » à la GF par la file ni par la cloche (pas de type « nachtrag », `notifications/logic.js:268-302`). Question §7.

## §6 Chemins mesurés

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Übernehmen un numéro sans projet | Projekte (1) → « Baustellen-Register » du Kopf (2) → bouton (3) | or « Nummern übernehmen (n) » (2) → bouton (3) ; même compte, l'or dit la tâche |
| Erfassen un Nachtrag-Kandidat | Projekte (1) → carte (2) → scroll (Machbarkeit, Baustellen, Soll, Verlauf) → « Als Nachtrag erfassen » (3) | carte triée en tête (2) → or du détail (3), sans défiler |
| Lire Ist/Soll d'un projet | sur la carte (1) | inchangé |

Barre du pouce (projektmanager, hypothèse) : **Lage · Projekte · Rentabilität · Mitteilungen · Mehr**.

## §7 Ce qui ne bouge pas, et les questions

Bornes : « Projekte & Nachträge doit également avoir sa centrale » (03.11 soir, `zentralen.js:150`) ; un Bereich par partie, aucune retirée (`pjBereiche.js:1-8`) ; « die Maschine erkennt, der Mensch entscheidet » (`:961`) ; « Die Machbarkeit schreibt nichts in den Wochenplan » (Tutorial `:70`) ; ancres `pm-projekt-anlegen` (7 citations, `:436-448`), `pm-projekt-bearbeiten`, `pm-baustellen-uebernehmen`, `chefin-nachtrag`, `projekte.*` ; Statistiker « Statistik seule » n'écrit pas ici.

Questions :
1. d-projekte — « Le geste or du Kopf suit l'état (Nummern übernehmen → Nachträge offen → Neues Projekt), Neues Projekt toujours visible : oui ? »
2. d-projekte — « Dans un projet en cours, MACHBARKEIT PRÜFEN descend après NACHTRÄGE ; il reste premier pour un projet sans Ist : oui ? »
3. page Ressort — « Un Nachtrag eingereicht doit-il parler à la Geschäftsführung par la file (règle métier, hors refonte) ? »

---

Non proposé, volontairement : règle de file ou type de cloche nouveaux ; repli automatique de la bande (rejeté, `richten-auge-des-inhabers-aufgabe-zuerst.md:69`) ; la table « listes longues » du Lohn (angle mort du juge, `richten-nutzer-vor-ort-aufgabe-zuerst.md:83`) relève de la maquette Lohn-Monat.
