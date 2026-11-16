// ============================================================
//  12.11.2026 · M2 — F1 : LE DRAPEAU LOCAL `v2:read_from` EN MODE ÉQUIPE.
//  Relevé M2.chef-serveur-2 sur la prod 33 : planung.js l.97/98
//  (`planungBackend`) et l.158/159 (`planungBackendBereit`) laissent le
//  drapeau local de recette primer sur la décision d'équipe. Un poste qui le
//  garde à « kv » écrit la semaine au KV ; sous plan.sperre_serveur = ein
//  (20261111429950), une semaine absente des tables avec un homme gesperrt y
//  est refusée (42501) et reste dans la file hors ligne.
//  Interrupteur client read_from["planung:lokaler_flag_nur_ohne_team"] :
//   · AUS (absent, toute autre valeur que "ein") : la prod mot pour mot —
//     le drapeau local prime (① ② ⑤) ;
//   · EIN, en mode équipe : la décision d'équipe prime (③ ④) ;
//   · hors mode équipe et en DÉMO : rien ne change (⑥ ⑦) ;
//   · retour : la valeur retirée, le drapeau local reprend la main (⑧).
//  ROUGE sur la prod 33 : ③ ④ ⑧ (le drapeau local primait toujours).
//  La carte est posée comme backendFlag la lit (`_readFromFuerBank`).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], team: { planung: "tables" } }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      if (nom === "plan_woche_schreiben") return { data: { ok: true, version: 1, geschrieben: [0], woche: args.p_woche, gelesen: { struktur: "s", bloecke: ["h"] } }, error: null };
      if (nom === "plan_woche_lesen") return { data: { woche: null, gelesen: null }, error: null };
      return { data: null, error: null };
    },
    from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (table === "app_config" ? { data: { value: faux.team }, error: null } : { data: null, error: null }) }) }),
    }),
  },
}));

const SCHALTER = "planung:lokaler_flag_nur_ohne_team";
const TAG = "23.11-29.11.26";
let store, kvSets, P, BF, S, W;

async function laden({ team = true, karte = null, lokal = null, demo = false } = {}) {
  store = {}; kvSets = [];
  if (lokal) store["v2:read_from"] = lokal;
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
    key: (i) => Object.keys(store)[i] ?? null, get length() { return Object.keys(store).length; },
  };
  if (team) {
    globalThis.window = { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { search: "", hostname: "localhost" },
      storage: { kontoId() { return null; }, async get() { return null; }, async set(key) { kvSets.push(key); return { version: kvSets.length }; }, subscribe() { return () => {}; } } };
  } else delete globalThis.window;
  vi.resetModules();
  S = await import("../../lib/storage.js"); S.setDemo(demo);
  BF = await import("../../data/backendFlag.js");
  if (karte) BF._readFromFuerBank(karte);
  P = await import("../../data/repositories/planung.js");
  W = await import("../../lib/woche.js");
}
function woche() {
  const b = W.emptyBlock(); b.titles[0] = "Baustelle Lf";
  b.pers = [{ perDay: [{ gemeldet: "Testperson Lf", funktion: "SiPo" }, {}, {}, {}, {}, {}, {}] }];
  return { tag: TAG, monday: new Date(2026, 10, 23).toISOString(), blocks: [b] };
}
const tabellenSchreibungen = () => faux.aufrufe.filter((a) => /^plan_woche_schreiben/.test(a.nom));
const kvWoche = () => kvSets.filter((k) => k === "plan:week:" + TAG);

