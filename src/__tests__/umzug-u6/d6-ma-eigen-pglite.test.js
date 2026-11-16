// ============================================================
//  K1-UMZUG-D6 — Review R14 (#43 6542491639) : die MA-« eigen »-Schlüssel
//  (lib/kvEigen.js EIGEN_SCHLUESSEL) der D6 — state:msgs, state:anwesen,
//  state:psaq — gehen für ein Konto, das sie « en part » liest, NIE durch die
//  Tür : Schalter AUS UND EIN schreiben über app_state_eigen_schreiben,
//  0 Fehler, die Zeilen der anderen bleiben. Der Mitarbeiter ist ein echtes
//  Konto unter RLS (role authenticated, Profil mitarbeiter) ; Browser = echtes
//  supabase.js + storage.js + d6Anmelden.js. Fixtures wie
//  w4/r35-ma-nur-eigene-zeilen-pglite. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000000d6c01";
const montag = (() => { const d = new Date(); const t = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - t); return d.toISOString().slice(0, 10); })();
const WERTE = {
  "app:stammdaten": { mitarbeiter: [
    { id: "m-1", name: "Anna Muster", funktionen: ["150"] },
    { id: "m-2", name: "Bert Beispiel", funktionen: ["300"] }] },
  "plan:week:KW44": { tag: "KW44", monday: montag + "T00:00:00.000Z", blocks: [
    { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "Nord", "", "", "", ""],
      d: [["07:00", "Kunde A"], ["07:00", "Kunde A"], ["07:00", "Kunde A"], null, null, null, null],
      p: [[["150 SA", "Anna Muster", "", "", "m-1", ""], null, null],
          [["300", "Bert Beispiel", "", "1", "m-2", ""], null, ["300", "Bert Beispiel", "", "", "m-2", ""]]],
      m: [] }] },
  "state:msgs": [
    { id: "x1", maId: "m-1", from: "ma", text: "Hallo" },
    { id: "x2", maId: "m-2", from: "ma", text: "Hier Bert Beispiel" }],
  "state:anwesen": {
    "KW44_0_0_0": { st: "da" },
    "KW44_0_0_1": { st: "krank", grund: "Grippe", wer: "Bert Beispiel", notiz: "privat" } },
  "state:psaq": {
    "KW44_0_0_0": { ok: true, wer: "Anna Muster" },
    "KW44_0_0_1": { ok: true, wer: "Bert Beispiel" } },
};
const GESTE = {
  "state:msgs": (w) => [...w, { id: "x9", maId: "m-1", from: "ma", text: "Neu" }],
  "state:anwesen": (w) => ({ ...w, "KW44_0_0_0": { st: "spaet", grund: "Stau" } }),
  "state:psaq": (w) => ({ ...w, "KW44_0_0_0": { ok: false, wer: "Anna Muster" } }),
};
const DOM = { "state:msgs": "msgs", "state:anwesen": "anwesen", "state:psaq": "psaq" };

const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const voll = async (k) => JSON.parse((await roh("select value from public.app_state where key = $1", [k]))[0].value);
let S, BF;

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'anna@d6.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@d6.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"msgs":"an","anwesen":"an","psaq":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  for (const [k, v] of Object.entries(WERTE)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  G.sub = MA1;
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
  BF = await import("../../data/backendFlag.js");
  await import("../../lib/umzug/d6Anmelden.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("D6 · MA-« eigen »-Schlüssel nie durch die Tür (R14)", { timeout: 120000 }, () => {
  for (const ein of [false, true]) {
    for (const key of Object.keys(GESTE)) {
      it(`${key} · Schalter ${ein ? "EIN" : "AUS"} : MA schreibt seine Part über app_state_eigen_schreiben, 0 Fehler, die anderen Zeilen bleiben`, async () => {
        const karte = ein ? { ["schreib_zeile." + DOM[key]]: "ein" } : {};
        BF._readFromFuerBank(karte);
        await roh(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
                   on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
        await roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(WERTE[key]), key]);
        S._resetFuerTests && S._resetFuerTests();
        const part = await S.sGet(key, null, { frisch: true });
        expect(window.storage.alsTeilGelesen(key), "en part gelesen").toBe(true);
        G.protokoll.length = 0;
        const e = await S.sSet(key, GESTE[key](part)).then(() => null, (x) => x);
        expect(e ? String(e.message || e) : null, "0 Fehler").toBeNull();
        expect(G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen"), "nicht durch die Tür").toEqual([]);
        const eigen = G.protokoll.filter((p) => p.rpc === "app_state_eigen_schreiben");
        expect(eigen.map((p) => p.status), "über app_state_eigen_schreiben").toEqual([200]);
        expect(G.protokoll.filter((p) => p.status >= 400), "kein Fehler").toEqual([]);
        const w = await voll(key);
        // die Zeile der anderen (Bert) bleibt unverändert
        if (key === "state:msgs") { expect(w).toContainEqual(WERTE[key][1]); expect(w.find((x) => x.id === "x9")).toBeTruthy(); }
        else { expect(w["KW44_0_0_1"]).toEqual(WERTE[key]["KW44_0_0_1"]); expect(w["KW44_0_0_0"]).toMatchObject(GESTE[key](part)["KW44_0_0_0"]); }
      });
    }
  }
});
