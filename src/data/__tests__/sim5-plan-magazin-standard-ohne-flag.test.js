// ============================================================
//  SIM5 · 23.10.2026 — ABW-PLAN-MAGAZIN-STANDARD-01 : LA SAISIE D'UN
//  NAVIGATEUR NEUF NE PART PLUS AU SEUL KV.
//
//  Mesuré à froid par S1-planung sur le build en production : navigateur sans
//  drapeau local, une Schicht inscrite, AUCUN `plan_woche_schreiben`, aucune
//  erreur, la valeur disparue au rechargement (les tables ne l'ont jamais
//  reçue, la lecture suivante y allait).
//
//  Ce banc appelle le VRAI repository avec le client Supabase remplacé :
//  l'`app_config` tombe, ne répond jamais, ou répond tard ; il n'y a PAS de
//  drapeau local. Il mesure que l'écriture va aux tables dans les trois cas,
//  que la décision d'équipe est attendue, qu'une lecture tombée se retente et
//  laisse son motif, et que la démo et le drapeau local gardent leur primauté.
//
//  L'ORDRE DES CAS COMPTE : la décision lue reste en mémoire de module, comme
//  dans un onglet. Les cas où elle n'est PAS lue passent donc d'abord.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {}, konfig: null, konfigAufrufe: 0 }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
    from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => {
        faux.konfigAufrufe += 1;
        if (table !== "app_config") return { data: null, error: null };
        const k = faux.konfig;
        if (typeof k === "function") return k();
        return k || { data: null, error: null };
      } }) }),
    }),
  },
}));

import { planungRepository, FLAG_KEY, planungBackend, planungBackendBereit, planungKonfigGrund } from "../repositories/planung.js";
import { packWeek, unpackWeek, emptyBlock } from "../../lib/woche.js";
import { setDemo } from "../../lib/storage.js";

const TAG = "02.11-08.11.26";
function woche(name = "Alice Muster") {
  const b = emptyBlock();
  b.titles[0] = "Musterstadt A";
  b.days[0] = { ...b.days[0], uhrzeit: "08:00 - 16:30", kunde: "DB Netz" };
  b.pers = [{ perDay: [{ gemeldet: name, funktion: "150 SA" }, {}, {}, {}, {}, {}, {}] }];
  return { tag: TAG, monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const TABELLEN = { data: { value: { planung: "tables" } }, error: null };
let store;

beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null,       // AUCUN drapeau local : le navigateur neuf
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  // MODE ÉQUIPE : `window.storage` existe (l'hôte Supabase est posé au démarrage
  // de l'app) ; ici un hôte muet, qui ne répond rien et n'écrit rien.
  globalThis.window = { storage: { kontoId() { return null; }, async get() { return null; }, async set() { return {}; }, subscribe() { return () => {}; } } };
  faux.aufrufe = []; faux.antworten = {}; faux.konfig = TABELLEN; faux.konfigAufrufe = 0;
  faux.antworten.plan_woche_schreiben = (args) => ({ ok: true, version: 1, geschrieben: [0], woche: args.p_woche, gelesen: { struktur: "s", bloecke: ["h"] } });
  faux.antworten.plan_woche_lesen = { woche: null, gelesen: null };
  setDemo(false);
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

const schreibungen = () => faux.aufrufe.filter((x) => x.nom === "plan_woche_schreiben");
const nameGeschrieben = (s) => unpackWeek(s.args.p_woche).blocks[0].pers[0].perDay[0].gemeldet;

describe("le propriétaire 23.10 · ABW-PLAN-MAGAZIN-STANDARD-01 · la saisie d un navigateur neuf va aux tables", () => {
  it("① la lecture de la décision TOMBE (session pas ouverte, réseau) : le fait des deux mondes vaut, l écriture part aux tables, le motif se dit, et la question se REPOSE au geste suivant", async () => {
    faux.konfig = () => { throw new Error("FetchError: Failed to fetch"); };
    await planungRepository.writeWeek(TAG, woche("Bert Ohneauto"));
    expect(schreibungen().length, "plan_woche_schreiben appelé malgré la configuration muette").toBe(1);
    expect(nameGeschrieben(schreibungen()[0])).toBe("Bert Ohneauto");
    expect(String(planungKonfigGrund())).toMatch(/Failed to fetch/);
    const n1 = faux.konfigAufrufe;
    expect(n1).toBeGreaterThan(0);
    await planungBackendBereit(300);
    expect(faux.konfigAufrufe, "une lecture tombée se retente, elle ne condamne pas l onglet").toBeGreaterThan(n1);
  });

  it("② la décision ne répond JAMAIS : la borne tombe, la réponse est « tables », jamais « kv » en silence", async () => {
    faux.konfig = () => new Promise(() => {});
    const t = Date.now();
    const b = await planungBackendBereit(150);
    expect(Date.now() - t).toBeLessThan(1500);
    expect(b).toBe("tables");
    expect(planungBackend()).toBe("tables");
  });

  it("③ la décision d équipe arrive TARD : l écriture l attend et part aux tables, pas au KV seul", async () => {
    faux.konfig = () => new Promise((r) => setTimeout(() => r(TABELLEN), 120));
    await planungRepository.writeWeek(TAG, woche());
    expect(schreibungen().length, "plan_woche_schreiben appelé").toBe(1);
    expect(nameGeschrieben(schreibungen()[0])).toBe("Alice Muster");
    expect(planungBackend()).toBe("tables");
    expect(planungKonfigGrund(), "la décision lue efface le motif").toBe(null);
  });

  it("④ la lecture de la semaine va elle aussi aux tables, pas au KV périmé", async () => {
    faux.antworten.plan_woche_lesen = { woche: packWeek(woche("Cem Mitfahrer")), gelesen: { struktur: "s", bloecke: ["h"] }, version: 7 };
    const w = await planungRepository.readWeek(TAG);
    expect(faux.aufrufe.some((x) => x.nom === "plan_woche_lesen"), "plan_woche_lesen appelé").toBe(true);
    expect(w.blocks[0].pers[0].perDay[0].gemeldet).toBe("Cem Mitfahrer");
  });

  it("⑤ le drapeau local de recette garde sa primauté, et la démo reste au KV", async () => {
    store[FLAG_KEY] = "kv";
    expect(await planungBackendBereit()).toBe("kv");
    delete store[FLAG_KEY];
    setDemo(true);
    expect(planungBackend()).toBe("kv");
    expect(await planungBackendBereit()).toBe("kv");
    setDemo(false);
  });
});
