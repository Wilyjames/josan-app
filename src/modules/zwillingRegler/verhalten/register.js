// ============================================================
//  Z1 · fix 5 (13.12.2026) — LE REGISTRE DES COMPORTEMENTS DU CHAPITRE 6 : ce qui est CODÉ, et où.
//
//  Audit A, point 7 : la bande affichait sur chaque écran la phrase du chapitre 6 (modulKarte.js) comme un fait, alors
//  qu'aucun comportement promis n'était codé. Règle d'ici : une phrase n'est « fait » que si CHACUN des comportements
//  qu'elle annonce est codé ET monté sur cet écran ET que sa clé est allumée. Sinon la bande la marque « geplant ».
//
//   · `band`   : la phrase décrit seulement ce que la bande fait déjà sous zwilling:modul_band_1213 (écrans de paie :
//                « nur der Fortschritt ») — fait dès que la bande est là ;
//   · un autre id : un comportement sous zwilling:modul_verhalten_1213 ; `codiert: true` seulement quand son code est
//                livré et monté sur les écrans listés (le banc modul-verhalten-1213 le vérifie fichier par fichier).
// ============================================================
import { modulVerhaltenAn } from "./schalter.js";
import { leitstandAn } from "../leitstand/schalter.js"; import { verhaltenRestAn, VERHALTEN_REST_SCHALTER } from "./speicherRueckweg.js"; import { schalterAn as impaktFlag } from "../../../data/backendFlag.js"; const IMPAKT_VOR_SPEICHERN_SCHALTER = "concept:impakt_vor_speichern_1214"; const impaktVorSpeichernAn = () => { try { return impaktFlag(IMPAKT_VOR_SPEICHERN_SCHALTER) === true; } catch { return false; } };   /* #202 l.34 : la clé de vorSpeichern/WirkungVorab.jsx, lue ici sans importer le .jsx (scripts node) */

