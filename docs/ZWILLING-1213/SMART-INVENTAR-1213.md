# Relevé des briques smart existantes (13.12.2026)

Relevé en lecture seule dans le code, tête 449f664082. Fait par recherche : à vérifier brique par brique avant tout raccordement (fichier, clé, état de la clé en prod).

## Inventory of smart, assistant and suggestion building blocks in josan-app (/home/user/wt-glocke, HEAD 449f664082)

Read-only; nothing was changed. Code comments are mostly in French and UI labels are German. Feature switches are `read_from` keys in `app_config`, read by `readFromKarte` in `src/data/backendFlag.js`. A switch is ON only with the value "ein" (smart.* and josan.*) or "an" (most others). If the key is missing, the feature is AUS (off).

### A. The cross-cutting layer: "SMART" and the 7 dimensions (`src/lib/smart/dimensionen.js`)
The 7 dimensions are defined in code: **Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar**. Each rule in the shared decision queue (the "Entscheidungs-File") belongs to exactly one dimension.

| UI label / internal | Main file | What it does (inputs → output) | Kind | Who | Switch |
|---|---|---|---|---|---|
| Josan-Knopf + Tiroir (button and side drawer) | modules/smart/components/JosanKnopf.jsx, JosanTiroir.jsx, lib/smart/tiroir.js | Fixed button on every screen. Its badge counts the queue entries for that screen and opens the assistant with the screen's context | answers | all office profiles; Mitarbeiter (MA) via maPastille | smart.ma_pastille (MA badge) |
| "Josan denkt mit" band / Beifahrer | lib/smart/beifahrer.js, beifahrerPlan.js, beifahrerMitarbeiter.js, modules/smart/bandSieben.js | Kompass + Erfahrung + plan facts → 1–3 sentences per screen, each tagged with its dimension | suggests/warns | 15 office profiles + MA | smart.band_sieben |
| Lage (landing screen) | lib/smart/lage.js, modules/smart/components/Lage.jsx, LageMitarbeiter.jsx, LageKetten.jsx, LageZiele.jsx | Per profile: Kompass, 3 horizons (heute/Woche/Monat), counts per dimension, running chains, goals | warns/measures | every profile (MA inside the "Heute" tab) | smart.ziele_44 (UI) |
| Morgen / Abend in the Lage | modules/smart/morgenAbend.js, lib/assistent/morgen.js, abend.js | Morning: what to read first, per profile (16 posts). Evening: done / open / tomorrow | suggests | office profiles | smart.morgen_abend |
| Kompass (Entscheidungs-File) | lib/entscheidungen.js (~36 rules), lib/kompass.js | Sources → one deterministic fact `<regel>:<key>` with owner, deadline and closing condition → per-profile task list. Supports "Später" / "Nicht so" | warns | each profile gets what it can solve | — (always on) |
| Vorschau | lib/vorschauAblauf.js, lib/vorschau/{fuhrpark,material,lohn}.js, lib/smart/vorschauMitarbeiter.js | Expiring documents / TÜV / Führerschein / material → affected Schichten, 1–365 day horizon | warns | Verwaltung; MA sees own items | — |
| Bedarfsprognose | lib/bedarfsprognose.js | Confirmed need vs mobilisable capacity → deficit per KW and function | simulates | dispo | — |
| Verbunden | lib/smart/verbunden.js, components/VerbundenPanel.jsx, VerbundenKnopf.jsx | For 8 objects (person, Baustelle, Schicht, LN, Fahrzeug, Monat, Dossier, Dokument) → everything linked to it | answers | per read rights | smart.verbunden_alle |
| Dossier (Entscheidungsdossier) | lib/smart/dossier.js, dossierBestand.js, modules/smart/dossierRepository.js, DossierSchirm.jsx | Event/fact → lasting decision dossier (open / deferred / done), linked to its chain | executes (record) | office | schreib_zeile.dossiers |
| Herkunft "Warum?" | lib/smart/herkunft.js, components/Herkunft.jsx, modules/assistent/woher.js | Every number → its table, date and filter | answers | all | josan.woher |
| Bilanz "Was hat Josan diese Woche verhindert?" | lib/smart/bilanz.js, bilanzWoche.js, modules/smart/bilanzRepository.js (`state:smart-bilanz`) | Weekly snapshots of the queue → what was prevented | measures | master, chefin, teamleiter, qm | smart:bilanz_luecke |
| Katalog "Was kann ich dich fragen?" | lib/smart/katalog.js, KatalogSchirm.jsx | List of the questions and orders available per profile | answers | all | — |
| Wörterbuch der Maison | lib/smart/woerterbuch.js, woerterbuchRepository.js | Word corrections: anyone proposes, only the Administrator accepts (SQL gate) | learns | all / Admin | — |
| Radar (dimension) | modules/smart/radarRepository.js, lib/audit/probe.js | Last Audit-Probe per site stored on the server → Lage | measures | QM/GF | — |
| Relais (Staffelstab) | lib/assistent/staffelstab.js, modules/smart/relaisRepository.js | A refusal for lack of rights → hand-over to the competent profile, visible in that profile's Lage | executes (route) | between profiles | — |
| Tagesvers | modules/smart/tagesvers.js | A short daily verse of encouragement (Losung style); pure, no network | — | all | — |
| Startseite / startTag | lib/smart/startseite.js, startTag.js | Home page that says "what is really happening today" | answers | all | — |

