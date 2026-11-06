// ============================================================
//  H2 · src/data/repositories/planung.js:1520 — `planRejeuErneut` (au retour
//  du réseau, « online ») : LA GARDE « überholt » SE FERME QUAND LA LECTURE
//  ÉCHOUE.
//
//  Au socle ca85b48a4 (ROUGE) : `try { jetzt = await sGet(...) } catch {}` —
//  une lecture qui lève laisse `jetzt` à null et la comparaison est sautée ;
//  une lecture ratée que `sGet` maquille en copie de l'appareil (miroir,
//  version oubliée) compare la semaine retenue à… elle-même. Dans les deux
//  cas la vieille semaine part aux tables.
//  Avec le correctif (VERT) : sans lecture FRAÎCHE du serveur (`frischGelesen`),
//  rien ne part, l'entrée reste « netz », intacte, et se retente au prochain
//  retour du réseau ; une lecture fraîche qui ne trouve plus la semaine dans
//  le KV la dit « überholt » (gardée, visible, jamais jetée).
//  Doublures en mémoire de supabase (rpc) et de storage.js (sGet,
//  frischGelesen). Aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {}, sGet: null, frisch: null }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      if (a && a.__error) return { data: null, error: a.__error };
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));
vi.mock("../../lib/storage.js", async (orig) => {
  const o = await orig();
  return {
    ...o,
    sGet: (...a) => (faux.sGet ? faux.sGet(...a) : o.sGet(...a)),
    frischGelesen: (...a) => (faux.frisch ? faux.frisch(...a) : o.frischGelesen(...a)),
  };
});

import * as P from "../../data/repositories/planung.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const TAG = "09.11-15.11.26";
const KEIN_NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
function woche(titel) {
  const b = emptyBlock();
  b.titles[0] = titel;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "DB Netz" };
  return { tag: TAG, monday: new Date(2026, 10, 9).toISOString(), blocks: [b] };
}
const ALT = packWeek(woche("Alt"));
const GEHALTEN = JSON.stringify(packWeek(woche("Offline gehalten")));
const gelesen = { struktur: "s", bloecke: ["h"] };
let store;
const geschrieben = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");

async function halten() {
  faux.antworten.plan_woche_lesen = { __error: KEIN_NETZ };
  await P.rejeuInDieTabellen("plan:week:" + TAG, GEHALTEN).catch(() => {});
  expect(P.planRejeuOffen().map((x) => x.grund)).toEqual(["netz"]);
  faux.antworten.plan_woche_lesen = { woche: ALT, gelesen };
  faux.antworten.plan_woche_schreiben = (a) => ({ ok: true, woche: a.p_woche, gelesen });
  faux.aufrufe = [];
}

beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === P.FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = []; faux.antworten = {}; faux.sGet = null; faux.frisch = null;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

describe("H2 · planung.js:1520 — planRejeuErneut : garde « überholt » fermée en cas d'échec", () => {
  it("① la lecture du KV LÈVE au retour du réseau → rien ne part, l'entrée reste « netz »", async () => {
    await halten();
    faux.sGet = async () => { throw new Error("Lesefrist abgelaufen"); };
    faux.frisch = () => false;
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(0);
    expect(geschrieben(), "une lecture ratée n'autorise aucune écriture").toHaveLength(0);
    const offen = P.planRejeuOffen();
    expect(offen.map((x) => [x.tag, x.grund])).toEqual([[TAG, "netz"]]);
    expect(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY])[TAG].json, "la saisie reste sur l'appareil").toBe(GEHALTEN);
  });

  it("② la lecture échoue et sGet rend la copie de l'APPAREIL (pas fraîche) → rien ne part", async () => {
    await halten();
    faux.sGet = async () => JSON.parse(GEHALTEN);   // le miroir : la semaine retenue elle-même
    faux.frisch = () => false;                      // versions.delete : rien n'est venu du serveur
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(0);
    expect(geschrieben()).toHaveLength(0);
    expect(P.planRejeuOffen().map((x) => x.grund)).toEqual(["netz"]);
  });

  it("③ lecture fraîche, mais le KV ne porte plus aucune semaine → « überholt », gardée, rien n'écrit", async () => {
    await halten();
    faux.sGet = async () => null;
    faux.frisch = () => true;
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(0);
    expect(geschrieben()).toHaveLength(0);
    const [e] = P.planRejeuOffen();
    expect(e.grund).toBe("ueberholt");
    expect(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY])[TAG].json).toBe(GEHALTEN);
  });

  it("④ lecture fraîche qui porte encore la semaine → elle part (le chemin normal reste ouvert)", async () => {
    await halten();
    faux.sGet = async () => JSON.parse(GEHALTEN);
    faux.frisch = () => true;
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(1);
    expect(geschrieben()).toHaveLength(1);
    expect(P.planRejeuOffen()).toEqual([]);
  });
});
