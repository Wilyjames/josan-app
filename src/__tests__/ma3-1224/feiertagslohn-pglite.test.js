// MA-3 · 25.12.2026 · 20261224016800 : das Konto liest SEINEN Satz für den Feiertagszuschlag, nie den eines anderen. PGlite, erfundene Daten.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
const N = "20261224016800_mein_feiertagslohn_1225", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
let db, ma, ich; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (id, rolle = "authenticated") => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(id ? { sub: id, role: rolle } : { role: rolle })]); await db.exec(`set local role ${rolle}`); try { return (await q("select public.mein_feiertagslohn_1225() r"))[0].r; } catch (e) { return e.code; } } finally { await db.exec("rollback"); } };
const setzen = async (k, v) => { await db.exec("set session_replication_role = replica"); await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, v]); await db.exec("set session_replication_role = origin"); };
const LOHN = (eigen) => ({ loehne: { [eigen]: { std: 11, "150 SA": 12, zusaetze: { 150: 2 } }, fremd1: { std: 99 } }, funktionsZusaetze: { 150: 3 }, vma: { satz: 7 },
  zuschlaege: { regeln: [{ id: "n", name: "Nacht", typ: "nacht", proz: 25, aktiv: true }, { id: "f", name: "Feiertagszuschlag", typ: "feiertag", proz: 100, aktiv: true }], feiertage: ["2026-12-25"] } });
beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(MIG);
  ma = KONTEN.find((k) => k.role === "mitarbeiter" || k.drole === "mitarbeiter" || !k.drole);
  await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ma.id, role: "authenticated" })]); ich = (await q("select public.app_state_eigene_ids() i"))[0].i; await db.exec("rollback");
}, 300000);
afterAll(async () => { await db?.close(); });
describe("mein_feiertagslohn_1225", () => {
  it("der Mitarbeiter bekommt seinen Satz, seine Konditionen und die Regel Feiertag, sonst nichts", async () => {
    expect(ich.length).toBeGreaterThan(0); const eigen = ich[0];
    await setzen("state:lohnsaetze", JSON.stringify(LOHN(eigen)));
    await setzen("state:lohnkonditionen", JSON.stringify([{ id: "a", mitarbeiterId: eigen, art: "grundlohn", wert: 13, gueltigAb: "2026-12-01", gesetztVon: "x", notiz: "geheim" }, { id: "b", mitarbeiterId: "fremd1", art: "grundlohn", wert: 98, gueltigAb: "2026-12-01" }, { id: "c", mitarbeiterId: eigen, art: "grundlohn", wert: 14, gueltigAb: "2026-12-01", zurueckgenommen: { am: "x" } }, { id: "d", mitarbeiterId: "", art: "zusatz_global", schluessel: "150", wert: 5, gueltigAb: "2026-12-01" }]));
    const r = await als(ma.id);
    expect(r.lohn).toEqual({ std: 11, "150 SA": 12 }); expect(r.konditionen.map((k) => [k.id, k.wert])).toEqual([["a", 13]]);
    expect(r.zuschlaege.regeln.map((x) => x.id)).toEqual(["f"]); expect(r.zuschlaege.feiertage).toEqual(["2026-12-25"]);
    expect(Object.keys(r).sort()).toEqual(["konditionen", "lohn", "zuschlaege"]); expect(JSON.stringify(r)).not.toMatch(/99|98|geheim|fremd|vma/);
  });
  it("kein Parameter ; ohne Anmeldung zu ; ein Konto ohne Akte bekommt nichts ; ein anderes Konto nie diesen Satz", async () => {
    expect((await q("select pronargs n from pg_proc where proname = 'mein_feiertagslohn_1225'"))[0].n).toBe(0);
    expect(await als(null, "anon")).toBe("42501"); expect(await als("00000000-0000-4000-8000-00000000dead")).toBeNull();
    for (const k of KONTEN.filter((x) => x.id !== ma.id)) { const r = await als(k.id); if (r) expect(r.lohn, k.drole).toBeNull(); }
  });
  it("kein Lohn eingetragen : null ; kaputter Speicher : null, kein Fehler", async () => {
    await setzen("state:lohnsaetze", JSON.stringify({ loehne: { fremd1: { std: 99 } } })); expect(await als(ma.id)).toMatchObject({ lohn: null, zuschlaege: null });
    const typ = (await q("select data_type t from information_schema.columns where table_name = 'app_state' and column_name = 'value' and table_schema = 'public'"))[0].t;
    await setzen("state:lohnsaetze", typ === "jsonb" ? JSON.stringify("{kaputt") : "{kaputt"); expect(await als(ma.id)).toBeNull();
  });
  it("zweimal gesetzt gleich ; der Rückweg nimmt die Tür weg", async () => { await db.exec(MIG); await db.exec(INV); expect(await q("select 1 from pg_proc where proname = 'mein_feiertagslohn_1225'")).toEqual([]); await db.exec(MIG); });
});