### B. The Josan-Assistent (`src/modules/assistent` + `src/lib/assistent`)

| UI label / internal | Main file | What it does (inputs → output) | Kind | Who | Switch |
|---|---|---|---|---|---|
| "Frage an Josan" (Faktenraum) | lib/assistent/faktenraum.js, grammatik.js, lesart.js, formulierung.js, components/AssistentFrage.jsx | Free sentence in 6 languages → fixed families (wer_kann, ln_vorbereiten, was_fehlt, tageslage, abweichungen) → deterministic answer with sources and limits | answers | all 16 profiles | — |
| Fachfragen | lib/assistent/fachfragen.js, vergleichen.js, simulieren.js, anomalien.js, prozeduren.js | Compare two periods or sites; simulate ("what if" on the plan); name an anomaly in a series; step-by-step procedures (e.g. Monatsabschluss) | answers/simulates | office | — |
| Handbuch "Wie mache ich…?" | lib/assistent/handbuch.js (+ generated index) | Cites the matching section of docs/handbuch; never writes its own instructions | answers | all | josan.deutsch_zuerst |
| KI reformulation | modules/assistent/ki.js, kiFluss.js, lib/ki/kiVertrag.js, pseudonym.js, edge function `assistent-ki` (Cloudflare Workers AI) | A sentence the local engine does not understand is pseudonymised → AI rewrites it as a house sentence → "Verstanden als: …". The AI never answers or writes itself | answers | toggle needs right `sonder.josan_ki` | smart.kein_modell, smart.ki_knopf |
| Aufträge (orders) | lib/assistent/auftragKatalog.js, auftragLauf.js, auftragAusSatz.js, auftraege.js, AuftragKarte.jsx, AuftraegeListe.jsx | 18 orders (list below). Three levels: zeigen / vorbereiten / ausführen. Nothing runs without a "Ja"; actions are traced and reversible where possible | executes | per rights | — |
| Write into the plan | lib/assistent/planTuer.js, planZurueck.js, modules/assistent/handeln.js, handelnTueren.js, planBestaetigt.js | Writes a Schicht through the host's gate. ArbZG check before writing. "Ausgeführt" only after the server confirms. Undo available | executes | dispo | josan.handeln, josan.arbzg_tor |
| Dauerauftrag (standing order) | lib/assistent/dauerauftraege.js, modules/assistent/dauerauftragServer.js, VorbereitungenServer.jsx | Recurring order, e.g. "Freitag 15 Uhr LN vorbereiten". Server pg_cron (every 15 min) creates a preparation "wartet auf Ja" | executes (prepared) | office | smart.dauerauftrag_server |
| Veille (watches) | lib/assistent/veille.js, gedaechtnisRepository.js | "Sag mir, wenn …" → notification bell when it happens | warns | all | — |
| Josan warnt vor | modules/assistent/vorwarnen.js, vorwarnQuellen.js, bandVorwarnen.js, JosanVorwarnung.jsx | Watches + anomalies + audit indicators + ArbZG deviations → sentences in the Lage and the band of the profile that must act | warns | profile in charge | josan.vorwarnen |
| Zuständig | modules/assistent/zustaendig.js, lib/zustaendigkeit.js | Responsibility matrix decides who receives a reminder or hand-over; "niemand zuständig" is shown as a gap | routes | — | josan.zustaendig |
| Lernen (learning from "no") | lib/assistent/rueckmeldung.js, modules/assistent/lernenRepository.js | "War das hilfreich? Ja/Nein" stored on the device, and on the account when the switch is on | learns | all | josan.lernen |
| Dimensionen in the answer | modules/assistent/dimensionen.js, AntwortDimensionen.jsx | Answer + Vorschau / Erfahrung / Verbunden shown under it | answers | office | josan.dimensionen |
| Heute tab / MA Josan | lib/assistent/heute.js, HeuteReiter.jsx, modules/assistent/maHeute.js | Morning briefing, evening report, standing orders; full Josan for the MA | answers | MA + office | josan.ma_heute |
| Stimme (voice) | modules/assistent/stimme.js | Browser SpeechRecognition (dictation) + speech synthesis (reading answers aloud) | — | all (if the browser supports it) | — |
| Gedächtnis (memory) | lib/assistent/gedaechtnis.js, modules/smart/gedaechtnisRepository.js | History, favourites, watches; on the device, or on the account (G8) | — | all | — |
| Verfügbarkeit fragen | lib/assistent/verfuegbarkeitAntwort.js | Asks a MA by notification whether they are available; the reply is routed back | executes | dispo → MA | assistent:verfuegbarkeit_fenster_1130 |

