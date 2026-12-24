// K11 · 23.12.2026, clé perf:wochen_nachlesen_1223 : une vague lue au serveur retire la marque « copie de l'appareil », comme readWeek.
// Sans cela, geraeteKopienNachlesen (lib/netzWiederLesen.js) redemandait les mêmes semaines toutes les 20 s. Harnais de r33-perf-wochen-lesen. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], tabellen: {}, gruppeFehlt: false, weg: false }));
/** 24.12. (Z2) : pendant plusieurs import() parallèles, vitest rend parfois le VRAI src/supabase.js au lieu du faux. Son client n'avait pas de session,
 *  il refusait, et la boucle relisait semaine par semaine : le banc rougissait, pas l'app. Les deux portes rendent maintenant la même réponse inventée. */
const klient = vi.hoisted(() => {
  const nichts = () => new Proxy(function () {}, { get: (_, k) => (k === "then" ? (ok) => Promise.resolve(ok({ data: null, error: null })) : () => nichts()) });
  return { rpc: null, from: nichts, channel: () => ({ on() { return this; }, subscribe() { return this; }, unsubscribe() {} }), removeChannel() {}, removeAllChannels() {}, getChannels: () => [], realtime: { setAuth() {}, connect() {}, disconnect() {} },
    auth: { getSession: async () => ({ data: { session: null }, error: null }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }), signOut: async () => ({ error: null }) } };
});
klient.rpc = async (nom, args) => {
    if (nom === "plan_da") { faux.aufrufe.push({ nom, args }); return { data: true, error: null }; }   // une question à part, après une semaine vide : notée (le banc l'attend plus bas), mais elle ne compte pas dans la vague
    faux.aufrufe.push({ nom, args }); if (faux.weg) return { data: null, error: { message: "Failed to fetch" }, status: 0 };
    const eine = (tag) => (faux.tabellen[tag] === "kein_recht" ? { woche: null, gelesen: null, version: null, grund: "kein_recht" }
      : faux.tabellen[tag] ? { woche: faux.tabellen[tag], gelesen: { struktur: "s-" + tag }, version: 2 } : { woche: null, gelesen: null, version: null });
    if (nom === "plan_woche_lesen") return { data: eine(args.p_tag), error: null };
    if (nom === "plan_wochen_lesen") {
      if (faux.gruppeFehlt) return { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 };
      return { data: Object.fromEntries(args.p_tags.map((t) => [t, eine(t)])), error: null };
    }
    return { data: { ok: true }, error: null };
  };
vi.mock("@supabase/supabase-js", () => ({ createClient: () => klient }));
vi.mock("../../../supabase.js", () => ({ supabase: klient }));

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
  faux.aufrufe = []; faux.tabellen = {}; faux.gruppeFehlt = false; faux.weg = false;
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

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { wochenVorleser } from "../../../lib/wochenNachlesen1223.js";

const an = () => schalterLeserSetzen(() => ({ "perf:wochen_nachlesen_1223": "an" }));
afterEach(() => { schalterLeserSetzen(null); PL._planAusGeraetLeeren(); });
const VIER = TAGS.slice(0, 2);
async function ausGeraet() { faux.weg = true; for (const t of VIER) await PL.planungRepository.readWeek(t, { basis: false }).catch(() => null); faux.weg = false; faux.aufrufe = []; }

describe("la marque « copie de l'appareil »", () => {
  it("clé absente : la vague la laisse, comme avant", async () => { await frisch(); await ausGeraet(); expect(PL.planAusGeraet()).toEqual(VIER); await PL.wochenLesen(VIER, { basis: false }); expect(PL.planAusGeraet()).toEqual(VIER); });
  it("clé « an » : la vague lue au serveur la retire ; tombée, elle reste", async () => {
    await frisch(); await ausGeraet(); an(); faux.weg = true; await PL.wochenLesen(VIER, { basis: false }).catch(() => null); expect(PL.planAusGeraet()).toEqual(VIER);
    faux.weg = false; await PL.wochenLesen(VIER, { basis: false }); expect(PL.planAusGeraet()).toEqual([]);
  });
  it("la boucle de l'écran : une seule demande, et readWeek rend la même semaine que seul", async () => {
    await frisch(); const allein = []; for (const t of TAGS) allein.push(await PL.planungRepository.readWeek(t, { basis: false }).catch(() => null));
    // Die fünfte Woche ist leer : planung.js fragt daneben einmal plan_da (171c7bcc1c3), ohne darauf zu warten. Diese Frage erst ankommen lassen, sie gehört nicht zur Welle.
    await vi.waitFor(() => expect(faux.aufrufe.map((a) => a.nom)).toContain("plan_da")); await new Promise((f) => setTimeout(f, 0));
    an(); faux.aufrufe = []; const vor = wochenVorleser(TAGS, { lesen: (l) => PL.wochenLesen(l, { basis: false, werfen: true }) }), r = []; for (const t of TAGS) { await vor(t); r.push(await PL.planungRepository.readWeek(t, { basis: false })); }
    expect(r).toEqual(allein); expect(faux.aufrufe.map((a) => a.nom).filter((n) => n !== "plan_da")).toEqual(["plan_wochen_lesen"]);
  });
});
