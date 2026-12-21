// HF13 · 17.11.2026 (M6.DIAG) — LA SORTIE « ohne_version » SE RATTRAPE AUSSI, SOUS LA CLÉ HF13.
// R9 staging (15:53Z) : trois versions dépassées d'un LN, aucune demande d'archivage partie, aucun refus. Sur le
// code 4ed30914fe, `vorgaengerAuslagern` sort en silence avant la porte quand la version de state:dokumente
// n'est pas connue de l'onglet (`gelesenVersion` vide ou v null) : « ohne_version » n'était pas un motif de
// rattrapage, et rien ne repartait. Sous `dokumente:archiv_nachholen` = "an" : la demande repart par
// `archivNachholen`, qui RELIT la version (sKopf) avant d'appeler la porte. AUS : rien ne change (témoin ②).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());
// le rattrapage attend 75 s le cron de la minute : le banc n'attend pas (la RELECTURE de la version, elle, reste réelle)
vi.mock("../../lib/dokument/versionenArchiv.js", async (orig) => { const m = await orig(); return { ...m, archivNachholen: (o) => m.archivNachholen({ ...o, warte: async () => {} }) }; });

const MASTER = "00000000-0000-4000-8000-0000355e0001";
const KEY = "state:dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
// 28.10.2026 · EXT-19 (3.5.2) — l'administrateur du banc est le SERVICE : sans claims. La porte REST jouée
// laisse les claims du dernier appel du client ; la Notbremse (trg_19) jugeait alors la remise à 3 fiches
// de `frisch()` comme une écriture du client qui retire dok-9. Même geste qu'avant, sous sa vraie identité.
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });

let S;

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@r355n.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@r355n.test', 'disposition', 'master')", [MASTER]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1), ('state:anderes', '[]', 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  G.sub = MASTER;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); await G.schliessen(); });   // fermeture ordonnée : la file vidée d'abord


const BASIS = { "dokumente:cas": "fiche", "ln:folge_ln": "an", "dokumente:archiv": "an", "dokumente:archiv_ohne_warten": "an",
  "kvs:dokumente": "tables", "dokumente:blob": "nachzug" };
const archiviert = async () => (await admin("select id from public.dokumente_versionen where key = $1 order by id", [KEY])).map((x) => x.id);
const karte = async (k) => {
  await admin("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(k)]);
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
};
// L'onglet ne connaît pas la version de la clé après son écriture : la réponse de la porte arrive sans `version`.
const ohneVersion = () => { const echt = window.storage.setTeil; window.storage.setTeil = async (...a) => { const r = await echt(...a); if (r && typeof r === "object") { const rest = { ...r }; delete rest.version; return rest; } return r; }; return () => { window.storage.setTeil = echt; }; };
const zwei = async (praefix) => {
  const A = await import("../../lib/dokument/ablage.js");
  const { LNW_VORLAGEN } = await import("../../lib/lnwVordruck.js");
  const b = { vorlage: LNW_VORLAGEN[0], akte: "A-" + praefix, baustelle: "BS " + praefix, sids: [praefix + "-s"], zeitraum: { von: "2026-11-16", bis: "2026-11-22" }, zuErgaenzen: ["kunde"] };
  const pass = (i) => A.dokumenteInvalidierungBuendeln(() => A.dokumentAblage.nachfuehren({ ...b, id: praefix + "-" + i, am: "2026-11-17T1" + i + ":00:00.000Z",
    tabellen: { t: Array.from({ length: i }, (_, j) => ({ tag: "2026-11-1" + (6 + j), h: i })) }, ohneGeste: true }, { gebuendelt: true }));
  expect((await pass(1)).art).toBe("angelegt"); await ruhe();
  const zurueck = ohneVersion();
  try {
    const n0 = G.protokoll.length;
    const r = await pass(2);
    expect(r.art).toBe("neue_version");
    const gv = S.gelesenVersion(KEY);
    expect(!gv || gv.v == null).toBe(true);   // la condition du staging : la version n'est pas connue
    for (let t = 0; t < 40; t++) { await ruhe(); if (G.protokoll.slice(n0).some((p) => p.rpc === "dokument_version_archivieren")) break; }
    await ruhe();
    return G.protokoll.slice(n0).filter((p) => p.rpc === "dokument_version_archivieren");
  } finally { zurueck(); }
};

describe("HF13 · version inconnue de l'onglet", () => {
  it("① AN (dokumente:archiv_nachholen) : la demande repart, version relue, v1 archivée", async () => {
    await karte({ ...BASIS, "dokumente:archiv_nachholen": "an" });
    await S.sGet(KEY, [], { frisch: true });
    const rufe = await zwei("dok-ov-an");
    expect(rufe.length).toBe(1);
    expect(rufe[0].status).toBe(200);
    expect(await archiviert()).toContain("dok-ov-an-1");
  }, 120000);
  it("② AUS (témoin) : comme 4ed30914fe — aucune demande, rien d'archivé", async () => {
    await karte({ ...BASIS });
    await S.sGet(KEY, [], { frisch: true });
    const rufe = await zwei("dok-ov-aus");
    expect(rufe.length).toBe(0);
    expect(await archiviert()).not.toContain("dok-ov-aus-1");
  }, 120000);
});
