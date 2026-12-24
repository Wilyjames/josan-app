// ============================================================
//  R3.3 · PERF P1 (27.10.2026) — LA FENÊTRE DU DÉMARRAGE EN DEUX LECTURES.
//   ① même rendu que `tags.map(t => readWeek(t).catch(() => null))`, semaine
//     par semaine (tables, KV seul, refus « kein_recht », absente), et même
//     base de fusion (planBasis) ;
//   ② deux allers-retours au lieu de deux PAR semaine ;
//   ③ porte groupée absente (PGRST202) : le chemin d'avant, même rendu ;
//   ④ démo / poste seul : le chemin d'avant, inchangé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const faux = vi.hoisted(() => ({ aufrufe: [], tabellen: {}, gruppeFehlt: false }));
vi.mock("../../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      if (nom === "plan_da") { faux.planDa = (faux.planDa || 0) + 1; return { data: true, error: null }; }   // 24.12 (MA-1) : une question à part, seulement après une semaine vide ; elle ne compte pas parmi les lectures du plan
      faux.aufrufe.push({ nom, args });
      const eine = (tag) => (faux.tabellen[tag] === "kein_recht" ? { woche: null, gelesen: null, version: null, grund: "kein_recht" }
        : faux.tabellen[tag] ? { woche: faux.tabellen[tag], gelesen: { struktur: "s-" + tag }, version: 2 } : { woche: null, gelesen: null, version: null });
      if (nom === "plan_woche_lesen") return { data: eine(args.p_tag), error: null };
      if (nom === "plan_wochen_lesen") {
        if (faux.gruppeFehlt) return { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 };
        return { data: Object.fromEntries(args.p_tags.map((t) => [t, eine(t)])), error: null };
      }
      return { data: { ok: true }, error: null };
    },
  },
}));

import { packWeek, emptyBlock } from "../../../lib/woche.js";
import * as PL from "../planung.js";
import { setDemo } from "../../../lib/storage.js";

const montag = (i) => new Date(2026, 8, 7 + 7 * i);
const tagVon = (i) => { const m = montag(i); const s = new Date(m.getTime() + 6 * 864e5); const p = (n) => String(n).padStart(2, "0"); return `${p(m.getDate())}.${p(m.getMonth() + 1)}-${p(s.getDate())}.${p(s.getMonth() + 1)}.26`; };
function woche(i, kunde) {
  const b = emptyBlock(); b.titles[0] = "Baustelle " + i; b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde };
  return { tag: tagVon(i), monday: montag(i).toISOString(), blocks: [b] };
}
const TAGS = [0, 1, 2, 3, 4].map(tagVon);

let tisch, zaehler, alterWindow;
function speicher() {
  return {
    VIELE_MAX: 60,
    async get(k) { zaehler.get++; const r = tisch.get(k); return r ? { ...r, da: true } : null; },
    async getViele(keys) { zaehler.viele++; const o = {}; for (const k of keys) if (tisch.has(k)) o[k] = { ...tisch.get(k), da: true }; return o; },
    async set(k, value) { zaehler.set++; const r = tisch.get(k); const v = ((r && r.version) || 0) + 1; tisch.set(k, { value, version: v }); return { version: v }; },
    subscribe() { return () => {}; },
  };
}

beforeEach(() => {
  faux.aufrufe = []; faux.tabellen = {}; faux.gruppeFehlt = false;
  tisch = new Map(); zaehler = { get: 0, viele: 0, set: 0 };
  // 0, 1 : tables = KV ; 2 : KV seul ; 3 : refus de droit (KV lisible) ; 4 : nulle part
  for (const i of [0, 1]) { const w = packWeek(woche(i, "Kunde " + i)); faux.tabellen[tagVon(i)] = w; tisch.set("plan:week:" + tagVon(i), { value: JSON.stringify(w), version: 5 }); }
  tisch.set("plan:week:" + tagVon(2), { value: JSON.stringify(packWeek(woche(2, "nur KV"))), version: 3 });
  faux.tabellen[tagVon(3)] = "kein_recht";
  tisch.set("plan:week:" + tagVon(3), { value: JSON.stringify(packWeek(woche(3, "MA liest KV"))), version: 4 });
  alterWindow = globalThis.window;
  globalThis.window = { storage: speicher(), addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } };
  const ls = new Map([["v2:read_from", "tables"]]);
  globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, v), removeItem: (k) => ls.delete(k) };
});
afterEach(() => { if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow; delete globalThis.localStorage; });