beforeEach(() => {
  faux.aufrufe = []; faux.team = { planung: "tables" };
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

describe("F1 · AUS (absent / autre valeur) : la prod mot pour mot, le drapeau local prime en mode équipe", () => {
  it("① carte sans l'interrupteur, drapeau « kv », équipe « tables » : kv partout, la semaine part au KV, aucune RPC des tables", async () => {
    await laden({ karte: { planung: "tables" }, lokal: "kv" });
    expect(P.lokalerFlagNurOhneTeam ? P.lokalerFlagNurOhneTeam() : false).toBe(false);
    expect(P.planungBackend()).toBe("kv");
    expect(await P.planungBackendBereit()).toBe("kv");
    await P.planungRepository.writeWeek(TAG, woche());
    expect(kvWoche()).toHaveLength(1);
    expect(tabellenSchreibungen()).toHaveLength(0);
  });
  it("② drapeau « dual » et « tables » : chacun garde sa valeur", async () => {
    await laden({ karte: { planung: "kv" }, lokal: "dual" });
    expect(P.planungBackend()).toBe("dual");
    expect(await P.planungBackendBereit()).toBe("dual");
    await laden({ karte: { planung: "kv" }, lokal: "tables" });
    faux.team = { planung: "kv" };
    expect(P.planungBackend()).toBe("tables");
    expect(await P.planungBackendBereit()).toBe("tables");
  });
  it("⑤ valeur exacte : « an », « EIN », true, « aus » valent AUS", async () => {
    for (const w of ["an", "EIN", true, "aus", 1]) {
      await laden({ karte: { planung: "tables", [SCHALTER]: w }, lokal: "kv" });
      expect(P.planungBackend(), String(w)).toBe("kv");
      expect(await P.planungBackendBereit(), String(w)).toBe("kv");
    }
  });
});

describe("F1 · EIN (\"ein\"), en mode équipe : la décision d'équipe prime", () => {
  it("③ drapeau « kv », équipe « tables » : la semaine part aux tables (une RPC), jamais au KV seul", async () => {
    await laden({ karte: { planung: "tables", [SCHALTER]: "ein" }, lokal: "kv" });
    expect(await P.planungBackendBereit()).toBe("tables");
    expect(P.planungBackend()).toBe("tables");
    await P.planungRepository.writeWeek(TAG, woche());
    expect(tabellenSchreibungen(), JSON.stringify(faux.aufrufe.map((a) => a.nom))).toHaveLength(1);
    expect(store["v2:read_from"], "le drapeau local n'est pas effacé").toBe("kv");
  });
  it("④ drapeau « dual » ou « tables », équipe « kv » : « kv » (l'équipe), dans les deux portes", async () => {
    for (const lokal of ["dual", "tables"]) {
      await laden({ karte: { planung: "kv", [SCHALTER]: "ein" }, lokal });
      faux.team = { planung: "kv" };
      expect(await P.planungBackendBereit(), lokal).toBe("kv");
      expect(P.planungBackend(), lokal).toBe("kv");
    }
  });
  it("⑧ retour arrière : la valeur retirée de la carte, le drapeau local reprend la main", async () => {
    await laden({ karte: { planung: "tables", [SCHALTER]: "ein" }, lokal: "kv" });
    expect(await P.planungBackendBereit()).toBe("tables");
    BF._readFromFuerBank({ planung: "tables" });
    expect(P.planungBackend()).toBe("kv");
    expect(await P.planungBackendBereit()).toBe("kv");
  });
});

describe("F1 · hors mode équipe et DÉMO : rien ne change, même sous EIN", () => {
  it("⑥ hors mode équipe (pas de window.storage) : le drapeau local décide comme avant", async () => {
    for (const lokal of ["kv", "dual", "tables"]) {
      await laden({ team: false, karte: { planung: "tables", [SCHALTER]: "ein" }, lokal });
      expect(P.planungBackend(), lokal).toBe(lokal);
      expect(await P.planungBackendBereit(), lokal).toBe(lokal);
    }
    await laden({ team: false, karte: { planung: "tables", [SCHALTER]: "ein" } });
    expect(P.planungBackend(), "sans drapeau, hors équipe : kv").toBe("kv");
  });
  it("⑦ DÉMO : toujours « kv »", async () => {
    await laden({ demo: true, karte: { planung: "tables", [SCHALTER]: "ein" }, lokal: "tables" });
    expect(P.planungBackend()).toBe("kv");
    expect(await P.planungBackendBereit()).toBe("kv");
  });
});
