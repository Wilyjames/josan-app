// ============================================================
//  COCKPIT-TEST · KAPITEL 01 (K1-COCKPIT-01) — Titelseite der Beschreibung
//  « Josan Cockpit · Funktions- und Systembeschreibung » (Seite 01/32).
//  Ein `describe` je Punkt des Prüfkatalogs
//  (docs/COCKPIT-TEST/ERGEBNIS-k1-k01.md). Ist der Punkt kaputt, ist die
//  Bank rot. Keine echten Namen, keine Netzzugriffe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ansichtenVon } from "../../lib/roles.js";
import { FIRMA } from "../../lib/export/brand.js";
import { isSakraFn } from "../../lib/lohn.js";

const ROOT = resolve(__dirname, "../../..");
const INDEX = readFileSync(resolve(ROOT, "index.html"), "utf8");
const MANIFEST = JSON.parse(readFileSync(resolve(ROOT, "public/manifest.webmanifest"), "utf8"));
const hat = (drole, ...views) => { const a = ansichtenVon(drole); return views.every((v) => a.includes(v)); };

describe("K01.1 — der Name der Plattform ist „Josan Cockpit“", () => {
  it("Fenstertitel und App-Manifest tragen den Namen", () => {
    const titel = (INDEX.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
    expect(titel.toLowerCase()).toContain("josan cockpit");
    expect(MANIFEST.name).toBe("Josan Cockpit");
    expect(MANIFEST.short_name).toBe("Josan Cockpit");
  });
});

describe("K01.2 — das Unternehmen ist Josan-Bahnbetrieb", () => {
  it("Firmenkopf aller Exporte nennt Josan-Bahnbetrieb und das Josan-Cockpit", () => {
    expect(FIRMA.name).toBe("Josan-Bahnbetrieb");
    expect(FIRMA.fuss).toContain("Josan-Bahnbetrieb");
    expect(FIRMA.fuss).toContain("Josan-Cockpit");
  });
});

describe("K01.3 — eine gemeinsame Plattform für Einsatzplanung, Mitarbeiter, Nachweise, Ressourcen und Steuerung", () => {
  it("die Geschäftsführung erreicht alle fünf Bereiche in derselben Anwendung", () => {
    expect(hat("chefin", "plan")).toBe(true);                               // Einsatzplanung
    expect(hat("chefin", "dokumente")).toBe(true);                          // Mitarbeiter (Personal)
    expect(hat("chefin", "ln")).toBe(true);                                 // Nachweise
    expect(hat("chefin", "fzliste", "material", "unterkunft")).toBe(true);  // Ressourcen
    expect(hat("chefin", "cockpit", "finanzen")).toBe(true);                // wirtschaftliche Steuerung
  });
});

describe("K01.4 — Säule BETRIEB: Planung und Durchführung", () => {
  it("die Einsatzleitung hat Wochenplan und Durchführung", () => {
    expect(hat("einsatzleiter", "plan", "durchfuehrung")).toBe(true);
  });
});

describe("K01.5 — Säule NACHWEISE: Dokumente und Qualität", () => {
  it("Dokumente (Verwaltung), Leistungsnachweise (LN-Management) und Qualität (QM) sind je ihrem Profil erreichbar", () => {
    expect(hat("verwaltung", "dokumente")).toBe(true);
    expect(hat("lnb", "ln")).toBe(true);
    expect(hat("qm", "qmcockpit", "abweichungen")).toBe(true);
    expect(hat("chefin", "dokumente", "ln", "qmcockpit", "abweichungen", "auditmappe")).toBe(true);
  });
});

describe("K01.6 — Säule STEUERUNG: Kosten und Verantwortung", () => {
  it("die Geschäftsführung hat Cockpit, Monat & Statistik, Kosten & Erlöse und Entscheidungen", () => {
    expect(hat("chefin", "cockpit", "monat", "finanzen", "entscheidungen")).toBe(true);
  });
  it("Steuerung ist nicht jedermanns Sache: die Materialwirtschaft hat keine Kosten & Erlöse", () => {
    expect(hat("material", "finanzen")).toBe(false);
  });
});

describe("K01.7 — im Bahnbetrieb: Funktionen der Baustellensicherung", () => {
  it("Sakra-Funktionen werden am Funktionscode erkannt, andere nicht", () => {
    expect(isSakraFn("150 SA")).toBe(true);
    expect(isSakraFn("100 SI")).toBe(false);
    expect(isSakraFn("200 HELFER")).toBe(false);
  });
});

describe("K01.8 — deutsche Sprache", () => {
  it("die Seite ist als Deutsch ausgezeichnet", () => {
    expect(INDEX).toMatch(/<html[^>]*\blang="de"/);
  });
});
