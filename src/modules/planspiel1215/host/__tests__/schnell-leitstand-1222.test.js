// ============================================================
//  C2-VITESSE 1222 — leitstandLesen avec et sans `vorziehen` (perf:planspiel_schnell_1222) : le MÊME objet, les mêmes lectures une fois
//  chacune ; avec lui, l'horaire des LN et la mesure partent avec la première vague. Sans lui (Leitstand, Lage) : l'ordre d'hier. INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";

const LOG = []; let T0 = 0; const L = 30;
const warte = (name, wert) => { LOG.push({ name, s: Date.now() - T0 }); return new Promise((r) => setTimeout(() => r(wert), L)); };
const W = { daten: null };
vi.mock("../../../../lib/storage.js", async (orig) => { const o = await orig(); return { ...o, sGet: (k, fb) => warte(`sGet ${k}`, k === "state:ln" ? W.daten.lnState : fb), sGetStand: (k, fb) => warte(`sGetStand ${k}`, { wert: fb, gefallen: null }) }; });
vi.mock("../../../../data/repositories/planung.js", async (orig) => { const o = await orig(); return { ...o, planungRepository: { ...o.planungRepository, listWeeks: () => warte("plan:index", W.daten.weeks.map((w) => w.tag)) }, wochenLesen: (tags) => warte("wochenLesen", W.daten.weeks.filter((w) => tags.includes(w.tag))) }; });
vi.mock("../../../projekte/lnVersand/lnVersandDaten.js", async (orig) => ({ ...(await orig()), lnMailAn: () => true }));
vi.mock("../../../../supabase.js", () => ({ UMGEBUNG: "staging", IST_STAGING: true, supabaseSpeicher: null, sitzungOertlichSchliessen() {}, supabase: { auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  from: (t) => { const q = { select: () => q, eq: () => q, is: () => q, not: () => q, in: () => q, order: () => q, limit: () => q, then: (ok, no) => warte(`tabelle ${t}`, { data: [{ projekt_key: 7, aktiv: true, plan: { tag: 1 } }], error: null }).then(ok, no) }; return q; },
  rpc: async (n, a) => warte(`rpc ${n} ${JSON.stringify(a || {})}`, n === "zwilling_messung_lesen" ? { data: { quellen: { a: 1 }, stand: "S" }, error: null } : { data: null, error: { message: "Banc" } }) } }));

const { schalterLeserSetzen } = await import("../../../../lib/schalterKarte.js");
const { _readFromFuerBank } = await import("../../../../data/backendFlag.js");
const { setDemo } = await import("../../../../lib/storage.js");
const { welt, KARTE } = await import("../../../zwillingRegler/leitstand/__tests__/hotfix-schnell-1214/welt.js");
const { leitstandLesen } = await import("../../../zwillingRegler/leitstand/laden.js");
const { schnellSetzen, leitstandVorziehen, moduleVorwaermen } = await import("../schnell1222.js");
const HEUTE = "2026-12-14", K = { ...KARTE, "zwilling:messung_alles_1213": "an", "zwilling:q1_konzept_1213": "an" };
beforeAll(() => { setDemo(true); W.daten = welt({ heute: HEUTE }).daten; });
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); schnellSetzen(null); });
const P = () => { const r = (n, v) => () => warte(`porte ${n}`, v); return { historieLesen: r("historie", { zeilen: [] }), historieSpanne: r("historie", { zeilen: [] }), fristenWirksam: r("fristen", { fristen: [] }), ersatzOffen: r("ersatz", []), vorausblickFakten: r("vorausblick", { regeln: [] }), vorwarnungMelden: () => {} }; };
const lauf = async (an, profil, opt = {}) => {
  schalterLeserSetzen(() => K); _readFromFuerBank(K); schnellSetzen(an); if (an) await moduleVorwaermen(); LOG.length = 0; T0 = Date.now();
  const r = await leitstandLesen(HEUTE, { porten: P(), profil, ...opt }); const n = LOG.map((x) => x.name);
  return { r: JSON.parse(JSON.stringify({ ...r, stand: "Z" })), n, vor: (a, b) => n.findIndex((x) => x.startsWith(a)) < n.findIndex((x) => x.startsWith(b)) };
};
describe("leitstandLesen · vorziehen", () => {
  for (const profil of ["chefin", "master", "projektmanager", "einsatzleiter"]) it(`${profil} : même objet, mêmes lectures ; LN et mesure avant les semaines`, async () => {
    await lauf(false, profil); await lauf(true, profil, { vorziehen: leitstandVorziehen });   // modules chargés
    const ohne = await lauf(false, profil), aus = await lauf(false, profil, { vorziehen: leitstandVorziehen }), an = await lauf(true, profil, { vorziehen: leitstandVorziehen });
    expect(aus.r).toEqual(ohne.r); expect(an.r).toEqual(ohne.r); expect([...aus.n].sort()).toEqual([...ohne.n].sort()); expect([...an.n].sort()).toEqual([...ohne.n].sort());
    expect(ohne.r.weeks.length).toBeGreaterThan(0); expect(ohne.r.lnVersand).toEqual([{ projekt_key: "7", aktiv: true, plan: { tag: 1 } }]); expect(ohne.r.messung.gelesen).toBe(true);
    for (const x of [ohne, aus]) { expect(x.vor("wochenLesen", "tabelle ln_mail")).toBe(true); expect(x.vor("tabelle ln_mail", "rpc zwilling_messung")).toBe(true); }
    expect(an.vor("tabelle ln_mail", "wochenLesen")).toBe(true); expect(an.vor("rpc zwilling_messung", "wochenLesen")).toBe(true);
  }, 60000);
});
