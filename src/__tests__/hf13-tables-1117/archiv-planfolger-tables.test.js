// HF13 · 17.11.2026 (M6.DIAG) — TÉMOIN : sous les clés de la Prod (kvs:dokumente = tables, dokumente:cas = fiche,
// ln:folge_ln = an, dokumente:archiv = an), le chemin du planFolger (LNW, ohneGeste, gebuendelt) APPELLE
// dokument_version_archivieren pour chaque version dépassée. L'hypothèse « sortie ohne_version sous tables »
// n'est pas celle du code 4ed30914fe : ce banc la tient fermée.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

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


const KARTE = { "dokumente:cas": "fiche", "ln:folge_ln": "an", "dokumente:archiv": "an", "dokumente:archiv_nachholen": "an",
  "dokumente:archiv_ohne_warten": "an", "kvs:dokumente": "tables", "dokumente:blob": "nachzug" };
const archiviert = async () => (await admin("select id from public.dokumente_versionen where key = $1 order by id", [KEY])).map((x) => x.id);

describe("HF13 · tables : la version dépassée part à l'archive", () => {
  beforeAll(async () => {
    await admin("insert into public.app_config (key, value) values ('read_from', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(KARTE)]);
    (await import("../../data/backendFlag.js"))._readFromFuerBank(KARTE);
    await S.sGet(KEY, [], { frisch: true });
  });

  it("① geste simple : v1 → v2, v1 archivée", async () => {
    const A = await import("../../lib/dokument/ablage.js");
    const a = { vorlage: "JOS-QM-CL-BAU-001", akte: "A-hf13", baustelle: "BS hf13", von: "Test", zeitraum: { von: "2026-11-16", bis: "2026-11-18" } };
    const n0 = G.protokoll.length;
    expect((await A.dokumentAblage.nachfuehren({ ...a, id: "dok-hf13-1", am: "2026-11-17T10:00:00.000Z" })).art).toBe("angelegt"); await ruhe();
    expect((await A.dokumentAblage.nachfuehren({ ...a, id: "dok-hf13-2", am: "2026-11-17T11:00:00.000Z", zeitraum: { von: "2026-11-16", bis: "2026-11-20" } })).art).toBe("neue_version"); await ruhe();
    const rpcs = G.protokoll.slice(n0).filter((p) => p.rpc === "dokument_version_archivieren");
    expect(rpcs.length).toBe(1);
    expect(rpcs.every((p) => p.status === 200 && !p.fehler)).toBe(true);
    expect(await archiviert()).toContain("dok-hf13-1");
  }, 120000);

  it("② planFolger : LNW, ohneGeste, gebuendelt, 4 passages → v1, v2, v3 archivées", async () => {
    const A = await import("../../lib/dokument/ablage.js");
    const { LNW_VORLAGEN } = await import("../../lib/lnwVordruck.js");
    const n0 = G.protokoll.length;
    const b = { vorlage: LNW_VORLAGEN[0], akte: "A-hf13ln", baustelle: "BS hf13ln", sids: ["s1"], zeitraum: { von: "2026-11-16", bis: "2026-11-22" }, zuErgaenzen: ["kunde"] };
    for (let i = 1; i <= 4; i++) {
      const r = await A.dokumenteInvalidierungBuendeln(() => A.dokumentAblage.nachfuehren({ ...b, id: "dok-ln-" + i, am: "2026-11-17T1" + i + ":00:00.000Z",
        tabellen: { t: Array.from({ length: i }, (_, j) => ({ tag: "2026-11-1" + (6 + j), h: i })) }, ohneGeste: true }, { gebuendelt: true }));
      await ruhe();
      expect(r.art).toBe(i === 1 ? "angelegt" : "neue_version");
      expect(r.dokument.version).toBe(i);
    }
    await ruhe();
    expect(G.protokoll.slice(n0).filter((p) => p.rpc === "dokument_version_archivieren" && p.status === 200 && !p.fehler).length).toBe(3);
    const ids = await archiviert();
    for (const id of ["dok-ln-1", "dok-ln-2", "dok-ln-3"]) expect(ids).toContain(id);
    expect(ids).not.toContain("dok-ln-4");
  }, 120000);
});
