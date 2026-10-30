// ============================================================
//  26.10.2026 · DÉCISIONS DE WILFRID — « le GF-Cockpit lit l'année en cours,
//  par la même fonction que la Statistik "Jahr" » ; « surtout si tous les
//  Kosten remontent » ; Leerstand « au total entreprise » ; carburant « payé,
//  sinon estimation ».
//  MESURÉ AVANT (démo) : Cockpit 15 240 € de Kosten, Statistik 17 030 € — le
//  Cockpit additionnait ses propres sources, sans période, et la Statistik
//  laissait le Leerstand hors du total.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { firmenErgebnis, rentabilitaetGesamt, mitFirmenSeaue, lohnDatenFehlenIn, kostenPostenAus } from "../firmenkosten.js";
import { buildGeld, normFin } from "../../../lib/geld.js";
import { demoData } from "../../../lib/demoData.js";

const lies = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const ct = (x) => Math.round((+x || 0) * 100);

let D, fin, ST;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  D = demoData(); fin = normFin({});
  // une Baustelle réelle de la démo, pour des positions DIRECTES (une position pauschal se lit sous Kfz, LNS-007)
  const B = buildGeld(D, fin, {}).all.map((e) => e.baustelle).find((x) => x && x !== "—");
  ST = { zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set(), alleKosten: [
    { id: "p-mat", kategorie: "material", betrag: 400, datum: "2026-10-05", baustelle: B, verteilungsregel: "direkt" },
    { id: "p-uk", kategorie: "unterkunft", betrag: 900, datum: "2026-10-01", baustelle: B, verteilungsregel: "direkt" },
    { id: "p-leer", kategorie: "unterkunft", betrag: 350, datum: "2026-10-01", baustelle: null, leerstand: true, wirkung: "nicht_umlegen" },
    { id: "p-alt", kategorie: "material", betrag: 77, datum: "2025-03-01", verteilungsregel: "pauschal_gleich" },
  ] };
});
afterAll(() => vi.useRealTimers());

describe("une année, une rechnung", () => {
  it("le Cockpit lit EXACTEMENT ce que la Statistik « Jahr » compose", () => {
    const anker = new Date();
    const J = firmenErgebnis({ data: D, fin, st: ST, quellen: { antraege: [], schulungen: [], buero: [], bueroKonfig: {} }, periode: "jahr", anker });
    const geld = buildGeld(D, fin, {});
    const roh = rentabilitaetGesamt({ geld, st: ST, periode: "jahr", anker });
    const statistik = mitFirmenSeaue(roh, { geld, sd: D.stammdaten, quellen: { antraege: [], schulungen: [], buero: [], bueroKonfig: {} },
      lohnDatenFehlen: lohnDatenFehlenIn(geld, roh), periode: "jahr", anker });
    expect(J.res.summe).toEqual(statistik.res.summe);
  });

  it("le Leerstand entre au total ; 2025 n'entre pas dans 2026", () => {
    const J = firmenErgebnis({ data: D, fin, st: ST, quellen: null, periode: "jahr", anker: new Date() });
    const s = J.res.summe;
    const zeilenCt = J.res.zeilen.reduce((a, z) => a + ct(z.kosten), 0);
    const seaueCt = (s.seaue || []).reduce((a, x) => a + ct(x.betrag), 0);
    expect(ct(s.kosten)).toBe(zeilenCt + seaueCt);
    expect((s.seaue || []).find((x) => x.art === "gemeinkosten").betrag).toBe(350);
    expect(ct(s.gewinn)).toBe(ct(s.erloes) - ct(s.kosten));
  });

  it("les postes du Cockpit refont la somme au centime, chacun sous son nom", () => {
    const J = firmenErgebnis({ data: D, fin, st: ST, quellen: null, periode: "jahr", anker: new Date() });
    const p = kostenPostenAus(J.res.summe);
    expect(p.reduce((a, x) => a + ct(x.betrag), 0)).toBe(ct(J.res.summe.kosten));
    expect(p.map((x) => x.key)).toEqual(expect.arrayContaining(["lohn", "material", "unterkunft", "ohneBaustelle"]));
  });

  it("les deux écrans appellent cette porte, et le Cockpit sur l'année", () => {
    const gf = lies("../../koordination/components/GfCockpit.jsx");
    // K4 · Audit 27 (30.10) : Monat / Quartal / Jahr au choix — l'année reste le DÉFAUT (hook et état initial), et la période passe par la MÊME porte.
    expect(gf).toMatch(/function useGfZahlen\(\{[^)]*periode = "jahr"/);
    expect(gf).toContain('useState(() => ({ periode: "jahr", anker: new Date() }))');
    expect(gf).toMatch(/firmenErgebnis\(\{[^}]*periode, anker: anker \|\| new Date\(\) \}\)/);
    expect(gf).not.toMatch(/for \(const id in G\.lohnBy\) lohn \+=/);
    const sb = lies("../components/StatistikBereich.jsx");
    expect(sb).toContain("const res = rentabilitaetGesamt({ geld, st, besondereKosten, periode, anker, sortBy });");
    expect(sb).toContain("mitFirmenSeaue(basis.res,");
  });
});
