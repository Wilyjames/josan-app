// ============================================================
//  r33 · Etappe 3 — QM (und jedes Profil ohne Schreibrecht „verwaltung“)
//  bekommt in der Personalakte keine Knöpfe, die erst NACH dem Dialog
//  abgelehnt werden.
//
//  Gemessen im Browser (Demo-Welt, Profil Qualitätsmanagement, 27.10.2026):
//  Schulungen, PSA & Kleidung und Dokumente zeigen oben « 🔒 Keine
//  Berechtigung … », boten aber weiter ✎, 🗑, « ⏳ offen — bezahlt? »,
//  ✓ geprüft / ? unklar / ✕ ungültig und « 📨 Dokument anfordern » an.
//  🗑 verlangte einen Pflicht-Grund — und lehnte DANACH ab. Inhaber-Entscheid:
//  QM sieht alles nur lesend. Der Schirm fragt jetzt dieselbe Wache
//  (useSchreibWache), die oben den 🔒-Hinweis schreibt; kein Recht bewegt sich.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { SchulungenTab, PsaKleidungTab, MaDokumente } from "../components/VerwaltungBereich.jsx";

const MA = { id: "m1", name: "Dorian Hellmann" };
const vw = {
  schulungen: [{ id: "s1", thema: "SiPO-Auffrischung", mitarbeiterId: "m1", von: "2026-09-17", bis: "2026-09-17", kosten: 320, bezahlt: "offen" }],
  psaArtikel: [{ id: "a1", name: "Arbeitshandschuhe", groesse: "gemischt", bestand: 4, mindest: 10, einheit: "Paar" }],
  psaBestellungen: [{ id: "b1", artikelId: "a1", menge: 30, status: "bestellt", betrag: 60, datum: "2026-10-20" }],
  dokumentTypen: [{ id: "t1", name: "SiPO-Schein", kategorie: "schein", pflicht: true, warnungTage: 30 }],
  maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", typName: "SiPO-Schein", kategorie: "schein", gueltigBis: "2026-11-11" }],
};
const props = { vw, mitarbeiter: [MA], toast: null, akteur: "X", maId: "m1" };
const html = (C, rolle) => renderToStaticMarkup(createElement(C, { ...props, rolle }));

const SCHREIB = [">✎<", ">🗑<", "offen — bezahlt?", "dokument-geprueft", "dokument-unklar", "ungültig<"];
const gesehen = (m) => SCHREIB.filter((k) => m.includes(k));

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => setVerlaufAkteur(null));

describe("QM: lesen ja, Schreibknöpfe nein", () => {
  beforeEach(() => setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" }));

  it("Schulungen: weder ✎/🗑 noch « bezahlt? » — der Stand bleibt lesbar", () => {
    const m = html(SchulungenTab, "qm");
    expect(m).toContain("SiPO-Auffrischung");
    expect(m).toContain("🔒");
    expect(gesehen(m)).toEqual([]);
    expect(m).toContain("⏳ offen");
  });

  it("PSA & Kleidung: Artikel und Bestellung ohne ✎/🗑", () => {
    const m = html(PsaKleidungTab, "qm");
    expect(m).toContain("Arbeitshandschuhe");
    expect(gesehen(m)).toEqual([]);
  });

  it("Dokumente eines Mitarbeiters: keine Prüf-, Lösch- oder Bearbeitungsknöpfe; « anfordern » gesperrt", () => {
    const m = html(MaDokumente, "qm");
    expect(m).toContain("SiPO-Schein");
    expect(gesehen(m)).toEqual([]);
    const knopf = m.match(/<button[^>]*data-anker="verwaltung\.dokument-anfordern"[^>]*>/);
    expect(knopf && knopf[0]).toMatch(/disabled=""/);
  });
});

describe("Verwaltung (Kontrolle): alle Knöpfe bleiben", () => {
  beforeEach(() => setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" }));
  it("Schulungen, PSA, Dokumente zeigen ihre Schreibknöpfe", () => {
    expect(gesehen(html(SchulungenTab, "verwaltung"))).toEqual(expect.arrayContaining([">✎<", ">🗑<", "offen — bezahlt?"]));
    expect(gesehen(html(PsaKleidungTab, "verwaltung"))).toEqual(expect.arrayContaining([">✎<", ">🗑<"]));
    const d = html(MaDokumente, "verwaltung");
    expect(gesehen(d)).toEqual(expect.arrayContaining([">🗑<", "dokument-unklar"]));
    expect(d.match(/<button[^>]*data-anker="verwaltung\.dokument-anfordern"[^>]*>/)[0]).not.toMatch(/disabled=""/);
  });
});

// ------------------------------------------------------------
//  Befund 1 (Koordinator, Etappe 3) — Schulungskosten sind Beträge je Person.
//  Inhaber-Entscheid: QM ohne € je Person. Anzeige, keine Rechte-Änderung.
// ------------------------------------------------------------
import { zeigtSchulungsEuro } from "../schulungBetraege.js";

describe("Schulungen: Beträge je Person nur für Schreibende oder sonder.verdienst_je_person", () => {
  it("QM liest Thema, Person und Zahlungsstand — aber keinen Euro", () => {
    setVerlaufAkteur({ name: "QM", rolle: "qm", drole: "qm" });
    const m = html(SchulungenTab, "qm");
    expect(m).toContain("SiPO-Auffrischung");
    expect(m).toContain("Dorian Hellmann");
    expect(m).not.toContain("€");
    expect(m).not.toContain("320,00");
  });
  it("die Verwaltung (trägt die Kosten ein) sieht Betrag und Summen", () => {
    setVerlaufAkteur({ name: "V", rolle: "verwaltung", drole: "verwaltung" });
    const m = html(SchulungenTab, "verwaltung");
    expect(m).toContain("320,00");
    expect(m).toContain("Kosten gesamt");
  });
  it("die Regel: schreiben ODER Verdienst-Recht; ohne beides kein Euro", () => {
    expect(zeigtSchulungsEuro("verwaltung", null)).toBe(true);
    expect(zeigtSchulungsEuro("qm", "🔒 nein")).toBe(false);
    expect(zeigtSchulungsEuro("lohn", "🔒 nein")).toBe(true);
    expect(zeigtSchulungsEuro("chefin", "🔒 nein")).toBe(true);
    expect(zeigtSchulungsEuro("", "🔒 nein")).toBe(false);
  });
});
