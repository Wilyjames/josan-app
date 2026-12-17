// ============================================================
//  Z1 · ÉTAPE 5 (13.12.2026) — LE ZWILLING DANS CHAQUE MODULE: la carte « écran de l'app → module du concept (ch. 6) ».
//
//  Pour chaque vue réelle de l'app (roles.js, ansichtenVon): son domaine, son module, ce que le Zwilling y fait (une
//  phrase en allemand, tirée du chapitre 6), le simulateur existant qu'il ouvre (« Was wäre wenn? ») et les objets dont il
//  montre le fil (« Verbunden »). Aucune vue n'est inventée: le banc vérifie que chaque clé est une vue de l'app.
//  `schutz: "lohn"`: écran de paie — la bande n'y montre que l'avancement (aucun montant, aucun détail de personne).
//  `ohneBand: true`: l'écran EST déjà une vue du Zwilling (Lage, Kompass, Assistent, Mein Zwilling…): pas de doublon.
//  fix 5 (13.12.2026) : la phrase dit ce que le Zwilling FERA ; ce qui est codé se lit dans ../verhalten/register.js —
//  la bande marque « geplant » toute phrase dont un comportement n'est pas codé (satzStand).
// ============================================================

import { wahreWorteAn, wahrerSatz } from "../../../lib/kohaerenz1216.js"; const m = (bereich, modul, satz, extra = {}) => Object.freeze({ bereich, modul, satz, simulator: null, faden: ["schicht", "baustelle"], ...extra });
const SIM_PLAN = Object.freeze({ view: "plan", text: "Was wäre wenn? — im Planungsassistenten" });
const SIM_NETZ = Object.freeze({ view: "tagesberichte_team", text: "Was wäre, wenn? — im Netz" });