export const VERHALTEN = Object.freeze({
  band: Object.freeze({ codiert: true, ohneSchalter: true, text: "Was die Bande selbst zeigt" }),
  // Planung — dans l'ordre de la chaîne
  bestaetigung_risiko: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/bestaetigungRisiko.js", montiert: ["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"], text: "Bestätigungen mit Risiko zuerst, nach den Antwortgewohnheiten; Schichten bis Montag ohne Zusage gemeldet" }),
  durchfuehrung_abgleich: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planIstAbgleich.js", montiert: ["src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx"], text: "Nur Widersprüche zwischen Plan und Ist; Übereinstimmendes gesammelt zur Feststellung" }),
  bestaetigung_erinnerung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/erinnerungZeitpunkt.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Erinnerung zum richtigen Zeitpunkt, nach der gewohnten Antwortzeit jeder Person" }),
  ln_vorbereitet_geprueft: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/lnZwilling.js", montiert: ["src/modules/ln/components/LnPruefPanel.jsx"], text: "LN aus Plan und Durchführung vorbereitet, vor dem Versand geprüft (Auftragsnummer, Funktionen, Unterschrift), Rücklauf vorhergesagt, Nachfassen zum richtigen Zeitpunkt" }),
  ln_postfach_erwartet: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/lnZwilling.js", montiert: ["src/modules/dateien/components/BaustellenPostfach.jsx"], text: "Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen" }),
  fuhrpark_plan: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/fuhrparkZwilling.js", montiert: ["src/modules/fuhrpark/components/FuhrparkBereich.jsx"], text: "Fahrzeug aus dem Plan vorgeschlagen; TÜV, Führerschein und Versicherung gegen die künftigen Schichten; ein offener Schaden macht das Fahrzeug unverfügbar und ordnet die Fahrten neu" }),
  unterkunft_plan: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/unterkunftZwilling.js", montiert: ["src/modules/unterkunft/components/UnterkunftBereich.jsx"], text: "Buchungen gegen den Plan, bezahltes leeres Bett und Kapazität gemeldet; Unterkunft oder Tankgeld bleibt der Vergleich des Schirms" }),
  fahrgemeinschaft_plan: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js", montiert: ["src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"], text: "Gruppen bei jeder Planänderung und jeder Absage neu gerechnet, die übrigen Mitfahrer genannt, bester Kompromiss der Kilometer" }),
  material_bestand: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/materialZwilling.js", montiert: ["src/modules/material/components/MaterialModulKopf.jsx"], text: "Bedarf aus dem Plan; Mindestbestand vorhergesagt; Rückgaben am Baustellenende ausgelöst (der Bedarf der Projektierung bleibt im Lager-Abgleich der Projektierung)" }),
  material_rueckgaben: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/materialZwilling.js", montiert: ["src/modules/material/components/MaterialVerfolgung.jsx"], text: "Rückgaben am Baustellenende ausgelöst, überfällige zuerst" }),
  projekte_huelle: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/projekteZwilling.js", montiert: ["src/modules/projekte/components/ProjekteBereich.jsx"], text: "LV-Hülle bis zum Ende vorhergesagt, Nachtrag rechtzeitig, Funktion außerhalb des LV schon beim Planen" }),
  projektierung_bedarf: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/projekteZwilling.js", montiert: ["src/modules/projektierung/components/ProjektierungBereich.jsx"], text: "Bedarf an Personen, Funktionen und Material aus dem gelesenen Sicherungsplan, gegen die Vorplanung" }),
  kraftstoff_plan: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/kraftstoffZwilling.js", montiert: ["src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", "src/modules/kraftstoff/components/KraftstoffAnfrage.jsx"], text: "Anfrage und Tankbeleg gegen die geplante Fahrt, Verbrauch gegen das Fahrzeug, geprüfte Belege gesammelt an Lexoffice — Betrag nur im Kraftstoff-Leitstand und in der eigenen Anfrage" }),
  periode_prognose: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/periodeZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Monat und Quartal: Stunden gemessen (Status der Schichten) und bis zum Ende vorhergesagt (Plan), ohne Beträge" }),
  plan_abdeckung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/appZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Abdeckung der nächsten Wochen: Bedarf aus dem Plan gegen die einsetzbaren Personen, Woche für Woche; nicht gelesene Quellen genannt" }),
  plan_wirkung_vor_speichern: Object.freeze({ get codiert() { return impaktVorSpeichernAn(); }, schalter: IMPAKT_VOR_SPEICHERN_SCHALTER, datei: "src/modules/zwillingRegler/vorSpeichern/WirkungVorab.jsx", montiert: ["src/legacy/App.jsx"], get text() { return impaktVorSpeichernAn() ? "Wirkung vor dem Speichern beim Hinzufügen einer Person (+ Mitarbeiter); andere Änderungen zeigen ihre Wirkung erst nach dem Speichern" : "Wirkung jeder Änderung vor dem Speichern (der Wochenplan speichert Zelle für Zelle, ohne Vorschau unter diesem Schalter)"; } }),
  plan_ersatz_wirkung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/ersatzNachWirkung.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Ersatz nach Wirkung gereiht: für jeden Ausfall der Woche die drei Vorschläge des Servers (Wochenlast, niemand, der an dem Tag schon eingeplant ist), ohne Namen und Motiv des Ausfalls" }),
  plan_ablauf: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Ablauf der nächsten Woche gegen sein Modell: angelegt, jede Schicht mit Person, Plan gesendet, Zusage da; verspätet nur nach einer bestehenden Frist (24 Std. nach dem Versand, Plan zwei Tage vor Wochenbeginn bestätigt), sonst „fehlt“" }),
  plan_auffaellig: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Auffälliges gegenüber der Gewohnheit: geplante Stunden je Baustelle (±50 %, mindestens 16 Std.) und je Person (50 % und 10 Std. darüber) gegen den Median der letzten 8 Wochen; ohne Gewohnheit „nicht gemessen“" }),
  antr_tausch_vorschuss: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/appZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Tausch: Qualifikation (Funktion, Nachweise am Tag), Einweisung (Pflicht des Tages, Baustelle schon gearbeitet) und Wirkung vor der Entscheidung; Vorschuss: nur das entscheidende Profil, nie ein Betrag" }),
  finanzen_wirtschaftlichkeit: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/geldZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt (Regel der Statistik, nur für Profile mit Gewinn und Marge)" }),
  bilanz_verhindert: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/appZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Verhindert = Fall der Momentaufnahme, mit Geste im Verlauf vor Schichtbeginn geschlossen; Stunden der Schicht im Plan; ohne Momentaufnahme oder Verlauf „nicht gemessen“" }),
  cockpit_stundenkette: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/leitungZwilling.js", montiert: ["src/modules/zwillingRegler/f5bAppHosts.js"], text: "Die Kette der Stunde dieser Woche und ihre Ausnahmen; Ersatz nach Wirkung für die Ausfälle" }),
  nk_wirksamkeit: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/qmZwilling.js", montiert: ["src/modules/audit/components/NkRegister.jsx"], text: "Wirksamkeit gemessen: nach der gemeldeten Maßnahme wird geprüft, ob dieselbe Abweichung am selben Objekt wiedergekommen ist" }),
  mappe_ursache: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/qmZwilling.js", montiert: ["src/modules/audit/components/AuditMappe.jsx"], text: "Jede Abweichung der Mappe mit ihrer Ursache (fünf Warum) und dem Glied „Abweichungen“ ihrer Nachweiskette" }),
  kontrolle_risiko: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/qmZwilling.js", montiert: ["src/modules/audit/components/QmUebersicht.jsx", "src/modules/koordination/components/TeamleiterBereich.jsx"], text: "Baustellen nach gemessenem Risiko gereiht (Abweichung hoch, wiedergekommen, rote Fakten, offene Abweichungen, orange Fakten): Kontrolle zuerst dort" }),
  aufgabe_abweichung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/qmZwilling.js", montiert: ["src/modules/koordination/components/TeamleiterBereich.jsx"], text: "Abweichung ohne Aufgabe vorgeschlagen; Aufgabe zur Abnahme vorgeschlagen, wenn ihr Fakt verschwunden ist und die Quelle geantwortet hat" }),
  aufgaben_wirkung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/qmZwilling.js", montiert: ["src/modules/koordination/components/TeamleiterBereich.jsx"], text: "Offene Aufgaben nach der Wirkung ihrer Abweichung gereiht, dann nach Frist; Aufgabe ohne Objekt genannt" }),
  verlauf_gedaechtnis: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/gedaechtnisZwilling.js", montiert: ["src/modules/verlauf/components/VerlaufView.jsx"], text: "Spur eines Objekts nachspielen, Einträge ohne Urheber belegen, Löschungen mit dem Rückweg über den Papierkorb" }),
  verlauf_rueckgaengig: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/rueckwegZwilling.js", montiert: ["src/modules/verlauf/components/VerlaufView.jsx"], text: "Rückgängig machen über die Tür, die das Objekt hat: Papierkorb (solange es dort liegt), Rücknahme der Entscheidung oder Vertagung — mit Rückfrage, Recht und Verlauf" }),
  speicher_rueckgaengig: Object.freeze({ get codiert() { return verhaltenRestAn(); }, schalter: VERHALTEN_REST_SCHALTER, datei: "src/modules/zwillingRegler/verhalten/speicherRueckweg.js", montiert: ["src/modules/dateien/SpeicherView.jsx"], text: "Rückgängig im Speicher: eine Freigabe ist endgültig, die App hat dafür keine Tür (der Zwilling sagt es, statt eine zu erfinden)" }),
  ziele_ist: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/zieleZwilling.js", montiert: ["src/modules/koordination/components/TeamleiterBereich.jsx"], text: "Jedes Ziel mit dem Ist seiner Abteilung im Zeitraum (Aufgaben in der Frist erledigt), gemessen, nie erfasst; ohne Kennzahl „nicht gemessen“" }),
  speicher_belege: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/gedaechtnisZwilling.js", montiert: ["src/modules/dateien/SpeicherView.jsx"], text: "Kein Beleg wird vor seiner Prüfung freigegeben; Freigabe endgültig, Nachweise bleiben" }),
  diagnose_gesundheit: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/diagnoseZwilling.js", montiert: ["src/modules/diagnose/components/DiagnoseView.jsx"], text: "Frische der Messungen, Fehler der letzten 24 Stunden, Vorhersage gegen Ist als nicht gemessen" }),
  diagnose_vorhersage: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/vorhersageZwilling.js", montiert: ["src/modules/diagnose/components/DiagnoseView.jsx"], text: "Vorhersage der Woche (Stunden aus Plan und Status) per Klick festgehalten, nach dem Sonntag gegen das gemessene Ist gelegt" }),
  msgs_anfragen_wirkung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/msgsZwilling.js", montiert: ["src/modules/mitteilungen/MsgsView.jsx"], text: "Offene Anfragen an ihrer nächsten Schicht, nach Wirkung gereiht" }),
  nachricht_aufgabe: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/aufgabenZwilling.js", montiert: ["src/modules/mitteilungen/MsgsView.jsx"], text: "Eine offene Anfrage wird auf Klick eine Aufgabe des Profils an ihrer Schicht, ohne den Text der Nachricht" }),
  meine_aufgaben_wirkung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/aufgabenZwilling.js", montiert: ["src/modules/todo/components/AufgabeSchirm.jsx"], text: "Meine Aufgaben aus einer Abweichung, an ihrem Objekt, nach Wirkung gereiht; eine Abweichung ohne Antwort ihrer Quelle bleibt nicht gemessen" }),
  berichte_ursachenkette: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/leitungZwilling.js", montiert: ["src/modules/koordination/components/GfCockpit.jsx"], text: "Kritische Berichte mit ihrer Ursachenkette bis zur blockierten Aufgabe" }),
  tagesbericht_vorbelegt: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/aufgabenZwilling.js", montiert: ["src/modules/todo/components/TodoEcke.jsx"], text: "Der Bericht des Tages wird auf Klick mit Schichten, Konstat und Leistungsnachweisen des Tages vorbelegt" }),
  tagesbericht_ist_checkin: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/TagesberichtZwilling.jsx", montiert: ["src/modules/todo/components/TodoEcke.jsx"], text: "Ist-Zeiten und Check-in des Tages im vorbelegten Bericht (gezählt je Schicht, ohne Namen; nicht gelesen = „nicht gemessen“); das Tagesbericht-Modul (A-ersatz) selbst bleibt unberührt" }),
  kosten_zuordnung_vorschlag: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/geldZwilling.js", montiert: ["src/modules/statistik/components/StatistikBereich.jsx"], text: "Kosten-Zuordnung vorgeschlagen" }),
  kosten_je_baustelle_prognose: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/geldZwilling.js", montiert: ["src/modules/statistik/components/StatistikBereich.jsx", "src/modules/verwaltung/components/VerwaltungBereich.jsx"], text: "Kosten je Baustelle, gemessen und vorhergesagt (Prognose aus Kosten je Einsatztag × geplante Einsatztage)" }),
  wirtschaftlichkeit_prognose: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/geldZwilling.js", montiert: ["src/modules/statistik/components/StatistikBereich.jsx"], text: "Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt" }),
  defizit_ursache_kette: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/geldZwilling.js", montiert: ["src/modules/statistik/components/StatistikBereich.jsx"], text: "Defizite mit ihrer Ursache in der Kette Plan → Einsatz → Kosten → Rechnung" }),
  fuhrpark_eingang_fahrzeug: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js", montiert: ["src/modules/fuhrpark/components/FuhrparkBereich.jsx"], text: "Eingänge des Fuhrparks an ihrem Fahrzeug" }),
  fuhrpark_fahrten_plan: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js", montiert: ["src/modules/fuhrpark/components/FuhrparkBereich.jsx"], text: "Fahrten gegen den Plan abgeglichen" }),
  fuhrpark_kosten_prognose: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/fuhrparkGeldZwilling.js", montiert: ["src/modules/fuhrpark/components/FuhrparkBereich.jsx"], text: "Kosten je Fahrzeug, gemessen und vorhergesagt" }),
  bestaetigung_akte_risiko: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/verwaltung/components/VerwaltungBereich.jsx"], text: "Bestätigungen der kommenden Woche, Risiko zuerst (Regel der Bestätigung); Schichten, die bis Montag nicht halten, gemeldet" }),
  urlaub_wirkung: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/verwaltung/components/VerwaltungBereich.jsx", "src/modules/zwillingRegler/f5bAppHosts.js"], text: "Zu jedem offenen Urlaubsantrag: Schichten und Stunden im Plan, mögliche Vertretungen, Optionen" }),
  stamm_nachweis_ein_austritt: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/stammdaten/StammdatenSchirm.jsx"], text: "Nachweise gegen den künftigen Plan; Eintritt mit offener Aufnahme, Austritt mit neu zu besetzenden Schichten" }),
  nachweis_gegen_plan: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/verwaltung/components/VerwaltungBereich.jsx"], text: "Jeder Nachweis gegen den Tag seiner Schicht und deren Funktion geprüft, bevor er abläuft" }),
  unterweisung_vor_schicht: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/verwaltung/components/VerwaltungBereich.jsx"], text: "Abgelaufene Unterweisung vor der Schicht rot; fehlende Pflichtthemen nicht gemessen (kein Katalog)" }),
  psa_vor_schicht: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/verwaltung/components/VerwaltungBereich.jsx"], text: "PSA-Quittung gegen den Tag der Schicht und Lager unter Mindestbestand als Bedingung vor der Schicht" }),
  vorsorge_vor_schicht: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/personalZwilling.js", montiert: ["src/modules/verwaltung/components/VerwaltungBereich.jsx"], text: "Fällige Vorsorge gegen den Tag der Schicht, nur Datum, ohne Gesundheitsangaben" }),
  dokumentation_objekt: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/alarmZwilling.js", montiert: ["src/modules/dokumentation/components/DokumentationBereich.jsx"], text: "Jede archivierte Dokumentation an ihrem Objekt (Fokus: Mitarbeiter oder Fahrzeug); ein Fokus ohne erkanntes Objekt wird gemeldet" }),
  notation_fakten: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/NotationZwilling.jsx", montiert: ["src/modules/notation/components/StellungnahmeBereich.jsx"], text: "Objektive Punkte aus erfassten Fakten vorgeschlagen (Tankbeleg fehlt seit 7 Tagen, Nachweis abgelaufen und nicht erneuert) — nur Vorschläge, die Entscheidung bleibt beim Menschen; LN-Verspätung je Person wird nicht erfasst und so gesagt" }),   // ligne 202 (13.12) : le comportement de Q2 6.V4
  dokumentation_leitfaeden: Object.freeze({ codiert: false, text: "Leitfäden an ihrem Objekt (die App führt keine Leitfäden)" }),
  datencenter_eingang_objekt: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/alarmZwilling.js", montiert: ["src/modules/datencenter/components/DatencenterView.jsx"], text: "Jedes neue Dokument an seinem Objekt (Baustelle, Schicht, Mitarbeiter, Fahrzeug) und die offene Anfrage, die es erfüllt; Schließen auf Knopfdruck" }),
  abwesenheit_ersatz: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/alarmZwilling.js", montiert: ["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"], text: "Eine gemeldete Abwesenheit (Grund nie gelesen) macht die Schichten der nächsten 14 Tage frei; Ersatz mit gleicher Funktion, frei, einsetzbar vorgeschlagen, mit gemessener Wirkung (freie Stunden, Nachweis ändert sich, Fahrt neu ordnen, Bett frei; nicht gelesen = nicht gemessen) — an den Einsatzleiter" }),
  aushang_vor_schicht: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/aushangVorSchicht.js", montiert: ["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx"], text: "Ein Aushang oder eine Unterweisung im Team-Chat ohne Lesebestätigung wird vor der Schicht (14 Tage) im Büro genannt, die Art benannt, rot unter 24 Stunden — an den Einsatzleiter; Unterweisungen gemessen über team_unterweisung_offen_buero (nur Zahl je Mitarbeiter, Recht schreiben.plan), sonst „nicht gemessen“ gesagt" }),
  listen_nach_stunden: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/listenNachStunden.js", montiert: ["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", "src/modules/ln/components/LnPostfach.jsx"], text: "Listen nach Stunden im Spiel: die Personen ohne Bestätigung nach den Stunden ihrer offenen, geänderten und abgelehnten Schichten (bei gleichen Stunden die Reihenfolge des Risikos); im LN-Postfach „zu tun“ nach den Stunden der Schichten des Nachweises (bei gleichen Stunden die Priorität)" }),
  arbeitsunfall_gf_alarm: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/alarmZwilling.js", montiert: ["src/modules/koordination/components/GfCockpit.jsx"], text: "Arbeitsunfall direkt an die Geschäftsführung: Tag und Baustelle jeder Meldung der letzten 14 Tage, ohne Gesundheitsangaben" }),
  band_handeln: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/bandHandeln.js", montiert: ["src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx"], text: "Die beste Aktion der Bande läuft selbst, wenn ihre Katalogzeile auf Stufe 3 steht (eine Hand), sie eine Schreibung des Moduls mit sicherem Rückweg hat und nie Lohn, Abwesenheit, Gesundheit, Unfall oder Übung betrifft — einmal, im Verlauf, mit Rückgängig (Schalter zwilling:band_handeln_1213)" }),   // Z1 Fähigkeit 9 (13.12) : nicht in VERHALTEN_JE_VIEW — der Satz eines Schirms ändert sich nicht
  zeitbefund_abgleich: Object.freeze({ codiert: true, datei: "src/modules/zwillingRegler/verhalten/planIstAbgleich.js", montiert: ["src/modules/zeitbefund/components/Zeiterfassung.jsx"], text: "Plan, Präsenz, Check-in per Telefon, LN, Durchführung und gemeldete Stunden abgeglichen; nur Abweichungen; Freigabe vorgeschlagen" }),
  // Leitung — HF3 annexe 5 (13.12) : le Leitstand dans le Zahlen-Cockpit ; exige AUSSI la clé du Leitstand (`mitLeitstand`)
  gf_kette: Object.freeze({ codiert: true, mitLeitstand: true, datei: "src/modules/zwillingRegler/verhalten/GfKette.jsx", montiert: ["src/modules/koordination/components/GfCockpit.jsx"], text: "Die Kette der Stunde und ihre Ausnahmen, im Zahlen-Cockpit" }),
  // WhatsApp — UNE entrée (arbitrage Z1, 13.12) : bestaetigung_erinnerung de F5b, montée par f5bAppHosts.js ; wa_erinnerung de HF3 tombe.
});