async function frisch() {
  setDemo(false);
  PL._wochenTuerFuerBank();
  return PL;
}

/** Le chemin d'avant, semaine par semaine (séquentiel : voir ③). */
async function einzelnLesen(pl, tags) {
  const aus = [];
  for (const t of tags) aus.push(await pl.planungRepository.readWeek(t).catch(() => null));
  await new Promise((r) => setTimeout(r, 50));   // la question plan_da de la semaine vide finit avant la suite (imports simulés concurrents, voir ③)
  return aus;
}

describe("R3.3 P1 · wochenLesen", () => {
  it("① + ② même rendu et même base que readWeek une par une, en deux lectures", async () => {
    let pl = await frisch();
    expect(pl.FLAG_KEY).toBe("v2:read_from");
    const vorher = await einzelnLesen(pl, TAGS);
    const basisVorher = TAGS.map((t) => pl.planBasis(t));
    const nVorher = { rpc: faux.aufrufe.length, get: zaehler.get, viele: zaehler.viele };
    expect(nVorher.rpc + nVorher.get, "avant : deux par semaine").toBe(10);
    faux.aufrufe = []; zaehler = { get: 0, viele: 0, set: 0 };
    pl = await frisch();
    const nachher = await pl.wochenLesen(TAGS);
    expect(nachher).toEqual(vorher);
    expect(TAGS.map((t) => pl.planBasis(t))).toEqual(basisVorher);
    expect(faux.aufrufe.map((a) => a.nom)).toEqual(["plan_wochen_lesen"]);
    expect(zaehler.get, "aucune copie KV une par une").toBe(0);
    expect(zaehler.viele, "les copies KV en une lecture").toBe(1);
    expect(nachher[2].blocks[0].days[0].kunde).toBe("nur KV");
    expect(nachher[3].blocks[0].days[0].kunde, "refus de droit : la copie KV").toBe("MA liest KV");
    expect(nachher[4]).toBeNull();
  });

  it("③ porte groupée absente : le chemin d'avant, même rendu", async () => {
    // une semaine : les imports dynamiques CONCURRENTS d'un module simulé ne
    // sont pas fiables sous vitest (le 2e reçoit le vrai client) — mesuré le
    // 27.10 ; le navigateur n'a pas ce défaut.
    let pl = await frisch();
    const vorher = await einzelnLesen(pl, [TAGS[1]]);
    faux.gruppeFehlt = true; faux.aufrufe = [];
    pl = await frisch();
    expect(await pl.wochenLesen([TAGS[1]])).toEqual(vorher);
    expect(faux.aufrufe.map((a) => a.nom)).toEqual(["plan_wochen_lesen", "plan_woche_lesen"]);
    faux.aufrufe = [];
    expect(await pl.wochenLesen([TAGS[1]])).toEqual(vorher);
    expect(faux.aufrufe.map((a) => a.nom), "la porte absente n'est pas redemandée").toEqual(["plan_woche_lesen"]);
  });

  it("④ l'hôte lit la fenêtre par wochenLesen", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain("weeks.push(...(await wochenLesen(fenster.sofort)).filter(Boolean));");
    expect(app).not.toContain("fenster.sofort.map((tag)=>planungRepository.readWeek(tag).catch(()=>null))");
  });
});