**Order catalogue (18 ids):** plan-schreiben, ersatz-suchen, verfuegbarkeit-fragen, ln-vorbereiten, monat-pruefen, erinnern, nachricht-senden, aufgabe-zuweisen, veille-setzen, oeffnen, krank-melden, urlaub-beantragen, tankbeleg-hochladen, material-anfragen, fahrzeug-zuweisen, fahrgemeinschaft-zusammenstellen, unterkunft-buchen, nachtrag-anlegen.

### C. Planungsassistent and Disposition (`src/modules/einsatzsteuerung`, `src/lib/planung`)

| UI label / internal | Main file | What it does (inputs → output) | Kind | Who | Switch |
|---|---|---|---|---|---|
| Planungsassistent panel (tabs Zu tun / Vorschlag / Einstellungen) | components/PlanungsPanel.jsx, lib/planung/wochenVorschlag.js, zuTunGruppen.js, einstellungen.js | Week + availability + documents + distances → draft plan with reasons | suggests | Disposition / Einsatzleitung | — |
| Candidate ranking (AssistentPanel) | lib/planungsAssistent.js, planungsErklaerung.js, planungsVorschlaege.js, planungsstil.js, AssistentPanel.jsx | Ranks candidates (available / willing, good rating, cheaper, balanced load) and explains why. Learns the planner's style | suggests/learns | dispo | — |
| Strategie (ordering choice) | einsatzsteuerung/logic.js STRATEGIE_LABEL | Ausgewogen, Zuerst wer sich gemeldet hat, Zuerst die erfahrensten, Zuerst die günstigsten Stundensätze, Gleichmäßig verteilen, Den bestehenden Plan möglichst wenig ändern, Eigene Gewichtung | — | dispo | — |
| Ersatz vorschlagen / Was wäre wenn / Vergleich | lib/planung/wochenLots.js, PlanungsVergleich.jsx | Replacement with its cost; two variants side by side; fairness bar; remove a person or add a Schicht without writing anything | simulates | dispo | — |
| Plan by sentence | lib/planung/planSatz.js, satzPost.js | "Plane Hanau am Montag, 22 bis 6, eine SA und zwei SI" → the same draft, typed or via Josan | executes (draft) | dispo | — |
| Diese Woche prüfen (Zwilling) | wochePruefen.js, WochePruefen.jsx, zwillingBlase.js | On click, the Zwilling judges the open posts of the week | simulates | dispo | smart.zwilling_woche |
| Kontingent nach Vertrag | lib/planung/vertragsKontingent.js, KontingentPanel.jsx | Contract quota per week → over-quota warning; Freigabe for the week | warns | dispo, with right sonder.vertrag_kontingent_freigabe | planung:vertrag_kontingent_1119 / _durchgehend_1120 |
| Sollbesetzung / ArbZG / protection of confirmed Schicht | lib/sollBesetzung.js, sollZuTun.js, lib/arbzgSchreiben.js, lib/planung/bestaetigteSchichtSchutz.js | Missing function → red Schicht and an entry in "Zu tun". ArbZG check refuses the write. A confirmed Schicht is never removed silently | warns | dispo | planung:arbzg_streng |
| Impakt / Konsequenzen | lib/impakt.js, konsequenzen.js | Consequences of a change, before or right after saving | warns | — | — |

