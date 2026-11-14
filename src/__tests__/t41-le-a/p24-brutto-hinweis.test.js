// ============================================================
//  14.11.2026 · P1 P24 (train 41, couloir LE-a) — QCM K18.25 « Brutto ist
//  keine Lohnabrechnung » (source feat/qcm-los-b2 93dce2926d, partie
//  Brutto seule ; W1D.1/W1D.3 = P23/P08 du couloir LM), derrière
//  read_from["lohn:brutto_hinweis"] (AUS par défaut).
//   ① AUS : l'en-tête du Mitarbeiter-Verlauf d'avant (pas de ligne « Hinweis ») ;
//   ② EIN : la phrase dans l'en-tête de l'export ;
//   ③ LohnBereich : sous la somme, PDF et Excel du Lohn-Monat, tout derrière
//     bruttoHinweisAn() ; le DATEV ne porte jamais la phrase.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";

const SCH = vi.hoisted(() => ({ an: false }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => (k === "lohn:brutto_hinweis" ? SCH.an : false) }));
const { mitarbeiterVerlaufDokument } = await import("../../modules/lohn/export.js");
const { LOHN_BRUTTO_HINWEIS, BRUTTO_HINWEIS_SCHALTER } = await import("../../modules/lohn/bruttoHinweis.js");

const dok = () => mitarbeiterVerlaufDokument({ name: "P-TEST-01", periode: "monat", verlauf: { rows: [] }, detail: [], konfig: {} });
const metaText = (d) => JSON.stringify(d && d.meta);
afterEach(() => { SCH.an = false; });

describe("P24 · lohn:brutto_hinweis", () => {
  it("le nom et la phrase", () => {
    expect(BRUTTO_HINWEIS_SCHALTER).toBe("lohn:brutto_hinweis");
    expect(LOHN_BRUTTO_HINWEIS).toMatch(/interne Grundlage, keine Lohnabrechnung/);
  });
  it("① AUS : l'en-tête d'avant", () => {
    const d = dok();
    expect(metaText(d)).not.toContain("Hinweis");
    expect(metaText(d)).not.toContain(LOHN_BRUTTO_HINWEIS);
  });
  it("② EIN : la phrase dans l'en-tête de l'export", () => {
    SCH.an = true;
    expect(metaText(dok())).toContain(LOHN_BRUTTO_HINWEIS);
  });
  it("③ LohnBereich : écran, PDF, Excel derrière l'interrupteur ; DATEV jamais", () => {
    const LB = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(LB).toContain('{bruttoHinweisAn() && <tr><td colSpan={20} className="hint" data-testid="lohn-brutto-hinweis">{tt(LOHN_BRUTTO_HINWEIS)}</td></tr>}');
    expect(LB).toContain('...(bruttoHinweisAn() ? [[tt("Hinweis"), tt(LOHN_BRUTTO_HINWEIS)]] : [])');
    expect(LB).toContain('(bruttoHinweisAn() ? " · " + tt(LOHN_BRUTTO_HINWEIS) : "")');
    expect((LB.match(/LOHN_BRUTTO_HINWEIS/g) || []).length, "import + 3 places").toBe(4);
  });
});
