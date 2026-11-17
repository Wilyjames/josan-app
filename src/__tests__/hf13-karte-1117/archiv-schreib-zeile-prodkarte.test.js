// HF13 · 17.11.2026 (M6.DIAG) — LE CHEMIN DU STAGING : la carte de la PROD ENTIÈRE (851 clés, relevé M4
// prod-apres-HF1124d), dont schreib_zeile.dokumente = ein. Le LN du planFolger s'écrit alors par
// rpc/dokumente_zeilen_setzen (comme la capture R9 du staging, 16:35Z) ; cette porte ne pose AUCUNE version de
// state:dokumente dans l'onglet (`gelesenVersion` = null) : `vorgaengerAuslagern` sort en « ohne_version », sans un
// appel à dokument_version_archivieren. Sous dokumente:archiv_nachholen = "an", le rattrapage relit la tête
// (`sKopf`) APRÈS son attente (75 s en vrai : la tête de state:dokumente est servie en cache ≤ 15 s sous
// lesen:frische_15s) et archive. Le banc attend 16 s réelles au lieu de 75.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());
vi.mock("../../lib/dokument/versionenArchiv.js", async (orig) => { const m = await orig(); return { ...m, archivNachholen: (o) => m.archivNachholen({ ...o, warte: () => new Promise((x) => setTimeout(x, 16000)) }) }; });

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


const PROD = JSON.parse(fs.readFileSync(new URL("./prod-karte-hf1124d.json", import.meta.url), "utf8"));
const archiviert = async () => (await admin("select id from public.dokumente_versionen where key = $1 order by id", [KEY])).map((x) => x.id);
const karte = async (k) => {
  await admin("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(k)]);
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
};
const zwei = async (praefix) => {
  const A = await import("../../lib/dokument/ablage.js");
  const { LNW_VORLAGEN } = await import("../../lib/lnwVordruck.js");
  const b = { vorlage: LNW_VORLAGEN[0], akte: "A-" + praefix, baustelle: "BS " + praefix, sids: [praefix + "-s"], zeitraum: { von: "2026-11-16", bis: "2026-11-22" }, zuErgaenzen: ["kunde"] };
  const pass = (i) => A.dokumenteInvalidierungBuendeln(() => A.dokumentAblage.nachfuehren({ ...b, id: praefix + "-" + i, am: "2026-11-17T1" + i + ":00:00.000Z",
    tabellen: { t: Array.from({ length: i }, (_, j) => ({ tag: "2026-11-1" + (6 + j), h: i })) }, ohneGeste: true }, { gebuendelt: true }));
  const n0 = G.protokoll.length;
  expect((await pass(1)).art).toBe("angelegt"); await ruhe();
  expect((await pass(2)).art).toBe("neue_version"); await ruhe();
  const wege = G.protokoll.slice(n0).map((p) => p.rpc).filter(Boolean);
  expect(wege).toContain("dokumente_zeilen_setzen");     // le chemin du staging
  expect(wege).not.toContain("dokument_setzen");
  const gv = S.gelesenVersion(KEY); expect(!gv || gv.v == null).toBe(true);   // aucune version dans l'onglet
  await new Promise((x) => setTimeout(x, 22000)); await ruhe();
  return G.protokoll.slice(n0).filter((p) => p.rpc === "dokument_version_archivieren");
};

describe("HF13 · carte prod, écriture par lignes (le staging)", () => {
  it("② AUS = la prod d'aujourd'hui (témoin) : 0 demande d'archivage — ce que la R9 a vu", async () => {
    const k = { ...PROD }; delete k["dokumente:archiv_nachholen"];
    await karte(k); await S.sGet(KEY, [], { frisch: true });
    expect((await zwei("dok-z-aus")).length).toBe(0);
    expect(await archiviert()).not.toContain("dok-z-aus-1");
  }, 120000);
  it("① AN (dokumente:archiv_nachholen) : le rattrapage relit la tête et archive v1", async () => {
    await karte({ ...PROD, "dokumente:archiv_nachholen": "an" }); await S.sGet(KEY, [], { frisch: true });
    const rufe = await zwei("dok-z-an");
    expect(rufe.length).toBeGreaterThanOrEqual(1);
    expect(await archiviert()).toContain("dok-z-an-1");
  }, 120000);
});
