// CSS-BUERO · 25.12.2026 (ordre du Chef : « trop vague ») — DES MOTS CLAIRS DANS LE BUREAU.
// Un bouton, un onglet, un titre d'un seul mot (« Bedarf », « Klärung », « Akte ») ne dit pas de quoi il parle. Une table par écran : ancien mot →
// mot qui dit l'objet et le geste. Appliquée au rendu par modules/gemeinsam/hfTexte1214.js (même observateur, clé `hotfix:texte_1214`), seulement
// dans le contenu de l'écran, jamais dans l'entête, le menu, la navigation, « Start », une liste de choix, une case de tableau, une saisie.
// Les ancres, les adresses et le code ne changent pas : Wily, la recherche et les essais trouvent tout comme avant. PUR, sans DOM.
// Liste lisible : bus docs/plan-1217/compte4/reprise-1224/MOTS-CLAIRS-1225.md

export const UEBERALL = {
  "Was wäre wenn?": "Auswirkungen prüfen", "Was wäre, wenn …": "Auswirkungen prüfen", "Warum?": "Begründung",
  "Was hier ansteht": "Offene Punkte dieser Seite", "Verbunden": "Verknüpfte Daten", "Aufklappen": "Inhalt anzeigen", "KW": "Woche",
  "Lage öffnen": "Meine Lage öffnen",
};
const AUFGABEN = { "In Bearbeitung": "Bearbeitung starten", "Blockiert": "Als blockiert melden", "Erledigt": "Als erledigt melden", "Stornieren": "Aufgabe stornieren",
  "Unzureichend": "Nacharbeit verlangen", "Wieder öffnen": "Aufgabe wieder öffnen", "Anhang": "Anhang hinzufügen", "Kalender": "Als Kalender", "Liste": "Als Liste" };
const LAGE = { "Hebel starten": "Maßnahme starten", "Optionen vergleichen": "Lösungswege vergleichen", "Varianten öffnen": "Planvarianten öffnen", "Experte": "Fachansicht",
  "Begriffe": "Begriffe erklärt", "Kette der Stunde": "Weg der Stunde bis zur Bilanz", "Fünf Fragen": "Fünf Leitfragen zur Lage", "Eintrag zeigen": "Betroffenen Eintrag zeigen",
  "Was der Monat gelehrt hat": "Erkenntnisse des Monats", "Liste": "Als Liste", "Karte": "Als Karte" };
const STATISTIK = { "Analysieren": "Ursache ansehen", "PDF": "Als PDF", "Excel": "Als Excel", "CSV": "Als CSV", "Zurücksetzen": "Zuordnung zurücksetzen" };

