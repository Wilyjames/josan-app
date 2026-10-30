// ============================================================
//  COCKPIT-TEST K4 · Kapitel 30 « Begriffe auf einen Blick » (Brief K4,
//  Koordinator #43 6524718187). Phase A : lokal. Je Begriff : verwendet die
//  App ihn gleich — in Texten (tt("…")), im Menü, im Status ?
//  Quelle : docs/COCKPIT-TEST/beschreibung.txt Z. 1428–1475.
//  Katalog : docs/COCKPIT-TEST/K4-K30-KATALOG.md.
//  Die Bänke der FRAGE-Punkte halten den HEUTIGEN Gebrauch fest (Wache) ;
//  der Widerspruch zur Beschreibung steht im Katalog.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = path.resolve(process.cwd(), "src");
function dateien(dir, aus = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "__tests__" || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) dateien(p, aus);
    else if (/\.(js|jsx)$/.test(e.name)) aus.push(p);
  }
  return aus;
}
const QUELLEN = dateien(SRC).map((p) => ({ p: path.relative(SRC, p), t: fs.readFileSync(p, "utf8") }));
/** Alle sichtbaren deutschen Texte : tt("…") der ganzen App. */
const TEXTE = [...new Set(QUELLEN.flatMap(({ t }) => [...t.matchAll(/tt\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => m[1])))];
/** Das Menü : [id, Beschriftung] aus App.jsx. */
const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
const MENUE = Object.fromEntries([...APP.matchAll(/\["([a-z0-9_]+)","([^"]+)",I\./g)].map((m) => [m[1], m[2]]));
const mit = (re) => TEXTE.filter((s) => re.test(s));

describe("K30 · Begriffe auf einen Blick", () => {
  it("K30.1 Cockpit — verdichtete Lage : Menü « Cockpit » und « Zahlen-Cockpit »", () => {
    expect(MENUE.cockpit).toBe("Cockpit");
    expect(MENUE.gfcockpit).toBe("Zahlen-Cockpit");
  });
  it("K30.2 Disposition — die App nennt so das ganze Büro (Anmeldung, alle Büro-Profile), nicht nur die Einsatzplanung", () => {
    expect(TEXTE).toContain("Bitte zuerst „Mitarbeiter“ oder „Disposition“ wählen.");
    expect(mit(/Büro-Personal = jedes Profil mit Dispositions-Rolle/).length).toBe(1);
  });
  it("K30.3 Baustelle / Schicht — durchgängig verwendet", () => {
    expect(mit(/\bBaustelle\b/).length).toBeGreaterThan(100);
    expect(mit(/\bSchicht\b/).length).toBeGreaterThan(100);
  });
  it("K30.4 Kasten — Planungselement der Woche mit Baustelle und Team", () => {
    expect(TEXTE).toContain("Der Plan dieser Woche enthält keinen Kasten mit einer Baustelle.");
    expect(mit(/\bKasten\b/).length).toBeGreaterThan(10);
  });
  it("K30.5 A-Nummer — Auftragsbezug ; die App schreibt « A-Nummer », « A-Nr. » und « Auftragsnummer » gleichbedeutend", () => {
    expect(mit(/A-Nummer ist der universelle Schlüssel der Baustelle/).length).toBeGreaterThan(0);
    expect(mit(/\bA-Nr\b/).length).toBeGreaterThan(0);
    expect(mit(/\bANR\b|\bANr\b/).length).toBe(0);
  });
  it("K30.6 Sakra — Rolle der Schicht (Funktion 150/175) mit eigenen schichtbezogenen Aufgaben", () => {
    const lohn = fs.readFileSync(path.join(SRC, "lib/lohn.js"), "utf8");
    expect(lohn).toMatch(/isSakraFn/);
    expect(mit(/\bSakra\b/).length).toBeGreaterThan(20);
  });
  it("K30.7 LN / LNW — Leistungsnachweis : Menü « Leistungsnachweise », Kürzel LN in Texten", () => {
    expect(MENUE.ln).toBe("Leistungsnachweise");
    expect(mit(/\bLN\b/).length).toBeGreaterThan(10);
  });
  it("K30.8 Zeitbefund — der Schirm heißt « Zeiterfassung » / « Präsenz » / « Feststellung », « Zeitbefund » steht nur in Meldungen", () => {
    const ze = fs.readFileSync(path.join(SRC, "modules/zeitbefund/components/Zeiterfassung.jsx"), "utf8");
    expect(ze).not.toMatch(/tt\("[^"]*Zeitbefund/);
    expect(ze).toMatch(/tt\("Präsenz"\)/);
    expect(QUELLEN.some(({ t }) => /"Zeiterfassung"/.test(t))).toBe(true);
    expect(QUELLEN.some(({ t }) => /"Zeitbefund korrigiert"/.test(t))).toBe(true);
  });
  it("K30.9 PSA — Persönliche Schutzausrüstung : Menü « PSA & Kleidung »", () => {
    expect(MENUE.psakleidung).toBe("PSA & Kleidung");
  });
  it("K30.10 Datencenter — Menü « Datencenter », Dateien mit Zuordnung", () => {
    expect(MENUE.datencenter).toBe("Datencenter");
    expect(TEXTE).toContain("Aus Datencenter zuordnen");
  });
  it("K30.11 Kompass — geführte Übersicht des Anstehenden", () => {
    expect(QUELLEN.some(({ t }) => t.includes("Dein Kompass: was heute auf dich wartet"))).toBe(true);
    expect(TEXTE).toContain("Kompass");
  });
  it("K30.12 Soll / Ist — Vergleich Rahmen und tatsächliche Werte", () => {
    expect(mit(/\bSoll\b/).length).toBeGreaterThan(10);
    expect(mit(/\bIst\b/).length).toBeGreaterThan(10);
  });
  it("K30.13 Nachtrag — die App nutzt das Wort DREIFACH : Vertragsnachtrag (Projekte), Tankgeld-Nachtrag (Kraftstoff), späte Korrektur nach Monatsabschluss", () => {
    expect(MENUE.projekte).toBe("Projekte & Nachträge");
    expect(mit(/Über das Vereinbarte hinaus gearbeitet — was hier steht, ist noch kein Nachtrag/).length).toBe(1);
    expect(fs.readFileSync(path.join(SRC, "modules/kraftstoff/components/MeineAnfragen.jsx"), "utf8")).toContain("Betrag des Nachtrags €");
    expect(TEXTE).toContain("Nachtrag nach Monatsabschluss");
    expect(TEXTE).toContain("Nachtrag eingetragen — der Monat bleibt geschlossen.");
  });
  it("K30.14 Marge — Ergebnis im Verhältnis zum Erlös, überall durch den Erlös geteilt", () => {
    const zeilen = QUELLEN.flatMap(({ p, t }) => t.split("\n").filter((z) => /\bmarge:\s*[^,]*\/\s*/.test(z)).map((z) => [p, z]));
    expect(zeilen.length).toBeGreaterThan(5);
    for (const [p, z] of zeilen) expect(z, p).toMatch(/erl[oö]e?s/i);
  });
  it("K30.15 Abweichung / NK — im QM-Register, die App nutzt « Abweichung » aber auch für Beträge und Ist-Zeiten", () => {
    expect(MENUE.abweichungen).toBe("Abweichungen & Maßnahmen");
    expect(TEXTE).toContain("Register der Abweichungen");
    expect(TEXTE).toContain("Ohne Ist-Zeiten kann keine Abweichung berechnet werden");
    expect(TEXTE).toContain("Keine Abweichungen — jeder gesendete Betrag entspricht dem Vorschlag.");
  });
  it("K30.16 Freigabe — mehrere Kontexte (Vorlage, Lohn, Dokument, Betrag)", () => {
    expect(mit(/\bFreigabe\b|freigegeben|freigeben/).length).toBeGreaterThan(20);
  });
  it("K30.17 PWA — installierbar (Manifest, Service Worker) ; die Oberfläche sagt « App installieren », nicht « PWA »", () => {
    expect(fs.existsSync(path.resolve(process.cwd(), "public/manifest.webmanifest"))).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), "public/sw.js"))).toBe(true);
    expect(TEXTE).toContain("App installieren");
    expect(mit(/\bPWA\b/).length).toBe(0);
  });
  it("K30.18 OCR — Texterkennung als Vorschlag zur Belegprüfung, nie automatisch übernommen", () => {
    expect(mit(/OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen/).length).toBe(1);
    expect(mit(/Texterkennung/).length).toBeGreaterThan(0);
  });
});
