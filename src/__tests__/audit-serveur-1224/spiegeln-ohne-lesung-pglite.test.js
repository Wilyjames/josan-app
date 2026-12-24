// ============================================================
//  AUDIT-SERVEUR V2 (24.12.2026, compte 4, SRV2) · 20261224004800_spiegeln_ohne_lesung_1224 (PGlite, arbre entier, monde de banc).
//   ① chaque compte du monde, un compte inconnu, sans compte, un compte désactivé, × les clés allumées ou éteintes une à une : même réponse,
//      même refus (code et phrase), mêmes faits en base ; ② pose, rejeu, inverse au caractère ; un corps inattendu arrête la pose.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224004800_spiegeln_ohne_lesung_1224.sql");
const INV = lies("supabase/rollback/20261224004800_spiegeln_ohne_lesung_1224_inverse.sql");
const AN = { "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", "zwilling:q2_konzept_1213": "an", "zwilling:ein_zustand_1213": "an", "zwilling:echo_still_1216": "an" };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const spiegeln = async (sub) => {
  await q("select set_config('request.jwt.claims', $1, false)", [sub === "" ? "" : JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("savepoint r; set local role authenticated");
  try { const r = (await q("select public.zwilling_mein_zwilling_spiegeln() r"))[0].r; await db.exec("reset role; release savepoint r"); return r; } catch (e) { await db.exec("rollback to savepoint r; reset role"); return `fehler ${e.code} ${e.message}`; }
};
const defs = async () => (await q("select md5(pg_get_functiondef(oid)) m, proacl::text a from pg_proc where oid = 'public.zwilling_mein_zwilling_spiegeln()'::regprocedure"))[0];
const alles = async () => {
  const out = [];
  for (const o of [{}, ...Object.keys(AN).map((k) => ({ [k]: "aus" }))]) {
    await db.exec("begin");
    try {
      await karte(o);
      for (const k of [...KONTEN.map((x) => x.id), "00000000-0000-4000-8000-0000000fffff", ""]) out.push([JSON.stringify(o), k, await spiegeln(k)]);
      const chefin = KONTEN.find((k) => k.drole === "chefin").id; await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)");
      await db.exec("set local session_replication_role = replica"); await q("update public.profiles set aktiv = false where id = $1", [chefin]); await db.exec("set local session_replication_role = origin");
      out.push([JSON.stringify(o), "inaktiv", await spiegeln(chefin)]);
      out.push((await q("select jsonb_agg(to_jsonb(z) - 'letzte_am' - 'erste_am' - 'geschlossen_am' - 'nachweis_nr' order by z.id) r from public.zwilling_fakten z"))[0].r);
    } finally { await db.exec("rollback"); }
  }
  return out;
};

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV); await karte(AN);
  const abl = ["probe_a", "probe_b", "probe_c", "probe_d"];
  const ketten = abl.map((id, i) => ({ id: `funktion_folge:${id}:probe${i}`, kette: "funktion_folge", kontext: { folge: { modell: { id, name: `Ablauf ${i}` }, schritte: [1, 2, 3].map((nr) => ({ nr, titel: `Schritt ${nr}`, funktion_id: null })) } } }));
  const todos = ketten.map((k, i) => ({ id: `kette:${k.id}:folge_${1 + (i % 3)}`, status: i % 4 ? "offen" : "erledigt", titel: `Aufgabe ${i}`, deadline: "2026-12-30" }));
  await q("insert into public.app_state (key, value, version) values ('state:ketten', $1, 1), ('state:koordination', $2, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ketten), JSON.stringify({ todos })]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224004800 : le miroir sans la lecture jetée", () => {
  it("① chaque compte × chaque clé : même réponse, même refus, mêmes faits", async () => {
    const vor = await alles(); await db.exec(MIG); const nach = await alles();
    for (const [i, z] of vor.entries()) expect(nach[i], `Zeile ${i}`).toEqual(z);
    const t = JSON.stringify(vor); for (const c of ["42501", "55000"]) expect(t).toContain("fehler " + c);
    expect(vor.some((z) => z?.[2]?.netz > 0)).toBe(true);
  }, 300000);
  it("② pose, rejeu, inverse ; un corps inattendu arrête la pose", async () => {
    await db.exec(INV); const alt = await defs(); await db.exec(MIG); const neu = await defs(); expect(neu.m).not.toBe(alt.m); expect(neu.a).toBe(alt.a);
    await db.exec(MIG); expect(await defs()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect(await defs()).toEqual(alt);
    await db.exec("begin; create or replace function public.zwilling_mein_zwilling_spiegeln() returns jsonb language sql security definer set search_path = '' as $$ select null::jsonb $$");
    await expect(db.exec(MIG)).rejects.toThrow(/Anker/); await db.exec("rollback");
  }, 300000);
});
