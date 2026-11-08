# Client-Inventar: rollen-verdrahtete Rechte-Entscheidungen

Stand: Arbeitsbaum `fix/w4-rechte`, 27.10.2026. Gelesen, nichts geändert.
Umfang: `src/**/*.js(x)` ohne `__tests__`, `src/diagnose/`, `src/lib/echtzeitKarte.js`.

**Achtung, der Arbeitsbaum ist nicht sauber:** `src/lib/roles.js` ist geändert, aber nicht committet (W4). `src/lib/rechte.js`, `rechteKatalog.js` und `rechteSpeicher.js` sind neu und noch nicht versioniert. In `roles.js` lesen diese Helfer jetzt schon `rechtOderStandard` / `liveRollen`:
`istAdmin` (sonder.vollzugriff), `ansichtenVon` (ansicht.*), `einladeRollen`/`darfMitarbeiterEinladen` (sonder.mitarbeiter_einladen), `fichenServerLesbar` (mitarbeiter.write), `siehtLohnJePerson` (sonder.verdienst_je_person), `bilanzAbschnitte` (lesen.bilanz.NN), `themenVon` (lesen.thema.*), `darfRechteAendern` (rechte.write, neu), `darfDokumentRegel` (sonder.dokumentregel), `schreibRollen`/`darfSchreiben` (schreiben.<bereich>).
Daraus folgt: Jede Stelle, die die **Konstante** direkt liest statt den Helfer aufzurufen, umgeht die Live-Tabelle. Das betrifft `DISPO_ALLOW[...]`, `ROLE_TOPICS[...]`, `DARF_RECHTE_AENDERN.includes`, `DISPO_PLAN_SCHREIBT.includes` und `FUHRPARK_SCHREIBT.includes`. Solche Stellen sind unten mit **UMGEHT** markiert.

Namen, die es im Katalog schon gibt (`rechteKatalog.js`): `rechte.write`, `sonder.vollzugriff`, `sonder.verdienst_je_person`, `sonder.verdienst_eigen`, `mitarbeiter.write`, `sonder.mitarbeiter_einladen`, `sonder.dokumentregel`, `sonder.fuehrerschein_pflegen`, `schreiben.<bereich>`, `ansicht.<view>`, `lesen.bilanz.NN`, `lesen.thema.<t>`.

Kürzel: m=master, c=chefin, tl=teamleiter, el=einsatzleiter.
Standardlisten, die öfter vorkommen:
- [m,c,el] = plan = bestaetigung = einsatz_freigabe = notation
- [m,c] = nachtrag_entscheiden = dokument_archivieren
- [m,c,lohn] = lohn = lohn_abzuege = lohn_export = abschluss = buero
- [m,c,tl] = ziele = entscheidung = erfahrung = verlauf
- [m,c,el,tl] = kette
- [m,c,tl,qm] = berichte_lesen
- [m,c,kraftstoff] = kraftstoff
- [m,c,verwaltung] = verwaltung
- [m,c,fuhrpark] = fuhrpark
- [m,c,lnb,tl,el] = sakra

---

## RECHT

### src/legacy/App.jsx

