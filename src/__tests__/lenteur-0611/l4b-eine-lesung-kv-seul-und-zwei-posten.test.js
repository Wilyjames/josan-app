// 19.11.2026 · P122 v2 (M6.perf, décision M6 msjd) — plan:schreiben_eine_lesung :
// sous AN, la sauvegarde se comporte comme sous AUS, une lecture de copie KV en moins.
//
// Le banc joue un petit serveur en mémoire, à la forme de la prod (lot A, D9 :
// schreib_zeile.plan_week = ein) : les TABLES (plan_woche_lesen / _schreiben_zeile)
// et la COPIE KV (app_state plan:week:<tag>, avec sa version), que le serveur
// réécrit dans la même transaction que l'écriture des tables.
//
// CE QUE LE REGISTRE DIT (quellenRegister.js, planung, R3.4 du 27.10) : une
// lecture ne rapproche plus jamais la copie KV dans les tables — les tables font
// foi, sous AUS comme sous AN, et aucun écrivain n'écrit plus le KV SEUL.
//
//  ① KV-SEUL : une copie KV qui diverge des tables donne, sous AN, EXACTEMENT
//     la même semaine écrite que sous AUS (les tables font foi dans les deux).
//  ② DEUX POSTES EN LIGNE, AN : l'autre poste écrit (tables + copie serveur)
//     pendant que j'édite ; ma sauvegarde garde SA saisie et la MIENNE.
//  ③ HORS LIGNE (le défaut de la v1) : la lecture des tables tombe ; sous AUS,
//     la sauvegarde part de la copie de l'appareil. La v1 sous AN sautait cette
//     copie et LEVAIT (« GERAETE_KOPIE » sans copie KV). La v2 : comme AUS.
//  ④ LE GAIN : sous AN, sans autre écrivain depuis ma dernière écriture, la
//     sauvegarde lit la tête de la copie (quelques octets) au lieu de sa valeur :
//     une lecture KV de moins que sous AUS.
//  ⑤ AUS : aucune tête demandée.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const srv = vi.hoisted(() => ({ tabellen: null, kv: null, kvGets: 0, koepfe: 0, schreiben: [], offline: false }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      if (srv.offline) return { data: null, error: { message: "TypeError: Failed to fetch" } };
      if (nom === "plan_woche_lesen") return { data: srv.tabellen ? { woche: srv.tabellen, gelesen: null } : null, error: null };
      if (nom === "plan_woche_schreiben_zeile" || nom === "plan_woche_schreiben") {
        srv.schreiben.push(args.p_woche);
        srv.tabellen = args.p_woche;                                   // les tables prennent la semaine
        const text = JSON.stringify(args.p_woche);
        if (!srv.kv || srv.kv.value !== text) srv.kv = { value: text, version: (srv.kv ? srv.kv.version : 0) + 1 };   // la copie serveur, même transaction
        return { data: { ok: true, woche: args.p_woche, gelesen: null, ...(nom === "plan_woche_schreiben_zeile" ? { kv: "server", kv_version: srv.kv.version } : {}) }, error: null };
      }
      return { data: null, error: null };
    },
    from: (table) => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => (table === "app_config" ? { data: { value: { planung: "tables" } }, error: null } : { data: null, error: null }) }) }),
    }),
  },
}));

const TAG = "07.06-13.06.27";
let store, P, S, W, B;

async function laden({ an }) {
  store = { "v2:read_from": "tables" };
  globalThis.localStorage = {
    getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; },
    key: (i) => Object.keys(store)[i] ?? null, get length() { return Object.keys(store).length; },
  };
  globalThis.window = {
    addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, location: { search: "", hostname: "localhost" },
    storage: {
      kontoId() { return null; },
      // La copie KV : { value (texte JSON), version } comme src/supabase.js.
      async get(key) { if (srv.offline) throw new TypeError("Failed to fetch"); if (key === "plan:week:" + TAG) { srv.kvGets++; return srv.kv ? { value: srv.kv.value, version: srv.kv.version, da: true } : null; } return null; },
      async kopf(key) { if (srv.offline) throw new TypeError("Failed to fetch"); if (key === "plan:week:" + TAG) srv.koepfe++; return srv.kv && key === "plan:week:" + TAG ? { version: srv.kv.version, am: "t", da: true } : { version: null, am: null, da: false }; },
      async set(key, value) { if (key === "plan:week:" + TAG) { const text = typeof value === "string" ? value : JSON.stringify(value); srv.kv = { value: text, version: (srv.kv ? srv.kv.version : 0) + 1 }; return { version: srv.kv.version }; } return { version: 1 }; },
      subscribe() { return () => {}; },
    },
  };
  vi.resetModules();
  S = await import("../../lib/storage.js"); S.setDemo(false);
  B = await import("../../data/backendFlag.js");
  B._readFromFuerBank({ planung: "tables", "schreib_zeile.plan_week": "ein", ...(an ? { "plan:schreiben_eine_lesung": "an" } : {}) });
  P = await import("../../data/repositories/planung.js");
  W = await import("../../lib/woche.js");
}
function woche(titel) {
  const blocks = titel.map((t) => { const b = W.emptyBlock(); b.titles[0] = t; return b; });
  return { tag: TAG, monday: new Date(2027, 5, 7).toISOString(), blocks };
}
const titelVon = (packed) => W.unpackWeek(packed).blocks.map((b) => b.titles[0]).filter(Boolean).sort();
/** L'état de départ : tables et copie KV égales (le serveur a posé la copie), version 1. */
function start(titel) { srv.offline = false; srv.kvGets = 0; srv.koepfe = 0; srv.schreiben = []; srv.tabellen = W.packWeek(woche(titel)); srv.kv = { value: JSON.stringify(srv.tabellen), version: 1 }; }

