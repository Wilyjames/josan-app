// ============================================================
//  24.12.2026 — EIN BUCH NENNT DAS FELD, NICHT SEINEN CODE.
//
//  Gemessen (ABNAHME-3) : « Korrekturen » und « Umplanungen » druckten den Verlauf mit den Namen des Codes (« mitarbeiterId: …,
//  weekTag: 21.12-27.12.26 ») und Verschachteltes als JSON. Hier bekommt jedes Feld sein Wort ; kein Wert fällt weg.
// ============================================================
import { berlinDatum, berlinZeit } from "../../../lib/dates.js";
import { euro } from "../../../lib/format.js";

const WORT = Object.freeze({
  id: "Kennung", nr: "Nummer", name: "Name", maName: "Person", mitarbeiter: "Person", zugeordneteNamen: "Personen", ma: "Person", maId: "Kennung der Person", mitarbeiterId: "Kennung der Person", abMaId: "Kennung der Person",
  drole: "Profil", rolle: "Profil", rollen: "Profile", typ: "Art", art: "Art", typId: "Kennung der Art", von: "von", bis: "bis", neuVon: "neu von", neuBis: "neu bis", ab: "ab", ts: "Zeitpunkt", tag: "Tag", d: "Wochentag", tagIndex: "Wochentag", datum: "Datum",
  weekTag: "Woche", monat: "Monat", jahr: "Jahr", schichtDatum: "Tag der Schicht", schichtKey: "Kennung der Schicht", sid: "Kennung der Schicht", schicht: "Schicht", bi: "Platz im Plan", u: "Uhrzeit", spaet: "verspätet",
  status: "Stand", grund: "Grund", baustelle: "Baustelle", titel: "Titel", kunde: "Kunde", ort: "Ort", stadt: "Stadt", ziel: "Ziel", auftrag: "Auftrag", aufgabe: "Aufgabe", domaene: "Bereich", bereich: "Bereich", modul: "Bereich",
  antragId: "Kennung des Antrags", projektId: "Kennung des Projekts", nachtragId: "Kennung des Nachtrags", rueckId: "Kennung der Rückgabe", dokumentId: "Kennung des Dokuments", dateiId: "Kennung der Datei", fahrzeugId: "Kennung des Fahrzeugs", artikelId: "Kennung des Artikels", unterkunftId: "Kennung der Unterkunft", refId: "Kennung", datei: "Datei", dokument: "Dokument",
  anzahl: "Anzahl", menge: "Menge", mengeErhalten: "erhaltene Menge", bestand: "Bestand", imLager: "im Lager", draussen: "draußen", defekt: "defekt", nichtErhalten: "nicht erhalten", quote: "Quote", einheit: "Einheit", version: "Fassung", stufe: "Stufe", regel: "Regel",
  betrag: "Betrag", preis: "Preis", kosten: "Kosten", endkosten: "Endkosten", kautionErstattet: "Kaution erstattet", kennzeichen: "Kennzeichen", fahrer: "Fahrer", mitfahrer: "Mitfahrer", minuten: "Minuten", stunden: "Stunden", funktion: "Funktion", kategorie: "Art", standort: "Standort", verbrauch: "Verbrauch", verbrauchsart: "Verbrauchsart", gueltigAb: "gültig ab", ablauf: "Ablauf", frist: "Frist", pruefer: "geprüft von", pruefNotiz: "Notiz der Prüfung", rueckgabeIst: "Rückgabe am", rueckgabeVon: "zurückgegeben von", vertretung: "Vertretung", frage: "Frage", option: "Antwort", text: "Text", meldung: "Meldung", wert: "Wert", notiz: "Notiz", email: "E-Mail-Adresse", telefon: "Telefonnummer",
});

/** Das Wort eines Feldes ; was die Liste nicht kennt, wird lesbar (« tageOhneAu » → « Tage Ohne Au »), « …Id » heißt « Kennung ». */
export function feldWort(k) {
  const s = String(k ?? "").trim();
  if (Object.hasOwn(WORT, s)) return WORT[s];
  if (!/^[a-zäöüß][A-Za-zÄÖÜäöüß0-9_]*$/.test(s)) return s;
  const w = s.replace(/Ids?$/, " Kennung").replace(/_/g, " ").replace(/([a-zäöüß0-9])([A-ZÄÖÜ])/g, "$1 $2").trim();
  return w[0].toUpperCase() + w.slice(1);
}

const GELD = /^(betrag|preis|kosten|endkosten|kautionErstattet)$/;
const wertText = (x, k) => (typeof x === "boolean" ? (x ? "ja" : "nein") : typeof x === "number" ? (GELD.test(k) ? euro(x) : String(x).replace(".", ","))
  : /^\d{4}-\d\d-\d\d$/.test(String(x)) ? berlinDatum(String(x)) : /^\d{4}-\d\d-\d\dT\d\d:/.test(String(x)) ? berlinZeit(String(x)) : String(x));
const da = (x) => x != null && x !== "" && !(typeof x === "object" && !Object.keys(x).length);

/** Ein Wert des Verlaufs in Worten : « Person: … · Woche: 21.12-27.12.26 ». Leer bleibt leer. */
export function verlaufWertText(v, k = "") {
  if (!da(v)) return "";
  if (Array.isArray(v)) return v.filter(da).map((x) => (typeof x === "object" ? `(${verlaufWertText(x)})` : wertText(x, k))).join(", ");
  if (typeof v === "string" && /^\s*[[{]/.test(v)) { try { return verlaufWertText(JSON.parse(v), k); } catch { return v; } }   // manche Einträge tragen das Objekt schon als Text
  if (typeof v !== "object") return wertText(v, k);
  return Object.entries(v).filter(([, x]) => da(x)).map(([f, x]) => `${feldWort(f)}: ${typeof x === "object" && !Array.isArray(x) ? `(${verlaufWertText(x)})` : verlaufWertText(x, f)}`).join(" · ");
}
