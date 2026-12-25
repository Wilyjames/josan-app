// ============================================================
//  Z1 · C16 + C-reste (13.12.2026) — BANC « CLÉ ÉTEINTE = RENDU D'HIER » (clé zwilling:concept_reste_1213).
//  Les références `fixtures/conceptReste-vorher.json` ont été rendues sur la tête de fusion f3f33bb1ab SANS les lignes du lot
//  (worktree, diff du lot retiré — le passage design HF a changé les tailles de la bande depuis), avec le
//  même monde inventé et les mêmes clés allumées (bande, chaîne, Regelkreis, Regler). Clé absente, « aus » ou carte
//  illisible : la bande, la « Kette der Stunde », « Mein Regelkreis » et la matrice du Regler sont IDENTIQUES à l'octet ;
//  les listes du Kompass et du Radar sont rendues telles quelles (même objet) ; rien n'est lu.
//  Fusion Z1 (13.12) : références re-rendues après les lots fix5 (pastille « geplant »), fix1 (conditions sur 4 semaines à venir,
//  System « nicht gemessen ») et HF design (paliers --fs-*) — seuls écarts vérifiés, rien de la clé concept_reste.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { WEEKS, LN_STATE, FAELLE, JETZT } from "./fixtures/conceptReste.js";
// 25.12.2026 (LOTS-RESTES, défaut vu par MAQUETTE) : « Warum? » ne répète plus la phrase de la ligne. Ce seul tri est mis de côté ici, pour que TOUT le reste
// se compare encore à l'octet ; ce qu'il retire, et qu'il ne retire rien d'autre, se prouve dans src/lib/__tests__/zeitpunkt-1225.test.jsx.
vi.mock("../etape5/gesten.js", async (echt) => ({ ...(await echt()), warumZeilen: (k) => k }));
vi.mock("../../../lib/zeitPunkt1225.js", async (echt) => ({ ...(await echt()), zeitPunkt: (z) => z }));   // de même l'heure brute de la source, écrite « 24.12., 23:50 » depuis le 25.12.

const VORHER = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/conceptReste-vorher.json"), "utf8"));
const BASIS = { "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:modul_band_1213": "an", "zwilling:regler_1213": "an" };
vi.setConfig({ testTimeout: 120000 });

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function rendus() {
  const out = {};
  const Band = (await import("../etape5/ZwillingModulBand.jsx")).default;
  out.band = r(h(Band, { view: "plan", drole: "chefin", an: true, faelle: FAELLE.map((f) => ({ ...f, ziel: "plan" })), jetzt: JETZT, listeOffen: true }));
  const { StundenKetteAnsicht } = await import("../components/StundenKette.jsx");
  out.kette = r(h(StundenKetteAnsicht, { daten: { weeks: WEEKS, lnState: LN_STATE, soll: { soll: [] }, stand: JETZT }, faelle: FAELLE, heute: "2026-12-13", jetzt: new Date(JETZT), darf: true }));
  const PR = (await import("../etape4/ProfilRegelkreis.jsx")).default;
  out.regelkreis = r(h(PR, { drole: "einsatzleiter", kompass: { gelesen: true, aufgaben: FAELLE, stumm: [] } }));
  const { ReglerPanel } = await import("../etape7/ReglerSeite.jsx");
  out.regler = r(h(ReglerPanel, { porten: {}, tabStart: "uebersicht", start: { ziele: [], matrix: [{ profil: "lnb", konten: 2, abwesend: false, vertretung: "teamleiter", fristen: 1, zeilen: 111, stufen: { 1: 100, 2: 11 } }], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true } }));
  return out;
}

describe("clé éteinte : le rendu d'hier, à l'octet", () => {
  for (const [name, extra] of [["absente", {}], ["« aus »", { "zwilling:concept_reste_1213": "aus" }], ["« AN » mal écrit", { "zwilling:concept_reste_1213": "AN" }]]) {
    it(`clé ${name} : bande, chaîne, Regelkreis, Regler identiques à la référence d'avant`, async () => {
      await lade({ ...BASIS, ...extra });
      const { _conceptPlanSetzen } = await import("../conceptReste/laden.js");
      const { planSchichten } = await import("../conceptReste/plan.js");
      _conceptPlanSetzen({ schichten: planSchichten(WEEKS, { lnState: LN_STATE }), lnState: LN_STATE, durchState: {} });   // même posé, rien ne doit servir
      const jetzt = await rendus();
      for (const k of Object.keys(VORHER)) expect(jetzt[k], k).toBe(VORHER[k]);
    });
  }
  it("les listes du Kompass et du Radar : le même objet, rien de trié", async () => {
    await lade(BASIS);
    const { kompassNachEffekt, radarNachEffekt } = await import("../conceptReste/listen.js");
    const { planSchichten } = await import("../conceptReste/plan.js");
    const plan = { schichten: planSchichten(WEEKS, {}) };
    const k = { gelesen: true, aufgaben: FAELLE, stumm: [] };
    const rad = { gelesen: true, fakten: FAELLE, stumm: [], gesamt: 4 };
    expect(kompassNachEffekt(k, plan)).toBe(k);
    expect(radarNachEffekt(rad, plan)).toBe(rad);
  });
  it("rien n'est lu : le crochet commun ne lance aucune lecture", async () => {
    await lade(BASIS);
    vi.doMock("../../../data/repositories/planung.js", () => { throw new Error("lecture interdite sous AUS"); });
    const L = await import("../conceptReste/laden.js");
    const { useConceptPlan } = L;
    const Probe = () => { const p = useConceptPlan(true); return h("i", null, p === null ? "null" : "x"); };
    expect(r(h(Probe))).toBe("<i>null</i>");
    vi.doUnmock("../../../data/repositories/planung.js");
  });
});
