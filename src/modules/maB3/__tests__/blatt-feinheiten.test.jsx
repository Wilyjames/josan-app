// B3 · Feinheiten der Feuilles (css kzxl, B3-3 / B3-4). Je Punkt ein Banc + ein Mutant (ROT) :
//  · Datum « 29.10. » (nicht « 29.10.. ») in Konto und Material-BS ; · Konto : echtes Minus U+2212 ; · Schließen = var(--mx-ziel) ;
//  · Besonderheit : Label « Wofür », Wert « Besonderheit · <Grund> » (wie die Palette : 'Besonderheit · '+grund, bem darunter).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import TankBlattKonto from "../TankBlattKonto.jsx";
import TankBlattDetail from "../TankBlattDetail.jsx";

const lies = (n) => readFileSync(fileURLToPath(new URL("../" + n, import.meta.url)), "utf8");
const KONTO = lies("TankBlattKonto.jsx"), BS = lies("MaterialBlattBs.jsx"), CSS = lies("ma-b3.css");
const konto = () => renderToStaticMarkup(<TankBlattKonto saldo={-3.2} bewegungen={[{ id: "b1", betrag: -3.2, grund: "tankbeleg_differenz", createdAt: "2026-10-29T10:00:00Z" }]} lohnabzuege={[]} />);
// Die Datums-Funktion aus der QUELLE (Mutanten verändern die Quelle, nicht das Ergebnis)
const kurzTagAus = (q) => new Function("iso", "return (" + /const kurzTag = (\(iso\) => \{[\s\S]*?\});\n/.exec(q)[1] + ")(iso);");

describe("B3-3 · Konto-Feuille", () => {
  it("Datum « 29.10. », kein Doppelpunkt", () => {
    const h = konto(); expect(h).toContain("29.10."); expect(h).not.toContain("29.10..");
  });
  it("Mutant : der alte « + \".\" » in der Quelle → « 29.10.. » (ROT) — Konto und Material-BS", () => {
    for (const q of [KONTO, BS]) {
      expect(kurzTagAus(q)("2026-10-29T10:00:00Z")).toBe("29.10.");
      const mut = q.replace('month: "2-digit" }) : ""', 'month: "2-digit" }) + "." : ""');
      expect(mut).not.toBe(q); expect(kurzTagAus(mut)("2026-10-29T10:00:00Z")).toBe("29.10..");
    }
  });
  it("echtes Minuszeichen U+2212 (Saldo und Verlauf), kein Bindestrich", () => {
    const h = konto(); expect(h).toContain("−3,20"); expect(h).not.toMatch(/>-3,20/);
  });
  it("Mutant : Bindestrich in der QUELLE statt U+2212 → ROT", () => {
    const f = (q) => new Function("t", "return (" + /const minus = (\(t\) => [^;\n]*);/.exec(q)[1] + ")(t);")("-3,20");
    expect(f(KONTO)).toBe("−3,20");
    const mut = KONTO.replace('.replace(/^-/, "\\u2212")', '.replace(/^-/, "-")'); expect(mut).not.toBe(KONTO);
    expect(f(mut)).toBe("-3,20");
  });
  it("Schließen = var(--mx-ziel) (44), nicht 34", () => {
    expect(konto()).toContain('class="mx-x mxb3-x"');
    expect(/\.maapp \.mx-sh-h \.mx-x\.mxb3-x\{width:var\(--mx-ziel\);height:var\(--mx-ziel\)\}/.test(CSS)).toBe(true);
  });
  it("Mutant : 34px statt Jeton → ROT", () => {
    const REGEL = /\.mx-x\.mxb3-x\{width:var\(--mx-ziel\);height:var\(--mx-ziel\)\}/;
    expect(REGEL.test(CSS.replace("width:var(--mx-ziel);height:var(--mx-ziel)", "width:34px;height:34px"))).toBe(false);
  });
});

describe("B3-4 · Besonderheit wie die Palette", () => {
  const detail = (extra) => renderToStaticMarkup(<TankBlattDetail anfrage={{ id: "a1", status: "angenommen", besonderheit: true, createdAt: "2026-11-02T08:00:00Z", ...extra }} />);
  it("Label « Wofür », Wert « Besonderheit · Materialabholung »", () => {
    const h = detail({ besonderheitGrund: "Materialabholung" });
    expect(h).toContain("Wofür"); expect(h).toContain("Besonderheit · Materialabholung");
  });
  it("Werkstatt : « Besonderheit · Werkstatt » + darunter « Inspektion FZ-07 nach Schichtende »", () => {
    const h = detail({ besonderheitGrund: "Werkstatt", werkstattTermin: { art: "inspektion", fahrzeugId: "FZ-07", zeitpunkt: "nach_schichtende" } });
    expect(h).toContain("Besonderheit · Werkstatt"); expect(h).toContain("<span>Inspektion FZ-07 nach Schichtende</span>");
  });
  it("Mutant : die alte Anzeige (Label « Besonderheit », Wert = Grund) wäre ROT", () => {
    const alt = (h) => /<small>Besonderheit<\/small><b>Materialabholung<\/b>/.test(h);
    expect(alt(detail({ besonderheitGrund: "Materialabholung" }))).toBe(false);
    expect(alt('<small>Besonderheit</small><b>Materialabholung</b>')).toBe(true);
  });
});