/** view → { ancien mot : nouveau mot }. */
export const JE_SCHIRM = {
  datencenter: { "Info": "So funktioniert das Datencenter", "Postfach": "Neu eingegangene Dokumente", "Dossiers": "Akten", "Zu klären": "Zuordnung klären", "Mein Bereich": "Dokumente meines Bereichs",
    "Ganzes Haus": "Dokumente aller Bereiche", "Nur unerledigte": "Nur unerledigte Dokumente", "Hausbegriffe und Text": "Auch im Dokumenttext suchen", "absteigend": "Absteigend sortiert", "aufsteigend": "Aufsteigend sortiert" },
  dokumentation: { "Senden": "Dokumentation senden", "Fokus": "Schwerpunkt" },
  abweichungen: { "Bewerten": "Abweichung bewerten", "Sofortmaßnahme": "Sofortmaßnahme festlegen" },
  qmcockpit: { "Nachfassen": "Erledigung nachfassen" },
  unterkunft: { "Entscheidung": "Unterkunft entscheiden", "Bedarf": "Bettenbedarf", "Postfach": "Unterkunfts-Postfach", "Fakten und Entscheidung": "Fakten prüfen und entscheiden",
    "Unterkunft-Entscheidung": "Wer braucht eine Unterkunft?" },
  fahrgemeinschaft: { "Vorschläge": "Vorgeschlagene Fahrgemeinschaften", "Nicht optimiert": "Doppelte und leere Fahrten", "Szenarien A–D": "Vier Szenarien vergleichen", "ändern": "Fahrgemeinschaft ändern",
    "durchgeführt": "Als durchgeführt melden", "beenden": "Fahrgemeinschaft beenden", "wieder aktivieren": "Fahrgemeinschaft wieder aktivieren" },
  gfcockpit: LAGE, lage: LAGE,
  koord: { "ESKALATIONEN & RADAR": "ESKALATIONEN & FRÜHWARNUNGEN", "Archiv": "Archivierte Berichte" }, berichte: { "Archiv": "Archivierte Berichte" },
  todosall: AUFGABEN, todos: { ...AUFGABEN, "Aufgabe": "Aufgabe anlegen" },
  ziele: { "erreicht": "Ziel erreicht", "verfehlt": "Ziel verfehlt" },
  monat: { "FUNKTIONEN": "STUNDEN JE FUNKTION", "TOP BAUSTELLEN": "BAUSTELLEN MIT DEN MEISTEN STUNDEN", "Gesamt": "Gesamter Zeitraum" },
  finanzen: { "Baustellen": "Eingänge je Baustelle", "Überblick": "Finanzüberblick", "Zeit & Trend": "Zeitverlauf & Trend", "Bericht": "Finanzbericht", "Stammdaten": "Finanz-Stammdaten" },
  rentab: { ...STATISTIK, "BAUSTELLEN-PILOTAGE": "BAUSTELLEN-STEUERUNG", "anzeigen": "Vorschläge anzeigen" }, statzuord: STATISTIK, statkosten: STATISTIK,
  defizit: { "Als Befund": "Als Befund anlegen", "Szenario": "Szenario berechnen", "Verlauf": "Verlauf von Erlös und Kosten", "Vergleichbare Referenz": "Vergleich mit ähnlichen Baustellen", "absolut (ohne Nenner)": "Gesamtbetrag" },
  plan: { "Drucken": "Wochenplan drucken", "Zu tun": "Offene Punkte", "Vorschlag": "Planvorschlag", "Vergleich": "Vorschläge vergleichen", "Einstellungen": "Planungseinstellungen", "Offene Posten": "Unbesetzte Posten",
    "Fragen": "Wily fragen", "Matrix füllen": "Entfernungen berechnen", "Feinjustierung": "Planungsregeln anpassen", "Anfang": "Zum Anfang", "Ende": "Zum Ende", "Nächste": "Nächster Hinweis" },
  quartal: { "Archiv": "Archivierte Wochen" },
  postfach: { "Zu tun": "Offene Nachweise", "Nach Zeitraum": "Nachweise nach Zeitraum", "Deckung": "Nachweise je Schicht", "Eingang": "Neue Eingänge", "Projekte": "Für Projekte vorbereitet", "Akte": "Baustellenakte öffnen",
    "Checkliste": "Checkliste öffnen", "Diese KW": "Aktuelle Woche", "Zuordnen": "Nachweis zuordnen" },
  fuel: { "Postfach": "Kraftstoff-Postfach", "Anfragen": "Tankanfragen", "Ausgabe · Rückgabe": "Tankgeld & Karten: Ausgabe, Rückgabe", "Annehmen": "Anfrage annehmen", "Ablehnen": "Anfrage ablehnen",
    "Freigegeben — Korrigieren": "Freigabe korrigieren" },
  fzzuord: { "Bedarf": "Fahrzeugbedarf", "Zuordnen": "Fahrzeug zuordnen", "nur offene": "nur offenen Bedarf zeigen", "WELCHES FAHRZEUG": "WELCHES FAHRZEUG PASST?" },
  fzereignis: { "Ereignis": "Ereignis erfassen" }, fzversicherung: { "Versicherung": "Versicherung erfassen" }, fzkosten: { "Kfz-Kosten": "Kfz-Kosten erfassen" }, fzprotokoll: { "Verlauf": "Verlauf der Übergaben" },
  material: { "Ausgabe · Rückgabe": "Material ausgeben & zurücknehmen", "Woche (bearbeiten)": "Materialplan der Woche", "Material": "Material hinzufügen" },
  matverfolgung: { "Scannen": "QR-Code scannen", "Übersicht": "Materialübersicht", "Bericht": "Materialbericht", "Ausgabe": "Material ausgeben", "Rückgabe": "Material zurücknehmen", "Transferieren": "Auf andere Baustelle umbuchen",
    "Zurücknehmen / Details": "Zurücknehmen und Details" },
  ln: { "Vorbereitete LN der Projekte": "Vorbereitete Leistungsnachweise der Projekte", "Zu prüfen": "Nachweise prüfen" },
  wa: { "TXT": "Als Textdatei", "Kopieren": "Text kopieren", "zurücknehmen": "Bestätigung zurücknehmen" },
  durchfuehrung: { "Durchführungs-Board": "Durchführung der Schichten", "Nur offene": "Nur offene Schichten", "Alle": "Alle Schichten", "Situation bestätigen": "Anwesenheit bestätigen", "Kontrolle abschließen": "Präsenzkontrolle abschließen",
    "WAS ANDERS WAR": "ABWEICHUNGEN VOM PLAN" },
  abwesenheiten: { "Übersicht": "Übersicht der Abwesenheiten", "Drucken": "Abwesenheiten drucken" },
  lohnauto: { "Mitarbeiter-Verlauf": "Verlauf je Mitarbeiter", "Nachweis": "Stundennachweis", "Büro": "Büropersonal", "Postfach": "Lohn-Postfach", "Abzüge": "Lohnabzüge", "Klärung": "Lohnfragen klären", "Konditionen": "Lohnkonditionen",
    "Einstellungen": "Lohn-Einstellungen", "AZK-Einstellungen": "Arbeitszeitkonto", "Fragen": "Wily fragen", "Welche?": "Betroffene zeigen", "AZK-Entscheid": "Entscheidung zum Arbeitszeitkonto" },
  lohnmonat: { "Aggregat ablegen": "An die Statistik übergeben", "LO setzen": "Lohn freigeben", "Drucken": "Lohn-Monat drucken", "Mitarbeiter-Verlauf": "Verlauf je Mitarbeiter" },
  lohn: { "Hochladen": "Lohnabrechnung hochladen" },
  speicher: { "Größen messen": "Speichergröße messen", "freigeben": "Speicherplatz freigeben" },
  verlauf: { "CSV": "Als CSV herunterladen", "Lesejournal": "Protokoll der Lesezugriffe" },
  stamm: { "Was fehlt": "Fehlende Angaben", "Regeln": "Betriebsregeln", "Parameter": "Berechnungswerte", "PARAMETER": "BERECHNUNGSWERTE", "Excel": "Excel-Import & -Export", "Info": "So funktioniert's" },
  dokumente: { "Typ": "Dokumenttyp hinzufügen", "Ausschalten": "Pflicht ausschalten" },
  schulungen: { "Schulung": "Schulung erfassen" }, kosten: { "Kostenposition": "Kostenposition erfassen" }, psakleidung: { "PSA-Artikel": "PSA-Artikel anlegen", "Bestellung": "Bestellung anlegen" },
  medizinisch: { "Hochladen": "Unterlage hochladen" }, notation: { "Erfassen": "Stellungnahme erfassen", "Vorschlagen": "Bewertung vorschlagen" }, urlaubverw: { "bearbeiten": "Urlaubskonto bearbeiten" },
  konto: { "Speichern": "Profil speichern", "Einladen": "Person einladen", "Rollen": "Rollen ändern" },
  auditmappe: { "Umfang": "Umfang festlegen", "Baustellen": "Baustellen wählen", "Lücken": "Lücken prüfen", "Prüfmappe": "Prüfmappe erstellen" },
  entscheidungen: { "Übernehmen": "Entscheidung übernehmen", "Delegieren": "An andere übergeben", "Schließen": "Fall schließen" },
  mein_zwilling: { "Besetzen": "Schicht besetzen" },
};
const ERSTE = new Set([UEBERALL, ...Object.values(JE_SCHIRM)].flatMap((t) => Object.keys(t)));
const eigen = (t, k) => (t && Object.prototype.hasOwnProperty.call(t, k) ? t[k] : null);