### D. Chains, Zwilling, Erfahrung, Radar and Pflichten

| UI label / internal | Main file | What it does (inputs → output) | Kind | Who | Switch |
|---|---|---|---|---|---|
| Ketten (Handlungsketten) | lib/ketten/kette.js, repository.js (`state:ketten`); chain files abwesenheit+planErsatz, neuerAuftrag, baustellenende, aufnahme, auditProbe | One "Ja" → controlled steps with guards; Abbrechen / Schritt wiederholen | executes | Einsatzleitung, office | — |
| Ersatz vorbereiten / simulation / Ersatz abgelehnt | modules/ketten/components/ErsatzVorbereiten.jsx, ErsatzSimulation.jsx, ErsatzAbgelehnt.jsx | Absence → 6-step replacement chain, simulated ("n Konflikte") before the Ja; on refusal, the next candidate | simulates/executes | EL | ketten:ersatz_abgelehnt_1130 |
| Erneuerung | lib/ketten/erneuerung.js, ErneuerungVorschlaege.jsx | An expiry proposes its renewal chain | suggests | Verwaltung | — |
| Kette → Kompass | lib/ketten/ketteKompass.js | Chain steps become Kompass tasks (rule kette_schritt_wartet) | — | — | — |
| Machbarkeit prüfen (Zwilling S7) | lib/zwilling/machbarkeit.js, variante.js, projekte/components/MachbarkeitPanel.jsx | New Auftrag → can we staff it? Variants are recorded | simulates | GF, PM | — |
| Erfahrung (Erfahrungsgedächtnis) | lib/erfahrung/lehren.js, lesen.js, statistik.js (`state:lehren`), ErfahrungAbschnitt.jsx, festhalten.js, verbundenLehren.js | Lessons from Material / LN / Unterkunft → resurface during preparation with statistics ("4 of 6 comparable…") | learns | office | — |
| Audit-Probe / Compliance-Radar | lib/audit/probe.js, kennzahlen.js, nichtkonformitaeten.js, auditMappe.js | Six points examined per site, gaps listed, closed loop; DB audit folder | measures | QM, GF | — |
| QM Nachfassen / Parcours | modules/audit/nachfassen.js, parcours.js, qmLage.js | QM points things out without ordering; guided audit | warns | QM | audit:parcours_gefuehrt |
| Pflichten-Deckung | lib/pflichten/registre.js, deckung.js, PflichtenDeckung.jsx | Register of obligations → coverage (7 possible results) | warns | — | — |
| Sentinelle | lib/sentinelle.js | Checks invariants while the app runs and reports them itself | measures | — | — |
| Kennzahlen-Schirm | modules/kennzahlenSchirm | Indicators + responsibility matrix, read-only | measures | chefin, master | audit:kennzahlen_schirm |
| Cockpit Metier | modules/cockpitMetier | Read-only tiles under the Lage | measures | Lohn, Verwaltung, LN, Material | cockpit:metier |