beforeEach(() => {
  srv.tabellen = null; srv.kv = null; srv.kvGets = 0; srv.koepfe = 0; srv.schreiben = []; srv.offline = false;
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; delete globalThis.window; vi.restoreAllMocks(); });

/** Une écriture partie au KV SEUL : la copie gagne un Kasten, les tables ne le savent pas. */
function kvSeul(titel) { const w = W.unpackWeek(JSON.parse(srv.kv.value)); const b = W.emptyBlock(); b.titles[0] = titel; w.blocks.push(b); srv.kv = { value: JSON.stringify(W.packWeek(w)), version: srv.kv.version + 1 }; }
/** L'autre poste écrit par le serveur (tables + copie, même transaction). */
function anderePosten(titel) { const w = W.unpackWeek(srv.tabellen); const b = W.emptyBlock(); b.titles[0] = titel; w.blocks.push(b); srv.tabellen = W.packWeek(w); srv.kv = { value: JSON.stringify(srv.tabellen), version: srv.kv.version + 1 }; }
/** Ma saisie : je renomme le premier Kasten de ce que mon écran a chargé. */
async function meineSaisie(geladen, neu) { const w = JSON.parse(JSON.stringify(geladen)); w.blocks[0].titles[0] = neu; return P.planungRepository.writeWeekZusammengefuehrt(TAG, w); }

const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };   // les relectures de fond (versionVergessen) se taisent
async function kvSeulFall(an) {
  await laden({ an }); start(["Baustelle Eins"]);
  const geladen = await P.planungRepository.readWeek(TAG);
  kvSeul("Nur im KV");
  await meineSaisie(geladen, "Baustelle Eins neu");
  return titelVon(srv.tabellen);
}
async function zweiteSaisie(an) {
  await laden({ an }); start(["Baustelle Eins"]);
  const geladen = await P.planungRepository.readWeek(TAG);
  const r1 = await meineSaisie(geladen, "Erste Pause"); await ruhe();
  srv.kvGets = 0; srv.koepfe = 0;
  const r2 = await meineSaisie(r1.woche, "Zweite Pause"); await ruhe();
  return { kvGets: srv.kvGets, koepfe: srv.koepfe, gespeichert: r2.gespeichert, titel: titelVon(srv.tabellen) };
}
async function offlineSaisie(an) {
  await laden({ an }); start(["Baustelle Eins"]);
  const geladen = await P.planungRepository.readWeek(TAG); await ruhe();
  srv.offline = true;
  return meineSaisie(geladen, "Offline neu").then((x) => ({ wirft: false, gespeichert: !!x.gespeichert }), (e) => ({ wirft: true, meldung: String(e && e.message) }));
}

describe("P122 v2 · plan:schreiben_eine_lesung — sous AN, la sauvegarde fait ce que fait AUS", () => {
  it("① KV-SEUL : la semaine écrite sous AN est EXACTEMENT celle d'AUS (les tables font foi, R3.4)", async () => {
    const aus = await kvSeulFall(false);
    const an = await kvSeulFall(true);
    expect(an).toEqual(aus);
  });

  it("② DEUX POSTES EN LIGNE, AN : la saisie de l'autre et la mienne sont toutes deux gardées", async () => {
    await laden({ an: true }); start(["Baustelle Eins"]);
    const geladen = await P.planungRepository.readWeek(TAG);         // ma base : sans la saisie de l'autre
    anderePosten("Vom anderen Posten");
    await meineSaisie(geladen, "Baustelle Eins neu");
    expect(titelVon(srv.tabellen)).toEqual(["Baustelle Eins neu", "Vom anderen Posten"]);
  });

  it("③ HORS LIGNE : sous AN, la sauvegarde part de la copie de l'appareil, comme sous AUS (la v1 levait)", async () => {
    const aus = await offlineSaisie(false);
    const an = await offlineSaisie(true);
    expect(an).toEqual(aus);
  });

  it("④ LE GAIN, AN : une tête au lieu de la valeur — une lecture KV de moins que sous AUS", async () => {
    const aus = await zweiteSaisie(false);
    const an = await zweiteSaisie(true);
    expect({ an: an.titel, gespeichert: an.gespeichert }).toEqual({ an: aus.titel, gespeichert: true });
    expect({ koepfe: an.koepfe, eineLesungWeniger: an.kvGets === aus.kvGets - 1 }).toEqual({ koepfe: 1, eineLesungWeniger: true });
  });

  it("⑤ AUS : aucune tête demandée", async () => {
    const aus = await zweiteSaisie(false);
    expect(aus.koepfe).toBe(0);
    expect(aus.kvGets, "AUS relit la copie à la sauvegarde").toBeGreaterThan(0);
  });
});