/** Icône, flèche et espaces devant ; le mot ; puis « (12) », « · », une flèche ou un compte derrière. */
function zerlegen(text) {
  const m = /^([^\p{L}\d]*)([\s\S]*)$/u.exec(text), rest = m[2];
  const h = /^([\s\S]*?)(\s*(?:\((?:\s*\d.*)?|·\s*|[▾▸✓→↓↑↕]\s*)?\s*)$/u.exec(rest);
  return h && h[1] ? [m[1], h[1], h[2]] : [m[1], rest, ""];
}
/** Vite dit : ce texte peut-il changer quelque part ? (la plupart des textes s'arrêtent ici) */
export const kannKlar = (text) => typeof text === "string" && text.length < 90 && (ERSTE.has(text) || ERSTE.has(zerlegen(text)[1]));
/** Le texte de l'écran `view`, avec son mot clair ; sinon le texte tel quel. */
export function klaresWort(view, text) {
  if (typeof text !== "string") return text;
  const tafel = eigen(JE_SCHIRM, view), ganz = eigen(tafel, text) || eigen(UEBERALL, text); if (ganz) return ganz;
  const [vor, kern, nach] = zerlegen(text), neu = eigen(tafel, kern) || eigen(UEBERALL, kern);
  return neu ? vor + neu + nach : text;
}
/** Une phrase qui cite un bouton entre „ “ : le mot cité suit la table. Sans correspondance, la phrase telle quelle. */
export function klaresZitat(view, text) {
  const tafel = eigen(JE_SCHIRM, view);
  return text.replace(/„([^“„]{2,60})“/g, (m, w) => { const n = eigen(tafel, w) || eigen(UEBERALL, w); return n ? `„${n}“` : m; });
}