export const MODUL_KARTE = Object.freeze({
  // Planung
  plan: m("Planung", "Einsatzsteuerung · Wochenplan", "Wirkung jeder Änderung vor dem Speichern, Abdeckung der nächsten Wochen, Ersatz nach Wirkung gereiht.", { simulator: SIM_PLAN }),
  unbest: m("Planung", "Bestätigung", "Bestätigungen mit Risiko zuerst; Schichten, die bis Montag nicht halten, werden vorher gemeldet.", { simulator: SIM_PLAN }),
  bestaetigungen: m("Planung", "Bestätigung", "Bestätigungen mit Risiko zuerst; Schichten, die bis Montag nicht halten, werden vorher gemeldet.", { simulator: SIM_PLAN }),
  durchfuehrung: m("Planung", "Durchführung · Zeitbefund", "Nur Widersprüche zwischen Plan und Ist; was übereinstimmt, wird gesammelt zur Feststellung vorgeschlagen. Plan, Präsenz und gemeldete Stunden abgeglichen; die Freigabe wird vorgeschlagen, wenn alles übereinstimmt."),
  abwesenheiten: m("Planung", "Abwesenheit", "Zu jedem Antrag: betroffene Schichten und Stunden, Abdeckung, Optionen.", { simulator: SIM_PLAN, faden: ["schicht"] }),
  urlaubverw: m("Planung", "Abwesenheit", "Zu jedem Antrag: betroffene Schichten und Stunden, Abdeckung, Optionen.", { simulator: SIM_PLAN, faden: ["schicht"] }),
  antr: m("Planung", "Anträge", "Tausch: Qualifikation, Einweisung und Wirkung vor der Entscheidung. Vorschuss: nur der Weg zum richtigen Profil, nie die Rechnung.", { faden: ["schicht"] }),
  wa: m("Planung", "Bestätigung · Planversand", "Erinnerung zum richtigen Zeitpunkt, nach den Antwortgewohnheiten."),   // fix 5 : « wa » est l'écran WhatsApp (envoi du plan, relances), pas le Zeitbefund (onglet Zeiterfassung de la Durchführung)
  msgs: m("Planung", "Dispoteam", "Eine Nachricht wird eine Aufgabe an ihrem Objekt; offene Anfragen nach Wirkung gereiht."),
  // Abläufe & Koordination
  koord: m("Abläufe & Koordination", "Koordination", "Aufgaben entstehen aus einer Abweichung und schließen sich zur Abnahme vor, wenn sie verschwunden ist.", { simulator: SIM_NETZ }),
  todos: m("Abläufe & Koordination", "Aufgaben", "Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht."),
  todosall: m("Abläufe & Koordination", "Aufgaben", "Aufgaben entstehen aus einer Abweichung, hängen an ihrem Objekt und werden nach Wirkung gereiht."),
  berichte: m("Abläufe & Koordination", "Berichte", "Kritische Berichte mit ihrer Ursachenkette; der Tagesbericht ist mit dem vorbelegt, was wirklich getan wurde."),
  // LN & Projekte
  ln: m("LN & Projekte", "Leistungsnachweise", "LN aus Plan und Durchführung vorbereitet, vor dem Versand geprüft, Rücklauf vorhergesagt."),
  postfach: m("LN & Projekte", "LN-Postfach", "Erwartete LN, die noch nicht da sind, mit dem richtigen Zeitpunkt zum Nachfassen."),
  projekte: m("LN & Projekte", "Projekte", "LV-Hülle bis zum Ende der Baustelle vorhergesagt; Nachtrag rechtzeitig; Funktion außerhalb des LV schon beim Planen.", { faden: ["baustelle"] }),
  // Geld
  fuel: m("Geld", "Kraftstoff", "Tankbeleg mit der geplanten Fahrt und dem Fahrzeug abgeglichen; geprüfte Belege gesammelt zum Versand an Lexoffice.", { faden: ["baustelle"] }),
  lohn: m("Geld", "Lohn", "Nur der Fortschritt: was die Freigabe blockiert. Keine Rechnung, kein Lohnbetrag.", { schutz: "lohn", faden: [] }),
  lohnauto: m("Geld", "Lohn", "Nur der Fortschritt: was die Freigabe blockiert. Keine Rechnung, kein Lohnbetrag.", { schutz: "lohn", faden: [] }),
  lohnmonat: m("Geld", "Lohn", "Nur der Fortschritt: was den Monatsabschluss blockiert. Keine Rechnung, kein Lohnbetrag.", { schutz: "lohn", faden: [] }),
  loehne: m("Geld", "Lohn", "Nur der Fortschritt. Keine Rechnung, kein Lohnbetrag.", { schutz: "lohn", faden: [] }),
  finanzen: m("Geld", "Statistik", "Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt.", { faden: ["baustelle"] }),
  rentab: m("Geld", "Statistik", "Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt.", { faden: ["baustelle"] }),
  statzuord: m("Geld", "Statistik", "Kosten-Zuordnung vorgeschlagen.", { faden: ["baustelle"] }),
  statkosten: m("Geld", "Statistik", "Kosten je Baustelle, gemessen und vorhergesagt.", { faden: ["baustelle"] }),
  kosten: m("Geld", "Statistik", "Kosten je Baustelle, gemessen und vorhergesagt.", { faden: ["baustelle"] }),
  defizit: m("Geld", "Statistik", "Defizite mit ihrer Ursache in der Kette.", { faden: ["baustelle"] }),
  quartal: m("Geld", "Statistik", "Das Quartal, gemessen und vorhergesagt.", { faden: [] }),
  monat: m("Geld", "Statistik", "Der Monat, gemessen und vorhergesagt.", { faden: [] }),
  bilanz: m("Geld", "Bilanz", "Was diese Woche verhindert wurde, in Stunden.", { faden: [] }),
  // Ressourcen
  fzliste: m("Ressourcen", "Fuhrpark", "Fahrzeug aus dem Plan vorgeschlagen; TÜV und Führerschein gegen künftige Schichten geprüft."),
  fzzuord: m("Ressourcen", "Fuhrpark", "Fahrzeug aus dem Plan vorgeschlagen; ein Schaden macht es unverfügbar und ordnet die Fahrten neu."),
  fzprotokoll: m("Ressourcen", "Fuhrpark", "Übergaben und Schäden mit ihrer Wirkung auf die Fahrten."),
  fzpostfach: m("Ressourcen", "Fuhrpark", "Eingänge des Fuhrparks an ihrem Fahrzeug."),
  fzfuehrerschein: m("Ressourcen", "Fuhrpark", "Führerscheine gegen die künftigen Schichten geprüft, bevor sie ablaufen."),
  fzadac: m("Ressourcen", "Fuhrpark", "Pannen mit ihrer Wirkung auf die Schichten."),
  fzwartung: m("Ressourcen", "Fuhrpark", "TÜV und Wartung gegen die künftigen Schichten geprüft."),
  fzereignis: m("Ressourcen", "Fuhrpark", "Ereignisse am Fahrzeug mit ihrer Wirkung auf die Fahrten."),
  fzfahrten: m("Ressourcen", "Fuhrpark", "Fahrten gegen den Plan abgeglichen."),
  fzversicherung: m("Ressourcen", "Fuhrpark", "Versicherungen vor ihrem Ablauf."),
  fzkosten: m("Ressourcen", "Fuhrpark", "Kosten je Fahrzeug, gemessen und vorhergesagt."),
  fahrgemeinschaft: m("Ressourcen", "Fahrgemeinschaft", "Gruppen bei jeder Planänderung neu gerechnet, bester Kompromiss der Kilometer.", { simulator: SIM_PLAN }),
  material: m("Ressourcen", "Material", "Bedarf aus Plan und Projektierung; Mindestbestand vorhergesagt; Rückgaben am Baustellenende.", { faden: ["baustelle"] }),
  matverfolgung: m("Ressourcen", "Material", "Rückgaben am Baustellenende ausgelöst, überfällige Rückgaben zuerst.", { faden: ["baustelle"] }),
  unterkunft: m("Ressourcen", "Unterkunft", "Unterkunft oder Tankgeld verglichen; Buchungen folgen dem Plan; bezahltes leeres Bett gemeldet.", { simulator: SIM_PLAN, faden: ["baustelle"] }),
  // Verwaltung & Konformität
  stamm: m("Verwaltung & Konformität", "Stammdaten", "Nachweise gegen den künftigen Plan; ein Eintritt startet die Aufnahme, ein Austritt listet die neu zu besetzenden Schichten.", { faden: [] }),
  dokumente: m("Verwaltung & Konformität", "Pflichten · Nachweise", "Nachweise gegen den künftigen Plan geprüft, bevor sie ablaufen.", { faden: ["schicht"] }),
  schulungen: m("Verwaltung & Konformität", "Schulungen", "Fehlende Unterweisungen als rote Bedingung vor der Schicht.", { faden: ["schicht"] }),
  psakleidung: m("Verwaltung & Konformität", "PSA", "Fehlende Ausrüstung als Bedingung vor der Schicht.", { faden: [] }),
  medizinisch: m("Verwaltung & Konformität", "Vorsorge", "Fällige Vorsorge vor der Schicht — ohne Gesundheitsangaben in der Bande.", { faden: [] }),
  datencenter: m("Verwaltung & Konformität", "Datencenter", "Ein eingegangenes Dokument hängt sich an sein Objekt und schließt die passende Anfrage.", { faden: [] }),
  auditmappe: m("Verwaltung & Konformität", "Audit", "Eine Nichtkonformität ist mit ihrer Ursache in der Kette verbunden.", { faden: ["baustelle"] }),
  abweichungen: m("Verwaltung & Konformität", "Abweichungen", "Die Wirksamkeit einer Maßnahme wird gemessen: ist die Abweichung wiedergekommen?", { faden: ["baustelle"] }),
  qmcockpit: m("Verwaltung & Konformität", "QM", "Kontrollen dorthin, wo das Risiko am höchsten ist.", { faden: ["baustelle"] }),
  ueberwachung: m("Verwaltung & Konformität", "Überwachung", "Kontrollen dorthin, wo das Risiko am höchsten ist.", { faden: ["baustelle"] }),
  dokumentation: m("Verwaltung & Konformität", "Dokumentation", "Nachweise und Leitfäden an ihrem Objekt.", { faden: [] }),
  notation: m("Verwaltung & Konformität", "Notation", "Objektive Punkte aus den erfassten Fakten vorgeschlagen.", { faden: [] }),
  verlauf: m("Verwaltung & Konformität", "Verlauf", "Das Gedächtnis des Zwillings: nachspielen, belegen, rückgängig machen.", { faden: [] }),
  speicher: m("Verwaltung & Konformität", "Papierkorb", "Das Gedächtnis des Zwillings: nachspielen, belegen, rückgängig machen.", { faden: [] }),
  // Kommunikation & Smart, Leitung
  diagnose: m("Kommunikation & Smart", "Diagnose", "Die Gesundheit des Zwillings: Frische der Messungen, Fehler, Vorhersage gegen Ist.", { faden: [] }),
  cockpit: m("Leitung", "Cockpit", "Die Kette der Stunde und ihre Ausnahmen.", { simulator: SIM_NETZ }),
  gfcockpit: m("Leitung", "Cockpit", "Die Kette der Stunde und ihre Ausnahmen.", { simulator: SIM_NETZ }),
  ziele: m("Leitung", "Ziele", "Jedes Ziel mit seinem Ist, gemessen, nie erfasst.", { faden: [] }),
  // déjà des vues du Zwilling: pas de seconde bande
  lage: m("Zwilling", "Lage", "", { ohneBand: true }),
  entscheidungen: m("Zwilling", "Kompass", "", { ohneBand: true }),
  assistent: m("Zwilling", "Josan", "", { ohneBand: true }),
  konto: m("Zwilling", "Mein Konto", "", { ohneBand: true }),
  showroom: m("Zwilling", "Showroom", "", { ohneBand: true }),
  mein_zwilling: m("Zwilling", "Mein Zwilling", "", { ohneBand: true }),
  tagesbericht: m("Zwilling", "Mein Tagesbericht", "", { ohneBand: true }),
  tagesberichte_team: m("Zwilling", "Digitaler Zwilling", "", { ohneBand: true }),
  tagesbericht_stand: m("Zwilling", "Tagesbericht · Stand", "", { ohneBand: true }),
});

/** La fiche d'un écran, ou null (écran inconnu: pas de bande, l'écran d'hier). */
export const modulFuer = (view) => { const m = MODUL_KARTE[String(view || "")] || null; return m && wahreWorteAn() ? Object.freeze({ ...m, satz: wahrerSatz(m.satz) }) : m; };   // FIX-COHÉRENCE 16.12 (hotfix:wahre_worte_1216) ; AUS : l'objet d'hier