### E. The server-side process network ("Josan-Netz") and its Zwilling (Tagesbericht module; concept docs/KONZEPT-JOSAN-NETZ-2026-11-28.md)
The basic model is: fact → Signal → Funktion (who carries it that day) → Aufgabe → Ablauf (48 template processes + 81 code chains).

| UI label / internal | Main file | What it does (inputs → output) | Kind | Who | Switch |
|---|---|---|---|---|---|
| Signal-Register / Verdrahtung / Katalog | lib/zwilling/signalRegister.js, verdrahtungKern.js, katalog.js, katalogFusion.js, signalEinmal.js | One fact = one signal that rings once per person; templates merged with code chains | — | — | zwilling:kette_fusion_1204 |
| Vorschläge des Netzes | lib/zwilling/netzLauf.js, edge function `netz-vorschlaege`, NetzVorschlaege.jsx | Server reads the situation → proposals (start an Ablauf). The GF clicks to accept | suggests | Leitung decides, Büro reads | tagesbericht:netz |
| Automation level 0–3 / "Alles auf Stufe 3 außer Lohn" / Pause | stufe3Vorschlag.js, pauseFragt.js | Levels: 0 Aus, 1 Vorschlagen, 2 Auto mit Einspruch, 3 Auto | executes | Leitung | netz:stufe3_vorschlag_1204, netz:pause_fragt_1204 |
| Steuerung + Einstellung testen (Rejeu) | netzSteuerung.js, rejeuReglage.js, rejeuGlobal.js, lib/zwilling/reglerSimulation*.js, modules/zwillingRechner (web workers) | Replays the last 4 real weeks (`netz_zwilling_verlauf`, pseudonymised) with the current and the new setting → shows the difference | simulates | Leitung | zwilling:steuerung_1201, zwilling:rejeu_reglage_1203, zwilling:rejeu_global_1204 |
| Was wäre, wenn? | wasWaere.js, wasWaereKomplett.js | What-if card in the Netz cockpit | simulates | Leitung | zwilling:was_waere_1203 |
| Das Netz lernt | zwillingLernen.js, zwillingEntwurf.js | Median delays, escalation levels, movable steps → drafts handed to the Rejeu. Never applied automatically | learns | Leitung | zwilling:lernen_1203 |
| Entlastung Einsatzleitung / Mein Teil des Netzes | entlastung.js, qvLesen.js | Which Einsatzleitung steps could move to another function (simulated) | simulates | Leitung / Büro | zwilling:qv2_entlastung_1203 |
| Messung (`netz_messung`) | netzMessung.js | Server measurements → plain sentences on the cockpit card | measures | Leitung | zwilling:messung_1203 |
| Leitstand / Cockpit / Profil-Verteilung / Verteilung | netzLeitstand.js, netzCockpit.js, profilVerteilung.js, zwillingVerteilung.js | Control post filtered by the server per profile | measures | GF / EL / Abteilungen | zwilling:leitstand_1201, netz:cockpit_1202, netz:profil_verteilung_1207, zwilling:verteilung_1204 |
| Signal-Regler / Kanal / Eskalation / Funktion / Schritt-Steuerung | signalRegler.js, signalKanal.js, eskalationKette.js, funktionRegler.js, schrittSteuerung.js | Thresholds, channel (glocke / digest / still), escalation (Erinnerung → Vertretung → Leitung → GF) | — | Leitung | zwilling:*_1204, netz:signal_kanal_1204 |
| Mein digitaler Zwilling (+ Fokus, Premium) | MeinZwilling.jsx, meinZwillingFokus.js | The logged-in person's part of the network, by their functions of the day | answers | every office person | zwilling:mein_zwilling_1205, zwilling:mein_fokus_1208 |
| Zwilling MA (Mein Stand) | modules/zwillingMa/* | Extended twin of one MA: chain module → MA, built from existing caches | answers | the MA (self); personnel list | zwilling:ma_erweitert_1208 (delivered ON) |
| Tagesbericht Josan (evening) / Lernen / Ziele / Zielgespräch / Fristen / Diktat | josan.js, JosanAbendKarte.jsx, lernen.js, ziele.js, zielgespraech.js, fristen.js, diktat.js | Evening proposal "In den Tagesbericht"; recurring texts → proposed fixed tasks; goals with no scoring; recurring deadlines; dictation on the device only | suggests/learns | Büro / Leitung | tagesbericht:josan, tagesbericht:lernen, tagesbericht:ziele, tagesbericht:diktat |

### F. Assistants inside business modules

| UI label / internal | Main file | What it does (inputs → output) | Kind | Who | Switch |
|---|---|---|---|---|---|
| Lohn-Prüfassistent | modules/lohn/pruefassistent.js, components/PruefassistentPanel.jsx | Shows only anomalies (~18 cause types, e.g. unconfirmed Schicht, double hours, over contract, open advance, fuel deduction pending), each with the responsible role. Never corrects a figure | warns | Lohn-Manager | lohn:pruef_vorschuss_faellig, lohn:pruefassistent_mineurs |
| Lohn Klärung / Plausibilität / Vormonatsvergleich | modules/lohn/klaerung.js, bueroPlausi.js, vormonatVergleich.js | List of cases to clarify with the EL; plausibility checks before money moves; comparison with the previous month | warns | Lohn | — |
| Fahrgemeinschaft Vorschläge / Szenarien / Nicht optimiert | fahrgemeinschaft/logic.js, szenarien.js, indikator.js, FgVorschlaege.jsx | Carpool proposals (detour, saving); scenarios A–D; trips not optimised; a person validates with a mandatory reason | suggests | Einsatzplanung + Fuhrpark | — |
| Unterkunft-Entscheidung / Tankgeld oder Unterkunft / automatic Prüfung | unterkunft/entscheidung.js, tankgeld.js, pruefung.js, neubewertung.js, planBedarf.js, erfahrung.js | Need, economy and urgency explained; accommodation vs fuel money; automatic check; need taken from the plan; memory of good lodgings | suggests/learns | Unterkunft-Manager | unterkunft plan keys |
| Kraftstoff | plausibilitaet.js, verbrauchSchaetzung.js, wochenPrognose.js, schaetzLauf.js (+ edge ks-schaetz-waechter), doppelbeleg.js, zuordnungVorwahl.js, ocr.js | Plausibility score; weekly consumption estimate and forecast; server alarm; duplicate receipts; pre-selected assignment; OCR | warns/suggests | Kraftstoff-Manager | — |
| Kraftstoff → Lexoffice | lexofficeStatus.js, lexofficeTab1212.js, edge lexoffice-tankbeleg | Sending to Lexoffice only after human Freigabe | executes | KS-Manager, GF, Admin, Lohnbuchhaltung | kraftstoff:lexoffice_status_1201 |
| Statistik Kosten-Zuordnung-Vorschlag / Befunde / Entscheidungscenter | statistik/logic.js, befunde.js, entscheidungen.js (`state:statistik_entscheidungen`) | Cost → proposed site → accept/refuse; findings (confirmed cause vs hypothesis); decisions tracked to measured effect | suggests/measures | Statistiker, GF | — |
| Notation (rating proposal) | notation/logic.js, StellungnahmeBereich.jsx (VorschlagZeile) | Reliability rating from confirmation rate and punctuality → proposed rating change to accept or refuse | suggests | office | — |
| LN-Abruf-Vorschlag | lib/lv/lnAbrufTabelle.js, AbrufVorschlaege.jsx | LN freigegeben → proposed Abruf | suggests | Projekte | projekte:ln_abruf_vorschlag_1204 |
| Soll aus LV-Gruppen | projekte/sollLvGruppen1212.js, SollLvMatrix.jsx | Soll / price / Ist grid per function from the LV groups | measures | Projekte | projekte:soll_lv_gruppen_1212 |
| LV-Wächter / Alarm-Zentrale | LvWaechter.jsx, alarmZentrale.js | Budget at 25 % → alarm | warns | PM | — |
| Projektierung (Sicherungsplan einlesen) | siplaLesen.js, betraLesen.js, besetzungVorschlag.js, lageplanAuto.js, pruefungen.js, heuteZuTun.js, PlanungAusSipla.jsx | SiPla PDF → lines (deterministic) → staffing proposal, automatic placement on the Lageplan, checks | suggests | Projektierung | — |
| Projektierung KI-Hilfe | kiHilfe.js | Optional AI help | — | — | `haus.ki`, off by default |
| LN-Prüfscore | ln/pruefscore.js, LnPruefPanel.jsx | LN vs plan / execution → only the deviations, priority, extra revenue potential | warns | LN-Management | — |
| LN Postfach-Radar | ln/postfachRadar.js | Expected LNs that have not arrived | warns | LN | — |
| LN Vorbereitung | LnwVorbereitung.jsx, lib/lnPapier.js | Prepares LN on request only | executes | LN | ln:vorbereitet_nur_auf_wunsch |
| LN-Versand (E-Mail, scheduled automatic sending) | projekte/lnVersand/* (Zeitplan, Vorschau), edge ln-mail | Automatic sending on a schedule (default weekly, Monday 08:00) plus full preview | executes | lnb, chefin, master | ln:mail_ms_1203, ln:versand_vorschau_voll_1212 |
| Material Nachbestell-Radar / Vorschläge des Radars / Wächter | material/logic.js nachbestellRadar, bestandslage.js, MaterialVorschlaege.jsx, MaterialWaechter.jsx, LagerWarnung.jsx | Stock below minimum, returns due, need from history; a person accepts or refuses | suggests/warns | Material, Einsatzplaner | — |
| Notifications | modules/notifications/ereignisse.js, waechterUhr.js, glockeNoetig.js, push.js | Plan events → notification bell / push; browser and server watchers; filtering for GF/TL/Admin | warns | all | — |
| Suche, Diagnose, Tutorial | modules/suche, lib/globalSuche.js; modules/diagnose; modules/tutorial + lib/tutorial | Search per module and global; system health (Admin only); integrated tutorial with a practice world | answers/measures | all / Admin | — |

### 1. Which blocks talk to each other, and which are isolated
- **Connected through `lib/entscheidungen.js` (the Entscheidungs-File):** it is the hub. It feeds Kompass, band, Lage, Tiroir badge, Bilanz, Vorwarnen, Dossier, Vorschau, Radar and Ketten (`kette_schritt_wartet`).
- **Other shared stores:**
  - `app_state` keys: `state:ketten`, `state:lehren`, `state:dossiers`, `state:smart-bilanz`, `state:koordination`.
  - Josan reads/acts on Planungsassistent, Erfahrung, Ketten and Relais via Staffelstab, auftragLauf and `satzPost`.
  - The Zwilling MA view reuses the TanStack caches of the other screens.
- **Netz/Tagesbericht:** a second, separate server-side world (`tagesbericht_*`, `netz_*` tables). Its signal register derives from the Entscheidungs-File rules and VORRAT_STANDARD.
- **Largely isolated (pure modules with their own panels):**
  - Lohn-Prüfassistent (it only reaches Kompass through rules such as `lohn_ist_abweichung`).
  - Fahrgemeinschaft, Kraftstoff plausibility, Statistik Entscheidungscenter, Notation.
  - Projektierung, LN-Prüfscore, Tutorial, Diagnose.
- **Gaps PLAN-SMART-1112 itself names:** Machbarkeit does not read Erfahrung; Ketten do not read lessons; the Radar score is not in the Lage.

### 2. Common event log / shared state
There is no single event bus. What exists:
- (a) **The Entscheidungs-File** as shared state. It is recomputed in the browser; facts have deterministic ids.
- (b) **`lib/verlauf.js`**, the universal trace of operations.
- (c) **The notification bell** (`glocke_senden`) as the common channel.
- (d) **Server-side `netz_zwilling_verlauf`** (pseudonymised history, replayed by the Zwilling) plus `tagesbericht_netz_lage`.
- (e) **`app_config` `read_from`** as the shared switch map.

### 3. What the Josan-Assistent can do today
- **Ask:** deterministic Faktenraum and grammar, 6 languages, sources via "Woher?"; compare, simulate, anomalies, procedures; manual citations.
- **AI fallback:** the AI only rewrites the question (Cloudflare Workers AI, pseudonymised). It can be switched off with `smart.kein_modell`.
- **Act:** 18 orders; "vorbereiten" and "ausführen" need a "Ja". It can write a Schicht into the plan (ArbZG gate, server confirmation, undo), hand work to another profile, set watches, ask a MA about availability.
- **Standing orders (Dauerauftrag):** yes; the server prepares them every 15 min and they wait for a Ja each time.
- **Voice:** yes, browser dictation and read-aloud.
- **Other:** morning/evening report, feedback learning, history and favourites.

### 4. Contents of the Smart module, one line each
- **Lage:** per-profile landing screen (Kompass, horizons, dimension counts, chains, goals).
- **Bilanz:** weekly snapshot of "what Josan prevented" (`state:smart-bilanz`), for master/chefin/teamleiter/qm.
- **Dossier:** a decision folder that lasts, opened from a fact, in 3 stacks (offen / aufgeschoben / erledigt).
- **Gedächtnis:** history, favourites and watches stored on the account.
- **Radar:** last Audit-Probe per site stored on the server.
- **Relais:** hand-over to the competent profile, shown in its Lage.
- **Wörterbuch:** house vocabulary corrections, accepted only by the Admin.
- **Tagesvers:** daily verse of encouragement.
- **Morgen/Abend:** "where to start" in the morning and the evening report in the Lage.
- **Band (bandSieben):** 1–3 sentences from any of the 7 dimensions.
- **Verbunden:** everything linked to one of 8 objects.
- **Katalog:** list of everything you can ask Josan.
- **Herkunft:** where a number comes from.
- **KiSchalter:** AI on/off button for the management.
- **maPastille:** the badge on the MA's Josan button.
- **auftragRepository:** order book and "Später" items on the server.

### 5. The Planungsassistent, step by step
1. **Zu tun** lists what the week needs, grouped: open posts, short rest, expired documents, absences, missing Sollbesetzung, missing addresses.
2. Click **"Woche / Tag / Schicht vorschlagen"**. It fills each open post with the best candidate the gate allows, using the active strategy and taking its own earlier picks into account.
3. The result is a **draft shown as a diff**, with reasons in sentences and the next 3 candidates. Posts it could not fill state the cause.
4. Each line can be accepted, refused or replaced. **"Alle übernehmen"** writes the accepted lines through the host gate with a trace. **"Vorschlag zurücknehmen"** undoes them.
5. **Conflicts and comparison:** Ersatz vorschlagen with cost; men freed by a cancelled Schicht are proposed elsewhere; Vergleich of two strategies and a fairness bar; Was-wäre-wenn; Zwilling "Diese Woche prüfen".
6. **Einstellungen:** strategy and missing data (addresses, availability) to complete. A relay to another profile is possible. It can also be driven by a sentence via Josan.

### 6. What the Lohn assistant is (feature only, no data)
"Lohn-Prüfassistent" (labelled as Josan's hand in payroll). Before the month is closed, it runs anomaly rules over the month's payroll inputs and shows only the hits. Each hit names the cause type and the responsible role (Einsatzleiter, Verwaltung, Lohn, Kraftstoff, Chefin). It never corrects a value. Alongside it sit the Klärung list (cases to resolve with the EL), plausibility checks before money moves, and the comparison with the previous month.

Key reference docs: `docs/PLAN-SMART-1112.md` §1 has a state-of-the-art audit per dimension (done / missing / weak), and `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` §3–§10 describes the network and twin model. `docs/AUTOPILOT` is a work-log folder and contains no part names.