| # | Datei:Zeile | Liste | Recht (kurz) | = Standard? | Vorschlag |
|---|---|---|---|---|---|
| 1 | App.jsx:4316-4317, 13163, 13342 | `drole==="lohn"` → keine; `drole==="einsatzleiter"` → nur urlaub/krank | Welche Antragstypen ein Profil sieht (Badge und Liste) | nein | `sonder.antraege_alle_typen_sehen` |
| 2 | App.jsx:4333 | `ROLE_TOPICS[drole]\|\|Object.keys(TOPICS)` | Mitteilungsthemen lesen/schreiben. **UMGEHT** `themenVon` und die Live-Tabelle; ein unbekanntes Profil bekommt **alle** Themen | – | `lesen.thema.<t>` |
| 3 | App.jsx:4355 | [m,c,kraftstoff] | Leitstand-Badge (Kraftstoff-Warteschlange bearbeiten) | ja: kraftstoff | `schreiben.kraftstoff` |
| 4 | App.jsx:4588 | `BILANZ_PROFILE` [m,c,tl,qm] | „Was hat Josan verhindert?“-Bilanz in der Lage sichtbar | ja: berichte_lesen (Zufall?) | `sonder.josan_bilanz` |
| 5 | App.jsx:5945 | `drole==="master"` | Diagnose-Ansicht öffnen (zusätzlich zu DISPO_ALLOW) | – | `ansicht.diagnose` |
| 6 | App.jsx:6388 | [m,c,el] | Block „WOCHEN-ABSCHLUSS“ sehen | ja: plan/bestaetigung | `sonder.wochenabschluss_sehen` (?) |
| 7 | App.jsx:6407 | [m,c] | Woche als abgerechnet markieren / zurücksetzen | ja: nachtrag_entscheiden/dokument_archivieren (Zufall) | `sonder.woche_abrechnen` |
| 8 | App.jsx:6422 | [m,c,el] | IST-Zeiten bestätigen. **Widerspricht** `IST_FREIGABE_ROLLEN` [lohn,c,m,lnb] (#41) | ja: bestaetigung | `sonder.ist_freigabe` (mit #41 zusammenlegen) |
| 9 | App.jsx:6460 | [m,c] | Trend „Gewinn/Woche“ (Geldbetrag) sehen | ja: nachtrag_entscheiden (Zufall) | `sonder.gewinn_sehen` |
| 10 | App.jsx:7566 | `drole==="kraftstoff"` | Spalte „mit Auto“ im Plan bearbeiten | nein (kraftstoff-Standard hat dazu m,c) | `sonder.plan_mit_auto` |
| 11 | App.jsx:11171 | [m,c,el] | Planungsband „Stunden geplant / Lohn geschätzt“ sehen | ja: plan | `sonder.plan_lohnschaetzung_sehen` (?) |
| 12 | App.jsx:12463 | [m,c,kraftstoff] (+setStammdaten) | Kraftstoff-Parameter im Bilanzblock 04 ändern | ja: kraftstoff | `schreiben.kraftstoff` |
| 13 | App.jsx:12800 | [m,c,el] | WhatsApp-Export: Bestätigungen (conf) setzen | ja: bestaetigung | `schreiben.bestaetigung` (?) |
| 14 | App.jsx:13168 | [el,c,tl,m] | Krankmeldung entscheiden | ja: kette (Zufall) | `sonder.antrag_entscheiden_krank` |
| 15 | App.jsx:13170 | [c,tl,m,lohn] | Urlaub entscheiden | nein | `sonder.antrag_entscheiden_urlaub` |
| 16 | App.jsx:13171 | [c,tl,m] | Übrige Anträge entscheiden. **Weicht ab** vom Modul `antraege/logic.js` (#52) | ja: ziele | `sonder.antrag_entscheiden` |
| 17 | App.jsx:14840 | [m,c] | SpeicherView: voller Zugriff (Dateien freigeben/löschen). Handkopie von `istAdmin` | ja: wie istAdmin | `sonder.vollzugriff` |
| 18 | App.jsx:14985 | [m,c,kraftstoff] | KraftstoffFuelView bearbeiten (`kann`) | ja: kraftstoff | `schreiben.kraftstoff` |
| 19 | App.jsx:15249 | [m,c,kraftstoff] | Kraftstoff-Parameter (`canParam`) | ja: kraftstoff | `schreiben.kraftstoff` |
| 20 | App.jsx:17906, 18065 | `drole==="master"` → darf auch „master“ vergeben | Rolle „master“ an Konten vergeben | – | `sonder.master_vergeben` |
| 21 | App.jsx:17914 | `r==="master"\|\|r==="chefin"` | Aussperrschutz: eigenes Konto muss master oder chefin behalten | – | `sonder.vollzugriff` (?) |
| 22 | App.jsx:18042 | `drole==="master"` | „ANZEIGE — STANDARD FÜR ALLE“ (Hausstandard). Der Katalog ordnet den Hausstandard `sonder.vollzugriff` zu, der Code erlaubt ihn aber nur master | – | `sonder.anzeige_standard` |
| 23 | App.jsx:18323 | `DARF_RECHTE_AENDERN.includes(drole)` | Schreibrechte-Matrix ändern. **UMGEHT** `darfRechteAendern` (Live) | – | `rechte.write` |
| 24 | App.jsx:18983 (+ LohnBereich.jsx:2535) | `NUR_SUIVI_ROLLEN` [el,qm] (negiert) | Lohn-Modul nur als Suivi / Knopf zur Pausenregel | – | `sonder.lohn_vollansicht` (umgekehrt) |
| 25 | App.jsx:16451 + modules/lohn/rechte.js:26 | `darfLohn("lohn_freigabe")` fällt auf `LOHN_STANDARD` [m,c,lohn] zurück, weil `lohn_freigabe` **kein** SCHREIB_BEREICH ist | Lohn je MA freigeben | ja: lohn | `schreiben.lohn_freigabe` (Bereich anlegen) oder `schreiben.lohn` |

Was App.jsx schon über zentrale Helfer erledigt (im Arbeitsbaum live, nur zur Vollständigkeit):
- `istAdmin(drole)` an 5381, 5715, 6007, 15407, 15759, 17759, 18136, 18722, 18956 → `sonder.vollzugriff`
- `bilanzAbschnitte` an 12338 → `lesen.bilanz.NN`
- `siehtLohnJePerson` an 12580 → `sonder.verdienst_je_person`
- `darfDokumentRegel` an 18327 → `sonder.dokumentregel`
- `darfMitarbeiterEinladen` an 18732 → `sonder.mitarbeiter_einladen`
- `unentziehbar` an 19275
- `saatSichtbar` an 11315 → siehe #26
- 27 Stellen mit `allow.includes(...)` / `ansichtenVon(...)` (unter anderem 3792, 4040, 4155-4164, 4352, 6029, 6151, 19473-19474) → `ansicht.<view>`

### Module und lib

| # | Datei:Zeile | Liste | Recht (kurz) | = Standard? | Vorschlag |
|---|---|---|---|---|---|
| 26 | modules/einsatzsteuerung/saat.js:692 | `rolle!=="master"` | SAAT-Panel (Plan befüllen / Werksreset) sichtbar | – | `sonder.werksreset` (?) |
| 27 | modules/demo/global.js:57 (Aufrufe 80, 273, 602) | `rolle!=="master"` | Globale Demo-Welt umschalten / zurücksetzen | – | `sonder.werksreset` |
| 28 | lib/backup.js:1042 (Aufrufe 1046, 1328, 1656) | `rolle!=="master"` | Tabellen nullen, Protokolle löschen, Sicherung zurückspielen | – | `sonder.backup_wiederherstellen` (?) |
| 29 | modules/bestaetigung/repository.js:79 | `drole==="mitarbeiter"` | Mitarbeiter antwortet nur für die eigene Schicht (danach darfSchreiben bestaetigung) | – | `sonder.eigene_schicht_antworten` (?) |
| 30 | modules/einsatzsteuerung/components/PlanSendenKnopf.jsx:28 | [m,c,el] | Plan an alle senden | ja: plan | `schreiben.plan` (oder `sonder.plan_senden`) |
| 31 | modules/smart/bilanzRepository.js:29/35 (+ lib/smart/katalog.js:238 `nur:` als Kopie) | `BILANZ_PROFILE` [m,c,tl,qm] | Bilanz-Momentaufnahme anlegen und lesen | ja: berichte_lesen | `sonder.josan_bilanz` |
| 32 | modules/datencenter/logic.js:108, 124, 893 | `ALLES_ROLLEN` [m,c,tl] | Alle Datencenter-Kategorien sehen, auch die vertraulichen | ja: ziele | `sonder.datencenter_alles` |
| 33 | modules/datencenter/logic.js:37-101 | `KATEGORIEN[].rollen` (lnb, kraftstoff, fuhrpark, verwaltung, lohn, el, tl) | Vertrauliche Kategorie des eigenen Fachbereichs lesen | – | `sonder.datencenter_<kategorie>` (?) |
| 34 | modules/durchfuehrung/abschluss.js:132 | [el,m,c,tl] | Abgeschlossene Schicht ändern | ja: kette (durchfuehrung hat zusätzlich lohn) | `sonder.schicht_nachbearbeiten` |
| 35 | modules/notation/logic.js:544/548 | [m,c,tl,el] | Notenpunkt korrigieren | ja: kette (notation-Standard ist [m,c,el]) | `sonder.note_korrigieren` |
| 36 | modules/verwaltung/repository.js:277/281 + components/VerwaltungBereich.jsx:3045 | `VERWALTUNG_RUECKWEG_ROLLEN` [m,c,verwaltung] | Verwaltungs-Rückweg (Stück zurück in die Akte) | ja: verwaltung | `schreiben.verwaltung` |
| 37 | modules/zeitbefund/abrechnung.js:94/219 | `ABRECHNUNG_ROLLEN` [lohn,c,m] | Zeit abrechnen | ja: lohn/abschluss/buero | `sonder.zeit_abrechnen` (oder `schreiben.abschluss`) |
| 38 | modules/zeitbefund/abrechnung.js:135/146 | `NACHTRAG_ROLLEN` [chefin], **ohne master** | Zeit-Nachtrag setzen | nein | `sonder.zeit_nachtrag` |
| 39 | modules/zeitbefund/abrechnung.js:254/261 | `IST_FREIGABE_ROLLEN` [lohn,c,m,lnb] | Ist-Zeit freigeben (siehe #8) | nein | `sonder.ist_freigabe` |
| 40 | modules/zeitbefund/logic.js:233/258 + abrechnung.js:95/267 | `GESEHEN_ROLLEN` / `BLICK_ROLLEN` [c,tl,m] | Korrektur als „gesehen“ markieren | ja: ziele | `sonder.korrektur_gesehen` |
| 41 | modules/tutorial/TutorialHost.jsx:43/62 | `ALLES_SEHEN` [m,c] | Tutorial-Kapitel aller Profile sehen | ja: [m,c] | `sonder.tutorial_alle_profile` (?) |
| 42 | modules/chat/logic.js:559/653 | `CHAT_ALLES_LESER` [m,c] | Post aller Abteilungen lesen | ja: [m,c] | `sonder.chat_alle_abteilungen` |
| 43 | modules/koordination/logic.js:1916 (Nutzung 520, 530, 1925, 1936 (+`r==="teamleiter"`), 2021, 2038) + components/Entscheidungsfeld.jsx:740 | `KOORD_UEBER` [c,m] | Ziele/Aufgaben melden, prüfen, zurücknehmen, auch wenn man weder Träger noch Setzer ist | nein ([m,c] = nachtrag_entscheiden, Zufall) | `sonder.koordination_ueber` |
| 44 | modules/koordination/logic.js:815 | `wer==="qm"` → false | QM darf Berichte nicht archivieren (Ausnahme von berichte_lesen) | – | `sonder.bericht_archivieren` |
| 45 | modules/koordination/components/Entscheidungsfeld.jsx:92/525 | `QUALITAET_SIEHT` [c,tl,m] | Filter „Qualität“ anzeigen | ja: ziele | (?) eher Anzeige; `sonder.filter_qualitaet` |
| 46 | modules/todo/logic.js:467 | [m,c,tl] | Vorschläge aller Abteilungen sehen | ja: ziele | `sonder.vorschlaege_alle` |
| 47 | modules/dateien/components/BaustellenPostfach.jsx:84 (Nutzung 266, 900) | `DARF_LN` [m,c,tl,lnb] | LN ins Postfach legen | nein (ln = [m,c,lnb]) | `sonder.postfach_ln` |
| 48 | BaustellenPostfach.jsx:85 (267, 901) | `DARF_RECH` [m,c,tl,lnb] | Rechnung ins Postfach legen | nein | `sonder.postfach_rechnung` |
| 49 | BaustellenPostfach.jsx:86 (268, 902) | `DARF_TANK` [m,c,tl,kraftstoff,lnb] | Tankbeleg ins Postfach legen | nein (tankbeleg_zuordnung hat kein tl) | `sonder.postfach_tankbeleg` |
| 50 | BaustellenPostfach.jsx:92 (269, 903) | `DARF_FOTO` [m,c,tl,el] | Baustellenfoto hochladen | ja: kette | `sonder.postfach_foto` |
| 51 | modules/antraege/logic.js:312-318 | `kannBearbeiten`: m/tl/c immer; vorschuss → [c,tl]; sonst → [el] | Antrag (P5: Tausch/Vorschuss) bearbeiten | nein | `sonder.antrag_bearbeiten` (mit #14-16 abgleichen) |
| 52 | modules/antraege/logic.js:323/325 | `SICHTBAR_ALLE` [verwaltung,el,lohn,c,tl,m] | Alle Anträge sehen | ja: antraege | `schreiben.antraege` (?) / `sonder.antraege_sehen` |
| 53 | modules/verwaltung/medizinmaske.js:124/128 | `MEDIZIN_MASKE_FUER` [qm] | Medizinisch maskierte Stücke lesen. `maskeFuer` wird **nirgends** aufgerufen (tot) | – | `sonder.medizin_maske` (?) |
| 54 | modules/unterkunft/planFreigabe.js:40/246 → UnterkunftBereich.jsx:327 | `UK_SUCHE_LESER` [unterkunft] | Suchaufgaben-Tafel sehen | nein | `sonder.uk_suche_sehen` |
| 55 | modules/kraftstoff/logic.js:57 + kraftstoff/repository.js:1462 | `rolle==="kraftstoff"\|\|rolle==="master"` (+ Override kraftstoff) | Fehlendes Geld / Belegverlust buchen | nein (Standard hat zusätzlich c) | `sonder.fehlendes_geld_buchen` |
| 56 | modules/fuhrpark/repository.js:1240 | `FUHRPARK_SCHREIBT.includes` | Rückgabe eines Fahrzeugs für Dritte unterschreiben. **UMGEHT** Override und Live-Tabelle | ja: fuhrpark | `schreiben.fuhrpark` |
| 57 | lib/assistent/faktenraum.js:384 | `DISPO_PLAN_SCHREIBT.includes` | Assistent darf planen. **UMGEHT** Override und Live-Tabelle | ja: plan | `schreiben.plan` |
| 58 | lib/befehle.metier.js:247/251 | `istGf: ["master","chefin"]` | Nachtrag als GF annehmen/ablehnen | ja: nachtrag_entscheiden | `schreiben.nachtrag_entscheiden` |
| 59 | modules/dokumentation/logic.js:281/297 + Tabelle 225-272 `ABTEILUNGEN[].profile` | `ALLE_ABTEILUNGEN_PROFILE` [m,c]; je Abteilung 1-3 Profile | Welche Abteilungen ein Profil dokumentieren darf (nach dem Bereich `dokumentation`) | nein | `sonder.doku_alle_abteilungen` / `sonder.doku_abteilung_<id>` (?) |
| 60 | modules/dokumentation/repository.js:943 + components/DokumentationBereich.jsx:59/90 | [m,c] / `REGELT_SCHWELLEN` | Doku-Schwellen regeln | ja: [m,c] | `sonder.doku_schwellen_regeln` |
| 61 | modules/dokumentation/repository.js:1073 (1308) | `an==="teamleiter"` → Fassung ohne Beträge | Teamleiter bekommt Dokumente ohne Euro | – | `sonder.doku_betraege_sehen` (?) |
| 62 | lib/smart/dossierBestand.js:629 | `p==="master"\|\|p==="chefin"` | Alle Smart-Dossiers sehen | wie istAdmin | `sonder.vollzugriff` (?) |
| 63 | modules/ln/kanal.js:25/36 | `KANAL_ROLLEN` [lnb,c,tl,el,m] | Im Sakra-Kanal schreiben (Dispo-Mitglied) | **ja: sakra** | `schreiben.sakra` |
| 64 | lib/lnwVordruck.js:280 | `drolen:` [el,tl,c], **ohne master** | Zone „Vorgesetzter“ des LNW unterschreiben | nein | `sonder.lnw_vorgesetzter_signieren` |
| 65 | lib/checkliste.js:1400 / 1404 | [el] / [material] | Checklisten-Unterschrift Einsatzleitung / Lagerist | nein | `sonder.checkliste_signieren_el` / `sonder.checkliste_signieren_lager` |
| 66 | modules/notifications/postfach.js:74 (+ logic.js:70 `SIEHT_ALLE_DISPO="master"`) | `(who.drole\|\|"master")==="master"` | Alle Postfächer sehen. Ein Dispo-Konto **ohne drole** gilt hier als master (?) | – | `sonder.alle_postfaecher` |
| 67 | modules/notifications/repository.js:417, 1131 | `DISPO_ALLOW[who.drole\|\|"master"].includes("plan")` | Plan-Hinweise erhalten. **UMGEHT** Live-Tabelle, Fallback master | – | `ansicht.plan` |
| 68 | modules/notifications/logic.js:166, 205 | `DISPO_ALLOW[who.drole].includes(z.view)` | Benachrichtigungsziel öffnen / umleiten. **UMGEHT** Live-Tabelle | – | `ansicht.<view>` |
| 69 | modules/schale/mobbar.js:96 | `DISPO_ALLOW[drole]` direkt | Einträge der Mobil-Leiste. **UMGEHT** Live-Tabelle | – | `ansicht.<view>` |
| 70 | modules/verlauf/repository.js:61 | `istAdmin \|\| ansicht verlauf` | Verlaufseintrag richtigstellen | – | `sonder.verlauf_richtigstellen` (?) |

Über zentrale Helfer, bereits live (nur gelistet):
- `istAdmin` in lib/baustelleCascade.js:99 (Kaskade) und modules/smart/woerterbuchRepository.js:56 (Wörterbuch schreiben) → `sonder.vollzugriff`
- `ansichtenVon` in lib/assistent/faktenraum.js:385/386/393, lib/lohnsaetze.js:157 (siehe S4), modules/ln/postfachFile.js:384, modules/audit/qmLage.js:185, lib/entscheidungen.js:1317, lib/smart/katalog.js:367, lib/assistent/staffelstab.js:230 → `ansicht.<view>`
- `profileMitAnsicht` in ln/postfachRepository.js (4×), dokument/ablage.js (2×), dokument/unterwegs-sync.js, smart/katalog.js, assistent/staffelstab.js. Das sind Empfängerlisten (ADRESSE), abgeleitet aus `ansicht.ln`.

### Default-Rollen in Props und Parametern (?)

Fehlt die Prop, gilt die Komponente als diese Rolle. Das kann Rechte verleihen.
- fahrgemeinschaft: FgProbleme.jsx:21, FgVorschlaege.jsx:43 und FahrgemeinschaftBereich.jsx:57 mit `drole="einsatzleiter"` → fließt in `darfSchreiben("fahrgemeinschaft")`
- material: MaterialVerfolgung.jsx:94 mit `drole="material"` → `darfSchreiben("material")`
- unterkunft: UnterkunftBereich.jsx:58, Haeuser.jsx:173, Vertraege.jsx:38 und Zuordnungen.jsx:31 mit `drole="verwaltung"`; Uebersicht.jsx:141 mit `drole="unterkunft"`
- statistik: StatistikBereich.jsx:735/1434/1989 und KostenInventar.jsx:212 mit `drole="statistiker"`
- antraege: SonstigeAntraegeBereich.jsx:442 mit `drole="einsatzleiter"`
- ln: LnManagementView.jsx:179 `drole||"lnb"` (Identität im Sakra-Kanal)
- Systemaufrufe als master: abschluss/repository.js:291 `drole: rolle||"master"`; dokumentation/repository.js:1158/1164 `monatArchivieren({drole="master"})` und `zusammenstellen({drole:"master"})`

---

## SPIEGEL

| # | Datei:Zeile | Liste | Recht | = Standard? | Vorschlag |
|---|---|---|---|---|---|
| S1 | lib/roles.js:966 `MITARBEITER_WRITE_SERVER` / `fichenServerLesbar` (Aufruf lib/lohnsaetze.js:376) | [m,c,verwaltung,tl] | MA-Fichen schreiben/abgleichen. Der Kommentar sagt „MIROIR de `mitarbeiter.write`“. Im Arbeitsbaum schon auf `rechtOderStandard` | nein | `mitarbeiter.write` |
| S2 | lib/roles.js:1071 `FUHRPARK_SCHREIBT` | [m,c,fuhrpark] | Fuhrpark schreiben. Der Kommentar sagt „Le serveur applique déjà (permission fuhrpark.write absente pour kraftstoff)“. Direkte Nutzung siehe #56 | ja: fuhrpark | `fuhrpark.write` / `schreiben.fuhrpark` |
| S3 | lib/roles.js:868-874 `darfMitarbeiterEinladen` / `einladeRollen` (Aufruf App.jsx:18732) | [m,c] + Standard verwaltung | MA einladen. Die Edge Function `admin-accounts` spielt dieselbe Liste nach. Im Arbeitsbaum schon live | ja: [m,c,verwaltung] | `sonder.mitarbeiter_einladen` |
| S4 | lib/lohnsaetze.js:157 `darfLohnsaetze` = `ansichtenVon(drole).includes("loehne")` (+ App.jsx:19473/19474) | Ansicht „loehne“ (m,c,lohn) | Lohnsätze lesen/schreiben. BueroTab.jsx:160ff: „ce que darfLohnsaetze reproduit côté écran, c'est `lohnsatz.select`“ | ja: lohn | `lohnsatz.select` |

---

## BEREICH (konfigurierbar, nur Zählung)

Gezählt werden `darfSchreiben(`, `schreibRollen(`, `torWache(`, `darfFuhrparkSchreiben(`, `darfLohn(`, `lohnRolleFehler(`, `darfEinsatzFreigabe(`, `schreibRechteFehler(`, `rechte.fehler(` und zusätzlich `useSchreibWache(`. Zusammen etwa 300 Aufrufe in 111 Dateien, plus 13× `useSchreibWache`.

Pro Datei:
- App.jsx 30 (+1 useSchreibWache)
- lohn/buero.js 14
- material/repository.js 10
- lib/befehle.metier.js 10
- unterkunft/repository.js 9
- verwaltung/repository.js 7
- phasec/PhaseCSchirme.jsx 7
- antraege/repository.js 7
- verwaltung/VerwaltungBereich.jsx 8 (nur useSchreibWache)
- je 6: projekte/repository.js, fahrgemeinschaft/repository.js, bestaetigung/befehle.js
- je 5: kraftstoff/repository.js, fuhrpark/repository.js, audit/nachfassenRepository.js, data/repositories/planung.js
- je 4: statistik/WirtschaftCockpit.jsx, statistik/StatistikBereich.jsx, lohn/repository.js, lohn/rechte.js, kraftstoff/LeitstandBelege.jsx, kraftstoff/LeitstandAnfragen.jsx, einsatzsteuerung/repository.js, audit/QmUebersicht.jsx, abschluss/repository.js
- je 3: statistik/befunde.js, lohn/klaerung.js, ln/managementRepository.js, ln/hooks.js, chat/logic.js, bestaetigung/repository.js, lib/torwache.js, lib/ketten/repository.js, lib/dokument/ablage.js, lib/audit/nichtkonformitaeten.js
- je 1-2: 79 weitere Dateien. Vollständige Liste: `grep -rcE 'darfSchreiben\(|schreibRollen\(|torWache\(|…'`

Hinweise:
- `verwaltung/repository.js:252` `EINSATZ_FREIGABE_ROLLEN` [el,m,c] ist nur Fallback, solange `SCHREIB_BEREICHE.einsatz_freigabe` fehlt. Der Bereich existiert, also ist der Code faktisch tot.
- `lohn/rechte.js` `LOHN_STANDARD` ist nur für `lohn_freigabe` aktiv (siehe #25).

---

## ADRESSE (Empfänger, Routing, Labels, Reihenfolge, Icons)

Heuristische Zählung der Zeilen mit Rollenliteral im Adress-Kontext. Gesucht wurde nach `*_EMPFAENGER`, `*_LESER`, `*_MELDEN_AN`, `an:`, `"dispo:`, `besitzer*`, `rollen:`, `profile:`, `verantwortlich`, `vonRolle`, `erstelltRolle`, `label`, `ic`, `REIHENFOLGE`, `kanal`, `ziel`/`view`, Demo- und Tutorialdaten. Insgesamt etwa 655 Zeilen; ein paar oben gelistete RECHT-Zeilen stecken mit drin.

Pro Datei:
- über 10: lib/smart/katalog.js 82, legacy/App.jsx 45, unterkunft/repository.js 33, lib/entscheidungen.js 33, dokumentation/logic.js 26, fahrgemeinschaft/repository.js 22, kraftstoff/repository.js 18, lib/demo/qualitaet.demodata.js 17, datencenter/logic.js 16, lohn/pruefassistent.js 14, koordination/logic.js 14, lib/demo/smart.demodata.js 14, verwaltung/repository.js 12, lib/smart/verbunden.js 12, statistik/sammler.js 11, koordination/repository.js 11, chat/logic.js 11
- 5-10: notifications/ereignisse.js 10, datencenter/domaenen.js 9, verwaltung/VerwaltungBereich.jsx 8, lib/demoData.js 8, material/repository.js 7, lib/dokument/veille.js 7, notifications/repository.js 6, ln/kanal.js 6, zeitbefund/zeiterfassung.js 5, statistik/firmenkosten.js 5, lohn/repository.js 5, ln/postfach.js 5
- 2-4: zeitbefund/repository.js, unterkunft/glocken.js, statistik/logic.js, statistik/Wirtschaft.jsx, lohn/klaerung.js, antraege/repository.js, abschluss/repository.js, die tutorial-kapitel (unterkunft, material, fahrgemeinschaft, mitarbeiter, master), lib/ketten/repository.js, lib/assistent/prozeduren.js, unterkunft/planFreigabe.js, todo/logic.js, statistik/repository.js, statistik/hooks.js, projekte/repository.js, lohn/buero.js, ln/managementRepository.js, koordination/GfCockpit.jsx, lib/demoWeltRest.js und rund 20 weitere
- je 1: rund 70 weitere Dateien

Fünf Beispiele:
1. `modules/unterkunft/repository.js:2293` `UNTERKUNFT_PROBLEM_EMPFAENGER = ["unterkunft","verwaltung","einsatzleiter"]`: wer die Glocke bekommt.
2. `modules/fahrgemeinschaft/glocken.js:26-28` `FG_GLOCKEN_LESER`: Glocken-Leser je Typ.
3. `modules/audit/nachfassen.js:64` `ohneQm`: der QM wird aus den Empfängern der Nachfass-Glocke entfernt.
4. `modules/projekte/repository.js:690` `drole==="projektmanager" ? "projekte" : "ln"`: Zielansicht der Glocke.
5. `src/legacy/App.jsx:18439/18470` `["master","chefin"].forEach(...)` und `b.rolle!=="master"&&...`: Benachrichtigung „Schreibrecht geändert“.

Weitere Arten im ADRESSE-Bestand:
- `koordination/logic.js:39` `KOORD_ROLLEN` (Abteilungsliste)
- `chat/logic.js:544-553` `CHAT_ABTEILUNGEN[].rollen` (Postzustellung)
- `ln/SakraKanal.jsx:113` (Mitglieder-Chips)
- `statistik/entscheidungen.js:33` `BEREICH_DROLE`
- `notifications/ereignisse.js:1310` `KOORD_LEITUNG` (Zielansicht)
- `App.jsx:3514-3517` (Menügruppen)
- `lohn/pruefassistent.js:474-491` (verantwortlich)
- `profil-laden.js:186` (MA-Startziel)
- `App.jsx:3266` (PIN-Login „master“: Identität, kein Recht)

---

## Auffälligkeiten

- **Live-Tabelle wird umgangen** an #2, #23, #56, #57, #67, #68, #69: Die Konstante wird direkt gelesen statt über den Helfer.
- **Widersprüchliche Regeln**:
  - Ist-Zeiten freigeben: App #8 erlaubt [m,c,el], zeitbefund #39 erlaubt [lohn,c,m,lnb].
  - Anträge entscheiden: App #14-16 und antraege/logic #51 verwenden verschiedene Listen.
- **Master fehlt**: #38 `NACHTRAG_ROLLEN` [chefin] und #64 lnwVordruck [el,tl,c].
- **Totes Recht**: #53 `maskeFuer` wird nie aufgerufen.
- **Fallback „master“ für fehlendes drole**: #66, #67 (notifications).
