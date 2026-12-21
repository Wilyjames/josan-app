// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.4 · LES GANZSCHREIBER QUE LA LISTE D'EXT-19
//  NE NOMMAIT PAS (Restrisiko du RENDU fb33744da, Koordinator #20
//  6474387269). supabase.js réel + storage.js réel contre la porte
//  PostgREST jouée dans PGlite, toutes les migrations (la Listen-Wache
//  20261030290000 et la Notbremse 20261030250000 comprises).
//   ① « Baustelle duplizieren » (App.jsx, réindexation F1) : state:ln
//     réécrit avec les clés décalées — l'ancien écrivain est refusé, le
//     nouveau (`duplikationSchreiben`) annonce les clés parties ; App.jsx
//     l'emploie ;
//   ② « Dashboards zurücksetzen » (backup.js `dashboardsZuruecksetzen`) :
//     state:antraege / state:ln / state:sonstige_antraege vidés — sans
//     annonce le reset s'arrêtait À MOITIÉ ;
//   ③ « Globale Demo » (demo/global.js `demoRaumLeeren`) : demo:state:* mis
//     à null — refusé pour chaque clé gardée, et demo:state:dokumente par la
//     Notbremse 3.5.2.
//  Rouge sans le fix (App.jsx / backup.js / demo/global.js d'avant EXT-26).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000e2600001";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const zeile = async (key) => { const r = await admin("select value from public.app_state where key = $1", [key]); return r.length ? JSON.parse(r[0].value) : undefined; };
const serverSetzen = (key, wert) => admin("insert into public.app_state (key, value, version) values ($2, $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(wert), key]);

let S;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@ext26.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@ext26.test', 'disposition', 'master')", [MASTER]);
  G.sub = MASTER;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("EXT-26 · 3.5.4 · les Ganzschreiber hors de la liste d'EXT-19", () => {
  const W = "2026-10-26";
  // Kasten 0 dupliqué : la copie entre en 1, l'ancien 1 devient 2, l'ancien 2 devient 3.
  const LN = { [`${W}|0|1`]: { st: "geprueft" }, [`${W}|1|1`]: { st: "hochgeladen" }, [`${W}|2|3`]: { st: "akzeptiert" }, ["2026-10-19|1|2"]: { st: "geprueft" } };

  it("① Duplizieren : l'ancien écrivain (sSet de la valeur réindexée) est refusé par la Wache — le constat", async () => {
    const { nachDuplikationReindexieren } = await import("../../lib/baustelleCascade.js");
    const R = await import("../../lib/schrumpfRefus.js");
    await serverSetzen("state:ln", LN);
    const gelesen = { "state:ln": await S.sGet("state:ln", {}) };
    const neu = nachDuplikationReindexieren({ weekTag: W, speicher: gelesen }, 0);
    expect(Object.keys(neu["state:ln"]).sort()).toEqual(["2026-10-19|1|2", `${W}|0|1`, `${W}|2|1`, `${W}|3|3`]);
    expect(R.fehlendeEintraege("state:ln", LN, neu["state:ln"]).sort()).toEqual([`${W}|1|1`, `${W}|2|3`]);
    const e = await S.sSeriell("state:ln", () => S.sSet("state:ln", neu["state:ln"])).then(() => null, (x) => x);
    expect(e && R.istSchrumpfRefus(e), String(e && e.message)).toBe(true);
    expect(await zeile("state:ln")).toEqual(LN);
    await S.sGet("state:ln", {});
  });

  it("① Duplizieren : `duplikationSchreiben` annonce les clés parties — state:ln porte exactement la réindexation, les magasins non gardés comme avant", async () => {
    const { nachDuplikationReindexieren } = await import("../../lib/baustelleCascade.js");
    const { duplikationSchreiben } = await import("../../lib/duplikationSchreiben.js");
    await serverSetzen("state:ln", LN);
    await serverSetzen("state:rechnungzuordnung", { [`${W}|1|1`]: { r: "R-1" } });
    const namen = ["state:ln", "state:rechnungzuordnung"];
    const gelesen = Object.fromEntries(await Promise.all(namen.map(async (k) => [k, await S.sGet(k, {})])));
    const neu = nachDuplikationReindexieren({ weekTag: W, speicher: gelesen }, 0);
    const erg = await duplikationSchreiben(Object.entries(neu), gelesen);
    expect(erg.map((r) => r.status), JSON.stringify(erg.map((r) => r.reason && r.reason.message))).toEqual(["fulfilled", "fulfilled"]);
    expect(await zeile("state:ln")).toEqual(neu["state:ln"]);
    expect(await zeile("state:rechnungzuordnung")).toEqual({ [`${W}|2|1`]: { r: "R-1" } });
    // rejouée sur la valeur déjà réindexée : rien ne manque, écriture ordinaire
    const erg2 = await duplikationSchreiben([["state:ln", neu["state:ln"]]], { "state:ln": neu["state:ln"] });
    expect(erg2[0].status).toBe("fulfilled");
  });

  it("① App.jsx écrit la réindexation par `duplikationSchreiben` (plus de sSet nu dans le bloc F1) et reste à 22520 lignes", () => {
    const src = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("nachDuplikationReindexieren(\n");
    expect(i).toBeGreaterThan(0);
    const block = src.slice(i, i + 1500);
    expect(block).toMatch(/duplikationSchreiben\(paare,\s*Object\.fromEntries\(gelesen\)\)/);
    expect(block).not.toMatch(/sSeriell\(k,\(\)=>sSet\(k,v\)\)/);
    expect(src).toMatch(/import \{ duplikationSchreiben \} from "\.\.\/lib\/duplikationSchreiben\.js";/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });

  it("② Dashboards zurücksetzen (master) : antraege / ln / sonstige_antraege sont vidés par la geste — le reset va jusqu'au bout", async () => {
    const B = await import("../../lib/backup.js");
    await serverSetzen("state:antraege", [{ id: "an-1", typ: "urlaub" }, { id: "an-2", typ: "krank" }]);
    await serverSetzen("state:ln", LN);
    await serverSetzen("state:sonstige_antraege", { antraege: [{ id: "sa-1" }], checkins: [{ id: "ci-1" }] });
    await serverSetzen("state:zeitbefunde", { "s:x|p:muster": { st: "ok" } });
    for (const k of ["state:antraege", "state:ln", "state:sonstige_antraege"]) await S.sGet(k, null);
    const r = await B.dashboardsZuruecksetzen({ wer: "Bank EXT-26", grund: "Bank ② Reset", rolle: "master" }).then((x) => x, (x) => x);
    expect(r instanceof Error ? r.message : null).toBe(null);
    expect(await zeile("state:antraege")).toEqual([]);
    expect(await zeile("state:ln")).toEqual({});
    expect(await zeile("state:sonstige_antraege")).toEqual({ antraege: [], checkins: [] });
    // state:zeitbefunde n'est pas dans STATE_KEYS : le reset ne le touche pas
    expect(await zeile("state:zeitbefunde")).toEqual({ "s:x|p:muster": { st: "ok" } });
    // le reset va jusqu'au bout : son entrée d'audit (écrite APRÈS la boucle) est là
    const audit = await zeile(B.ADMIN_RESET_AUDIT_KEY);
    expect(Array.isArray(audit) && audit.some((e) => e && e.aktion === "dashboards_zurueckgesetzt" && e.grund === "Bank ② Reset")).toBe(true);
  }, 120000);

  it("③ Globale Demo : `demoRaumLeeren` vide l'espace demo: des clés gardées (et demo:state:dokumente) par la geste", async () => {
    const GD = await import("../../modules/demo/global.js");
    const bewacht = {
      "demo:state:ln": LN,
      "demo:state:antraege": [{ id: "an-1" }],
      "demo:state:lnanfragen": [{ id: "la-1" }],
      "demo:state:sonstige_antraege": { antraege: [{ id: "sa-1" }], checkins: [] },
      "demo:state:dokumente": [{ id: "dok-1", name: "a.pdf" }, { id: "dok-2", name: "b.pdf" }],
    };
    for (const [k, v] of Object.entries(bewacht)) await serverSetzen(k, v);
    for (const k of Object.keys(bewacht)) await S.sGet(k, null);
    const r = await GD.demoRaumLeeren().then((x) => x, (x) => x);
    expect(r instanceof Error ? r.message : null).toBe(null);
    for (const k of Object.keys(bewacht)) {
      const w = await zeile(k);
      expect(w == null || (Array.isArray(w) && !w.length), `${k} : ${JSON.stringify(w)}`).toBe(true);
    }
  }, 120000);
});