/** Les comportements que la phrase de CET écran annonce. Absent : rien de codé (phrase « geplant »). */
export const VERHALTEN_JE_VIEW = Object.freeze({
  unbest: Object.freeze(["bestaetigung_risiko"]),
  wa: Object.freeze(["bestaetigung_erinnerung"]),
  ln: Object.freeze(["ln_vorbereitet_geprueft"]),
  unterkunft: Object.freeze(["unterkunft_plan"]),
  projekte: Object.freeze(["projekte_huelle"]),
  // projektierung : pas de fiche dans etape5/modulKarte.js (module derrière projektierung:modul) — le comportement projektierung_bedarf reste au registre, monté sur son écran.
  material: Object.freeze(["material_bestand"]),
  fuel: Object.freeze(["kraftstoff_plan"]),
  dokumentation: Object.freeze(["dokumentation_objekt", "dokumentation_leitfaeden"]),
  notation: Object.freeze(["notation_fakten"]),   // ligne 202 (13.12)
  datencenter: Object.freeze(["datencenter_eingang_objekt"]),
  ziele: Object.freeze(["ziele_ist"]),
  todos: Object.freeze(["meine_aufgaben_wirkung"]),
  kosten: Object.freeze(["kosten_je_baustelle_prognose"]),
  bestaetigungen: Object.freeze(["bestaetigung_akte_risiko"]),
  urlaubverw: Object.freeze(["urlaub_wirkung"]),
  abwesenheiten: Object.freeze(["urlaub_wirkung"]),   // ligne 202 ④ (13.12) : même panneau, App.jsx l.5839 (couche Z1L202) ; AbwesenheitenView intouché
  stamm: Object.freeze(["stamm_nachweis_ein_austritt"]),
  dokumente: Object.freeze(["nachweis_gegen_plan"]),
  schulungen: Object.freeze(["unterweisung_vor_schicht"]),
  psakleidung: Object.freeze(["psa_vor_schicht"]),
  medizinisch: Object.freeze(["vorsorge_vor_schicht"]),
  statzuord: Object.freeze(["kosten_zuordnung_vorschlag"]),
  statkosten: Object.freeze(["kosten_je_baustelle_prognose"]),
  rentab: Object.freeze(["wirtschaftlichkeit_prognose"]),
  defizit: Object.freeze(["defizit_ursache_kette"]),
  fzpostfach: Object.freeze(["fuhrpark_eingang_fahrzeug"]),
  fzfahrten: Object.freeze(["fuhrpark_fahrten_plan"]),
  fzkosten: Object.freeze(["fuhrpark_kosten_prognose"]),
  verlauf: Object.freeze(["verlauf_gedaechtnis", "verlauf_rueckgaengig"]),
  speicher: Object.freeze(["speicher_belege", "speicher_rueckgaengig"]),   // même phrase que verlauf (nachspielen, belegen, rückgängig) : le retour n'est pas codé
  diagnose: Object.freeze(["diagnose_gesundheit", "diagnose_vorhersage"]),
  msgs: Object.freeze(["msgs_anfragen_wirkung", "nachricht_aufgabe"]),
  berichte: Object.freeze(["berichte_ursachenkette", "tagesbericht_vorbelegt", "tagesbericht_ist_checkin"]),
  abweichungen: Object.freeze(["nk_wirksamkeit"]),
  auditmappe: Object.freeze(["mappe_ursache"]),
  qmcockpit: Object.freeze(["kontrolle_risiko"]),
  ueberwachung: Object.freeze(["kontrolle_risiko"]),
  koord: Object.freeze(["aufgabe_abweichung"]),
  todosall: Object.freeze(["aufgaben_wirkung"]),
  monat: Object.freeze(["periode_prognose"]),
  quartal: Object.freeze(["periode_prognose"]),
  plan: Object.freeze(["plan_wirkung_vor_speichern", "plan_abdeckung", "plan_ersatz_wirkung", "plan_ablauf", "plan_auffaellig"]),
  antr: Object.freeze(["antr_tausch_vorschuss"]),
  finanzen: Object.freeze(["finanzen_wirtschaftlichkeit"]),
  bilanz: Object.freeze(["bilanz_verhindert"]),
  cockpit: Object.freeze(["cockpit_stundenkette"]),
  matverfolgung: Object.freeze(["material_rueckgaben"]),
  fahrgemeinschaft: Object.freeze(["fahrgemeinschaft_plan"]),
  ...Object.fromEntries(["fzliste", "fzzuord", "fzprotokoll", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzversicherung"].map((v) => [v, Object.freeze(["fuhrpark_plan"])])),
  postfach: Object.freeze(["ln_postfach_erwartet"]),
  durchfuehrung: Object.freeze(["durchfuehrung_abgleich", "zeitbefund_abgleich"]),
  gfcockpit: Object.freeze(["gf_kette"]),
  lohn: Object.freeze(["band"]),
  lohnauto: Object.freeze(["band"]),
  lohnmonat: Object.freeze(["band"]),
  loehne: Object.freeze(["band"]),
});

/** Un comportement est-il réellement là (codé, et sa clé allumée) ? */
export function verhaltenDa(id, o = {}) {
  const v = VERHALTEN[id];
  if (!v || !v.codiert) return false;
  if (v.mitLeitstand && !(o.leitstand === undefined ? leitstandAn() : !!o.leitstand)) return false;   // HF3 : la chaîne exige aussi le Leitstand
  return v.ohneSchalter ? true : modulVerhaltenAn(o);
}

/** « fait » ou « geplant » pour la phrase d'un écran. `an` : bancs et scènes (sinon la clé réelle). */
export function satzStand(view, o = {}) {
  const ids = VERHALTEN_JE_VIEW[String(view || "")] || [];
  return ids.length && ids.every((id) => verhaltenDa(id, o)) ? "fait" : "geplant";
}
