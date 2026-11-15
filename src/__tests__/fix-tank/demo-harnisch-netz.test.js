// 09.11 · APRÈS-A (ordre de A) — plan_wochen (planung.js · listWeeksTables) et schulungen (eigene-unterweisungen.js)
// se taisent aussi en DEMO et dans le harnais DEV (?dev=ma sans welt=palette, ?dev=dispo…), pas seulement en palette.
// Mesure du 08.11 (audit des états, f993b27f95) : sous ?dev=ma&mid=enno-sandmark, Tank et Profil appelaient la PRODUCTION.
// Espion : le client Supabase est remplacé, chaque `.from()` compte comme un appel réseau.
// Témoin : sans harnais ni DEMO, l'espion DOIT voir l'appel (sinon le banc ne prouve rien).
// Mutants : garde retirée → l'espion voit l'appel sous ?dev=ma ; harnais non reconnu → idem.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const etat = vi.hoisted(() => ({ demo: false, appels: [] }));
const kette = () => {
  const k = {}; for (const m of ["select", "not", "is", "order", "limit", "eq"]) k[m] = () => k;
  k.then = (res) => res({ data: [], error: null }); return k;
};
vi.mock("../../supabase.js", () => ({ supabase: { from: (t) => { etat.appels.push(t); return kette(); } } }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, get DEMO() { return etat.demo; }, sGet: async () => ({ schulungen: [] }) };
});

const { demoOhneNetz, harnischOhneNetz } = await import("../../lib/demoWeltNetz.js");
const { eigeneUnterweisungen } = await import("../../lib/eigene-unterweisungen.js");
const { _listWeeksTablesBanc } = await import("../../data/repositories/planung.js");

const vorher = globalThis.location;
const suche = (s) => { globalThis.location = { search: s }; };
beforeEach(() => { etat.demo = false; etat.appels.length = 0; });
afterEach(() => { globalThis.location = vorher; });

async function netzAppelle() {
  etat.appels.length = 0;
  await _listWeeksTablesBanc().catch(() => {});
  await eigeneUnterweisungen("ma-1").catch(() => {});
  return [...etat.appels];
}

describe("DEMO / harnais · plan_wochen et schulungen ne partent pas", () => {
  it("harnais reconnu en DEV seulement, quel que soit le monde", () => {
    expect(harnischOhneNetz(true, "?dev=ma&mid=enno-sandmark")).toBe(true);
    expect(harnischOhneNetz(true, "?dev=dispo&welt=komm")).toBe(true);
    expect(harnischOhneNetz(true, "?demo=ma")).toBe(true);
    expect(harnischOhneNetz(true, "")).toBe(false);
    expect(harnischOhneNetz(false, "?dev=ma")).toBe(false);
    expect(demoOhneNetz(true)).toBe(true);
  });
  it("témoin : sans harnais ni DEMO, l'espion voit plan_wochen ET schulungen", async () => {
    suche("");
    expect(await netzAppelle()).toEqual(["plan_wochen", "schulungen"]);
  });
  it("?dev=ma (monde démo, sans palette) : 0 appel", async () => {
    suche("?dev=ma&mid=enno-sandmark");
    expect(await netzAppelle()).toEqual([]);
  });
  it("?dev=ma&mid=sverre-morgental (vide) et ?dev=dispo&welt=komm : 0 appel", async () => {
    suche("?dev=ma&mid=sverre-morgental"); expect(await netzAppelle()).toEqual([]);
    suche("?dev=dispo&welt=komm"); expect(await netzAppelle()).toEqual([]);
  });
  it("DEMO (storage.js) sans harnais : 0 appel", async () => {
    suche(""); etat.demo = true;
    expect(await netzAppelle()).toEqual([]);
  });
});

const PLAN = readFileSync(fileURLToPath(new URL("../../data/repositories/planung.js", import.meta.url)), "utf8");
const UW = readFileSync(fileURLToPath(new URL("../../lib/eigene-unterweisungen.js", import.meta.url)), "utf8");
const planStill = (q) => /async function listWeeksTables\(\) \{ if \(demoWeltOhneNetz\(\)\) return null; if \(demoOhneNetz\(DEMO\)\) return null;/.test(q);
const uwStill = (q) => / {2}if \(demoOhneNetz\(DEMO\)\) return r; if \(!r\.ok/.test(q);
describe("Mutants", () => {
  it("les deux gardes sont posées", () => { expect(planStill(PLAN)).toBe(true); expect(uwStill(UW)).toBe(true); });
  it("garde de listWeeksTables retirée → ROUGE", () => {
    const mut = PLAN.replace(" if (demoOhneNetz(DEMO)) return null;", "");
    expect(mut).not.toBe(PLAN); expect(planStill(mut)).toBe(false);
  });
  it("garde d'eigeneUnterweisungen retirée → ROUGE", () => {
    const mut = UW.replace("  if (demoOhneNetz(DEMO)) return r; ", "  ");
    expect(mut).not.toBe(UW); expect(uwStill(mut)).toBe(false);
  });
  it("Mutant exécuté : demoOhneNetz qui laisse passer (l'état d'avant) → l'espion voit les deux tables sous ?dev=ma", async () => {
    vi.resetModules();
    vi.doMock("../../lib/demoWeltNetz.js", async (orig) => ({ ...(await orig()), demoOhneNetz: () => false }));
    const uw = await import("../../lib/eigene-unterweisungen.js");
    const pl = await import("../../data/repositories/planung.js");
    suche("?dev=ma&mid=enno-sandmark"); etat.appels.length = 0;
    await pl._listWeeksTablesBanc().catch(() => {}); await uw.eigeneUnterweisungen("ma-1").catch(() => {});
    expect(etat.appels).toEqual(["plan_wochen", "schulungen"]);
    vi.doUnmock("../../lib/demoWeltNetz.js");
  });
});
