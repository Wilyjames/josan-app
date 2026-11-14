// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURES de l'audit SQL, annexe A (miroirs kvs_) : FAUTE-A2-sql-23 (F1),
//  -25 (F3), -27 (F5), -28 (F6) ; et -26 (F4) : gardien seul (déjà fermé en prod).
//  Migration 20261113432880_a2m_kvs_mineurs.sql (greffes). Les miroirs sont appelés directement
//  (superutilisateur du banc = le déclencheur), DONNÉES INVENTÉES, PGlite locale. Rouge sans : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432880_a2m_kvs_mineurs.sql";
const ROT = process.env.M_ROT === "1";
let db;
const rows = async (sql, p) => (await db.query(sql, p)).rows;
const J = (x) => (x == null ? null : JSON.stringify(x));
async function kv(key, value) {
  await db.exec("set session_replication_role = replica");
  try { await db.query("insert into public.app_state (key, value) values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value", [key, J(value)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await basisAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // rejouable : les marques arrêtent un second passage
}, 600000);
afterAll(async () => { await db?.close(); });

describe("F1 — kvs_ist : l'occupant d'une rangée renumérotée", () => {
  it("A retiré, l'entrée de B (identique) remonte en rangée 0 : ist_zeiten dit B, plus A", async () => {
    const tage = (name) => Array.from({ length: 7 }, () => ["Helfer", name, ""]);
    const E = { von: "07:00", bis: "16:00", st: "ok", plan: 540, ts: "2026-11-18T17:00:00Z" };
    await kv("plan:week:A2M47", { monday: "2026-11-16", blocks: [{ t: ["BS erfunden"], d: [], p: [tage("Arbeiter A erfunden"), tage("Arbeiter B erfunden")], m: [] }] });
    const alt = { A2M47_0_2_0: E, A2M47_0_2_1: E };
    await db.query("select public.kvs_ist(null, $1, 10, 'state:ist')", [J(alt)]);
    expect((await rows("select pos_idx, ma_name from public.ist_zeiten where woche_tag = 'A2M47' order by pos_idx")).map((r) => r.ma_name))
      .toEqual(["Arbeiter A erfunden", "Arbeiter B erfunden"]);
    await kv("plan:week:A2M47", { monday: "2026-11-16", blocks: [{ t: ["BS erfunden"], d: [], p: [tage("Arbeiter B erfunden")], m: [] }] });
    await db.query("select public.kvs_ist($1, $2, 11, 'state:ist')", [J(alt), J({ A2M47_0_2_0: E })]);
    expect(await rows("select pos_idx, ma_name from public.ist_zeiten where woche_tag = 'A2M47' order by pos_idx"))
      .toEqual([{ pos_idx: 0, ma_name: "Arbeiter B erfunden" }]);
  });
});

describe("F3 — clé supprimée puis recréée : le miroir ne se fige plus", () => {
  it("kvs_kaskaden : après suppression (v1055) et recréation (v1), la ligne suit le KV", async () => {
    const e = (grund) => [{ id: "k-a2m-f3", art: "baustelle_geloescht", wer: "erfunden", begonnenAm: "2026-11-01T08:00:00Z", offen: true, grund }];
    await db.query("select public.kvs_kaskaden(null, $1, 1055, 'state:kaskaden')", [J(e("alt"))]);
    await db.query("select public.kvs_kaskaden($1, null, 1056, 'state:kaskaden')", [J(e("alt"))]);
    await db.query("select public.kvs_kaskaden(null, $1, 1, 'state:kaskaden')", [J(e("neu"))]);
    expect((await rows("select grund from public.kaskaden where kaskade_id = 'k-a2m-f3'"))[0].grund).toBe("neu");
  });
  it("kvs_verwaltung : le compte de congés suit le KV recréé (24 → 26)", async () => {
    await db.query("insert into public.mitarbeiter (name, source_key) values ('VW erfunden', 'ma-a2m-f3')");
    const v = (n) => ({ urlaubKonto: { "ma-a2m-f3": { jahr: 2026, anspruch: n } } });
    await db.query("select public.kvs_verwaltung(null, $1, 1055, 'state:verwaltung')", [J(v(24))]);
    await db.query("select public.kvs_verwaltung($1, null, 1056, 'state:verwaltung')", [J(v(24))]);
    await db.query("select public.kvs_verwaltung(null, $1, 1, 'state:verwaltung')", [J(v(26))]);
    expect(Number((await rows("select u.anspruch from public.urlaub_konto u join public.mitarbeiter m on m.id = u.mitarbeiter_id where m.source_key = 'ma-a2m-f3'"))[0].anspruch)).toBe(26);
  });
});

describe("F5 — kvs_notifstatus_eintraege : un seul (global, id)", () => {
  it("id sous « global » imbriqué ET en clé plate : une ligne, l'imbriquée ; le plat seul reste lu", async () => {
    const r = await rows("select leser, notif_id, daten from public.kvs_notifstatus_eintraege($1)", [J({ global: { x: { g: "imbriqué" } }, x: { g: "plat" }, y: { g: "plat seul" } })]);
    expect(r.filter((z) => z.notif_id === "x")).toEqual([{ leser: "global", notif_id: "x", daten: { g: "imbriqué" } }]);
    expect(r.filter((z) => z.notif_id === "y")).toHaveLength(1);
  });
});

describe("F6 — kvs_kaskaden : « geschlossen » additionné", () => {
  it("deux ids rouverts : geschlossen = 2", async () => {
    const e = (ts) => ["k-a2m-f6a", "k-a2m-f6b"].map((id) => ({ id, art: "baustelle_geloescht", wer: "erfunden", begonnenAm: ts, offen: true }));
    await db.query("select public.kvs_kaskaden(null, $1, 1, 'state:kaskaden')", [J(e("2026-11-02T08:00:00Z"))]);
    const r = (await rows("select public.kvs_kaskaden($1, $2, 2, 'state:kaskaden') r", [J(e("2026-11-02T08:00:00Z")), J(e("2026-11-03T08:00:00Z"))]))[0].r;
    expect(r.geschlossen).toBe(2);
  });
});

describe("F4 — gardien : ausgangsdokumente sans écriture directe par le client (fait de la prod)", () => {
  it("le manifeste mesuré en prod : authenticated et anon n'ont AUCUN droit de table ; aucune migration ne leur en donne", async () => {
    const fs = await import("node:fs");
    const r = JSON.parse(fs.readFileSync("supabase/baseline/manifest-produktion.json", "utf8")).schema.recht;
    expect(r["ausgangsdokumente authenticated"]).toBe("-");
    expect(r["ausgangsdokumente anon"]).toBe("-");
    const grants = fs.readdirSync("supabase/migrations").filter((f) => f.endsWith(".sql"))
      .filter((f) => /grant[^;]*on\s+(table\s+)?(public\.)?ausgangsdokumente\b[^;]*to[^;]*\b(authenticated|anon)\b/i
        .test(fs.readFileSync(`supabase/migrations/${f}`, "utf8").replace(/--[^\n]*/g, "")));
    expect(grants).toEqual([]);
  });
});
