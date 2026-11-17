// K4 · DOK-BOOT 30.10.2026 (#43 6515725237) — Laden schreibt keine NEUE VERSION von state:dokumente.
// Prod-Form : Ketten nach der Doku-Rettung (doppelte version), letzte Fassung 29.10. 15:25Z, Plan-Stand
// 30.10. 05:10Z (nach der Fassung, von niemandem abgeleitet). Ein Lade-Durchgang (Boot, keine Geste) darf
// nur GEBURTEN versuchen (`planfolger_geburt`) — nie eine neue Version (Wächter : nicht gedeckt).
// Nach einem Plan-Schreiben DIESER Sitzung (`anlass: "plan"`) bleibt die neue Version wie bisher.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";

const ABGLEICH = Symbol.for("josan.dokumentAblage.nachfuehrenAbgleich");
const FASSUNG_AM = "2026-10-29T15:25:00.000Z", PLAN_AM = "2026-10-30T05:10:00.000Z";

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-30T05:28:00Z")); vi.spyOn(console, "info").mockImplementation(() => {}); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.resetModules(); });

async function lauf({ anlass, mitKette = true }) {
  const S = await import("../../lib/storage.js"); S.setDemo(true);
  const P = await import("../../lib/dokument/planFolger.js");
  const data = (await import("../../lib/demoData.js")).demoData();
  for (const w of data.weeks) for (const b of (w.blocks || [])) for (const d of (b.days || [])) if (d) d.stand = { am: PLAN_AM, von: "Dispo früh" };
  const rufe = [];
  const ablage = {
    nachfuehren: async (a) => { rufe.push({ id: a.id, vorlage: a.vorlage, am: a.am }); return { refus: { code: "42501" } }; },
    [ABGLEICH]: async () => ({
      pruefe: () => null, gesehen: () => {},
      // Rettungskette : Sicherung b3 (v3) und archivierte Nacharbeit x3 (v3), gleiche Nummer.
      letzte: (auftrag) => (mitKette ? { id: "dok-x3-" + auftrag.vorlage, wurzel: "dok-b1-" + auftrag.vorlage, version: 3, vorlage: auftrag.vorlage,
        baustelle: auftrag.baustelle, erstelltAm: FASSUNG_AM, erstelltVon: "Rettung", zustand: "archiviert" } : null),
    }),
  };
  const b = await P.planFolgen(data, { ablage, von: "Bank", ...(anlass ? { anlass } : {}) });
  return { b, rufe };
}

describe("K4 · DOK-BOOT 30.10 · Lade-Durchgang nach der Doku-Rettung", () => {
  it("bestehende Kette, Plan danach gestempelt, anlass laden : kein nachfuehren", async () => {
    const { b, rufe } = await lauf({ anlass: "laden" });
    expect(b.grappen).toBeGreaterThan(0);
    expect(rufe, "Lade-Durchgang : keine neue Version ohne Geste").toEqual([]);
    expect(b.gehalten).toBeGreaterThan(0);
  });
  it("keine Kette, anlass laden : die Geburt bleibt (planfolger_geburt)", async () => {
    const { rufe } = await lauf({ anlass: "laden", mitKette: false });
    expect(rufe.length).toBeGreaterThan(0);
  });
  it("bestehende Kette, anlass plan (eigenes Plan-Schreiben) : neue Version wie bisher, am Plan-Stand", async () => {
    const { rufe } = await lauf({ anlass: "plan" });
    expect(rufe.length).toBeGreaterThan(0);
    expect(rufe.every((r) => r.am === PLAN_AM)).toBe(true);
  });
  it("planFolgenAufGeraet reicht anlass durch, App.jsx setzt laden ohne eigenes Plan-Schreiben", () => {
    const pf = fs.readFileSync(new URL("../../lib/dokument/planFolger.js", import.meta.url), "utf8");
    expect(pf).toMatch(/planFolgen\(data, \{ ablage: aufKoepfen \|\| ablage, von, anlass, freigabe, nurGruppe, nachKommando \}\)/);   // acte de registre 17.11 (M6.DIAG) : `anlass` passe toujours, tel quel ; s'ajoutent les options du clic « Nach Plan aktualisieren » (absentes = passage d'avant)
    const app = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toMatch(/planGeschriebenAbonnieren\(\(\)=>\{planGeschrieben\.current=true;/);
    expect(app).toMatch(/const anlass=planGeschrieben\.current\?"plan":"laden";planGeschrieben\.current=false;/);
    expect(app).toMatch(/planFolgenAufGeraet\(data,\{ablage:dokumentAblage,von,wer,anlass\}\);if\(planAnlassBleibt\(anlass,b\)\)planGeschrieben\.current=true;/);
  });
});

// Auflage (a) PRÜFER-25, Koordinator #43 6516030244 : ein „plan“-Lauf, der nichts gemessen hat, verbraucht den Anlass nicht.
describe("K4 · DOK-BOOT Auflage (a) · der plan-Anlass bleibt, wenn der Lauf nichts gemessen hat", () => {
  async function geraet(opts) {
    const S = await import("../../lib/storage.js"); S.setDemo(true);
    const P = await import("../../lib/dokument/planFolger.js");
    const data = (await import("../../lib/demoData.js")).demoData();
    const ablage = { nachfuehren: async () => ({ art: "unveraendert" }) };
    const kopf = async () => ({ v: 5431, am: "2026-10-29T15:25:00.000Z" });
    return { P, data, lauf: (o = {}) => P.planFolgenAufGeraet(o.data || data, { ablage, von: "Bank", wer: "dispo|bank", kopf, darf: () => true, rechteFrist: 0, ...opts, ...o }) };
  }
  it("ohneRecht : plan bleibt, laden nicht", async () => {
    const { P, lauf } = await geraet({ darf: () => false, lager: null });
    const b = await lauf({ anlass: "plan" });
    expect(b.ohneRecht).toBe(true);
    expect(P.planAnlassBleibt("plan", b)).toBe(true);
    expect(P.planAnlassBleibt("laden", b)).toBe(false);
  });
  it("nichtGemessen (kein Plan gelesen) : plan bleibt", async () => {
    const { P, lauf } = await geraet({ lager: null });
    const b = await lauf({ anlass: "plan", data: { weeks: [] } });
    expect(b.nichtGemessen).toBe(true);
    expect(P.planAnlassBleibt("plan", b)).toBe(true);
  });
  it("geraetUebersprungen : plan bleibt ; ein gemessener plan-Lauf verbraucht ihn", async () => {
    const m = new Map();
    const lager = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
    const { P, lauf } = await geraet({ lager });
    const erst = await lauf({ anlass: "plan" });
    expect(erst.nichtGemessen).toBeFalsy();
    expect(erst.geraetUebersprungen).toBeFalsy();
    expect(P.planAnlassBleibt("plan", erst)).toBe(false);
    const zweit = await lauf({ anlass: "plan" });
    expect(zweit.geraetUebersprungen).toBe(true);
    expect(P.planAnlassBleibt("plan", zweit)).toBe(true);
  });
});
