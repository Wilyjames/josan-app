// ============================================================
//  P067-6 (parcours 067, 11.11.2026) — le Tausch et le Vorschuss de la démo vivent UNE fois,
//  dans le magasin où l'app les crée (state:sonstige_antraege), dans les DEUX mondes :
//   · le monde de banc (scripts/r33/boot-bank/welt.mjs verse chaque clé de demoStates) ;
//   · la démo du navigateur (App.jsx appelle seedeDemoSonstigeAntraege).
//  Les deux lisent la même saat (modules/antraege/demoSonstige.js).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { demoData } from "../../lib/demoData.js";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { seedeDemoSonstigeAntraege, SONSTIGE_KEY } from "../../modules/antraege/repository.js";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const ohneZeit = (l) => (l || []).map((x) => { const r = { ...x }; for (const k of ["createdAt", "updatedAt", "am", "startIso"]) delete r[k]; return r; });

describe("P067-6 · un seul Tausch, un seul Vorschuss, au bon magasin", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

  it("demoStates : l'ancien magasin ne porte que Urlaub/Krank ; sonstige_antraege porte le Tausch et le Vorschuss", () => {
    const S = demoData().demoStates;
    expect((S.antraege || []).map((a) => a.typ).filter((t) => t !== "urlaub" && t !== "krank")).toEqual([]);
    expect(S.sonstige_antraege.antraege.map((a) => [a.typ, a.name, a.status])).toEqual([
      ["tausch", "Arvid Brachfeld", "beantragt"], ["vorschuss", "Joris Fernbach", "beantragt"]]);
  });

  it("navigateur : seedeDemoSonstigeAntraege écrit EXACTEMENT la saat de demoStates (mêmes personnes, même semaine)", async () => {
    const d = demoData();
    seedeDemoSonstigeAntraege(d.stammdaten.mitarbeiter, d.weeks[d.weeks.length > 1 ? 1 : 0]);
    const S = await sGet(SONSTIGE_KEY, null);
    expect(ohneZeit(S.antraege)).toEqual(ohneZeit(d.demoStates.sonstige_antraege.antraege));
    expect(ohneZeit(S.checkins)).toEqual(ohneZeit(d.demoStates.sonstige_antraege.checkins));
  });

  it("monde de banc (PGlite, toutes les migrations) : le Tausch est dans state:sonstige_antraege, plus dans state:antraege", async () => {
    const { db } = await weltBauen({ log: () => {} });
    const lies = async (k) => { const r = await db.query("select value from public.app_state where key = $1", [k]); return r.rows.length ? JSON.parse(r.rows[0].value) : null; };
    const alt = await lies("state:antraege");
    const neu = await lies("state:sonstige_antraege");
    expect(alt.filter((a) => a && (a.typ === "tausch" || a.typ === "vorschuss"))).toEqual([]);
    expect(neu.antraege.filter((a) => a.typ === "tausch").map((a) => a.name)).toEqual(["Arvid Brachfeld"]);
    expect(neu.antraege.filter((a) => a.typ === "vorschuss").map((a) => a.name)).toEqual(["Joris Fernbach"]);
  }, 240000);
});
