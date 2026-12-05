// ============================================================
//  M12 · audit Glocke (05.12), lot 3 — sous la clé neuve fuhrpark:glocke_lot3_1205 (AUS à la pose).
//   D10-30/7 (20261205100930) : fuhrpark_fristen_ticken — sans state:verwaltung.maDokumente, le permis (30, 7,
//       abgelaufen) se lit sur l'ancienne fiche (state:fuhrpark.fuehrerscheine) seule, comme fuehrerscheineSicht ;
//       une lecture illisible reste « unlesbar » (n°266).
//   D9 (20261205100940) : _mat_miete_soll — la cible porte « matSeg: miete » (le Bereich Mietmaterial).
//  Clé AUS : hier, vérifié à chaque fois. Corps et inverses par md5(prosrc). PGlite, toutes les migrations. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const J = "2026-12-05T05:27:00.000Z";
const TAG = (n) => new Date(Date.parse("2026-12-05T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const L3 = "fuhrpark:glocke_lot3_1205";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const fristen = async () => (await q("select public.fuhrpark_fristen_ticken($1::timestamptz, false) r", [J]))[0].r;
const FP = (fuehrerscheine) => ({ fahrzeuge: [], protokolle: [], zuordnungen: [], fahrzeugAnfragen: [], fuehrerscheine });

beforeAll(async () => {
  db = await basisAufbauen();
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await schalter("fuhrpark:fz02_fristen_glocken", "an");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D10-30/7 · fuhrpark_fristen_ticken sans maDokumente : l'ancienne fiche", () => {
  it("clé AUS : ohne_verwaltung, rien écrit ; clé AN : le palier 30 de l'ancienne fiche sonne ; illisible : unlesbar", async () => {
    await setzen("state:fuhrpark", FP({ "anna-a": { gueltigBis: TAG(20) } }));
    await setzen("state:verwaltung", { andere: 1 });
    const n0 = (await q("select count(*)::int n from public.notifications"))[0].n;
    expect(await fristen()).toEqual({ lauf: "ohne_verwaltung" });
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(n0);
    await schalter(L3, "an");
    const r = await fristen();
    expect(r.lauf).toBe("gelaufen");
    expect(r.fs_lauf).toBeUndefined();
    expect(r.fs_soll).toBe(2);
    const z = await q("select an from public.notifications where quelle_id like 'fz-fs:anna-a:%:30:%' order by an");
    expect([...new Set(z.map((x) => x.an))]).toEqual(["dispo:fuhrpark", "ma:anna-a"]);   // dispo:fuhrpark : une ligne par destinataire
    await setzen("state:verwaltung", "{kaputt");
    expect(await fristen()).toEqual({ lauf: "unlesbar" });
    await setzen("state:verwaltung", { maDokumente: [] });
    await schalter(L3, null);
  });
});

describe("D9 · _mat_miete_soll : la cible Mietmaterial", () => {
  const ziele = async () => (await q("select o_ziel from public._mat_miete_soll($1::jsonb, $2::timestamptz)",
    [JSON.stringify({ inventar: [], miete: [{ id: "mi-d9", bezeichnung: "Test Rüttler", rueckgabeGeplant: TAG(2) }] }), J])).map((x) => x.o_ziel);
  it("clé AUS : {view: material} ; clé AN : {view: material, matSeg: miete}", async () => {
    expect(await ziele()).toEqual([{ view: "material" }]);
    await schalter(L3, "an");
    expect(await ziele()).toEqual([{ view: "material", matSeg: "miete" }]);
    await schalter(L3, null);
  });
});

describe("corps et inverses (100940 → 100930)", () => {
  const md5 = async (fn) => (await q("select md5(p.prosrc) m from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1", [fn]))[0].m;
  const inv = (n) => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", n), "utf8");
  const INV = ["20261205100940_material_miete_ziel_lot3_inverse.sql", "20261205100930_fuhrpark_fristen_lot3_d10_inverse.sql"];
  it("clé AN : chaque inverse refuse (55000)", async () => {
    await schalter(L3, "an");
    for (const n of INV) { let c = null; try { await db.exec(inv(n)); } catch (e) { c = e.code; } expect(c, n).toBe("55000"); }
    await schalter(L3, null);
  });
  it("clé AUS : les inverses rendent les corps de base À L'OCTET", async () => {
    const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/m12-audit-glocke-1205/lot3-basis-md5.json"), "utf8"));
    for (const n of INV) await db.exec(inv(n));
    for (const [fn, m] of Object.entries(BASIS)) expect(await md5(fn), fn).toBe(m);
  });
});
