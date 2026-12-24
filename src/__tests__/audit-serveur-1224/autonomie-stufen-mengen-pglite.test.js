// ============================================================
//  AUDIT-SERVEUR (24.12.2026, compte 4, SRV2) · 20261224007800_autonomie_stufen_mengen_1224 (PGlite, arbre entier, monde de banc).
//   ① AU HASARD : l'ancien corps, gardé sous un autre nom, et le nouveau : même niveau et même plafond pour chaque ligne, après chaque changement des ancres,
//      des réglages, des niveaux par domaine, du catalogue (paie, argent, projets) et des clés ; ② pose, rejeu, inverse ; un corps inattendu arrête tout.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224007800_autonomie_stufen_mengen_1224.sql"), INV = lies("supabase/rollback/20261224007800_autonomie_stufen_mengen_1224_inverse.sql");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async (n) => (await q(`select pg_get_functiondef('public.${n}()'::regprocedure) d`))[0].d;
const zahl = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec((await def("zwilling_autonomie_stufen_1222")).replace("public.zwilling_autonomie_stufen_1222(", "public.alt_stufen(")); await db.exec(MIG);
  await db.exec("set session_replication_role = replica");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224007800 : les niveaux du catalogue en une passe", () => {
  it("① même niveau, même plafond, pour chaque ligne, après chaque changement", async () => {
    const z = zahl(7800), wahl = (a) => a[Math.floor(z() * a.length)], bilder = new Set(), stufen = new Set();
    const KEYS = (await q("select distinct (regexp_matches(prosrc, '''((?:zwilling|autopilot|perf|fix)[a-z]*:[a-z0-9_]+)''', 'g'))[1] k from pg_proc where proname in ('zwilling_autopilot_an', 'zwilling_autopilot_tx', 'zwilling_stufe5_an', 'zwilling_stufe5_tx', 'zwilling_selbst_eigene_an', 'zwilling_selbst_stopp_deckel_an')")).map((x) => x.k);
    expect(KEYS.length).toBeGreaterThan(1);
    const BEREICHE = [...(await q("select string_agg(pg_get_constraintdef(oid), ' ') d from pg_constraint where conrelid = 'public.zwilling_selbststaendigkeit'::regclass and contype = 'c' and conname like '%bereich%'"))[0].d.matchAll(/'([a-z_]+)'/g)].map((m) => m[1]); expect(BEREICHE.length).toBeGreaterThan(3);
    const eine = "(select id from public.zwilling_katalog order by md5(id || $1) limit 1)";
    for (let i = 0; i < 130; i++) {
      const s = String(i);
      await wahl([
        () => db.query(`insert into public.zwilling_anker (art, element, katalog_id) values ($2, $3, ${eine}) on conflict (art, element) do update set katalog_id = excluded.katalog_id`,
          [s, wahl(["regel", "modell"]), wahl(["lohn_ist_abweichung", "abwesenheit_offen", "aufgabe_ueberfaellig", "nachweis_laeuft_ab", "nachtrag", "projekt_neu", "lv_x", `frei_${i}`])]),
        () => db.query("delete from public.zwilling_anker where ctid = (select ctid from public.zwilling_anker order by md5(element || $1) limit 1)", [s]),
        () => db.query("update public.zwilling_autonomie set stufe = $2 where katalog_id = (select katalog_id from public.zwilling_autonomie order by md5(katalog_id || $1) limit 1)", [s, wahl([1, 2, 3, 4, 5])]),
        () => db.query("delete from public.zwilling_autonomie where katalog_id in (select katalog_id from public.zwilling_autonomie order by md5(katalog_id || $1) limit 5)", [s]),
        () => db.query(`update public.zwilling_katalog set modul = $2, domaene = $3, art = $4, herkunft = $5 where id = ${eine}`, [s, wahl(["lohn", "projekte", "planung"]), wahl(BEREICHE.filter((b) => b !== "global")), wahl(["aktion", "meldung"]), wahl(["inhaberin", "vorschlag"])]),
        () => db.query("insert into public.zwilling_selbststaendigkeit overriding system value select (jsonb_populate_record(null::public.zwilling_selbststaendigkeit, jsonb_build_object('bereich', $1::text, 'stufe', $2::int, 'version', 1 + coalesce((select max(version) from public.zwilling_selbststaendigkeit), 0), 'id', 900000 + coalesce((select max(id) from public.zwilling_selbststaendigkeit), 0), 'am', now()))).*",
          [wahl(BEREICHE), wahl([1, 2, 3, 4])]),
        () => db.query("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [wahl(KEYS), wahl(["an", "aus"])]),
      ])();
      const d = await q("select coalesce(a.katalog_id, n.katalog_id) id, a.stufe sa, n.stufe sn, a.grenze ga, n.grenze gn from public.alt_stufen() a full join public.zwilling_autonomie_stufen_1222() n on n.katalog_id = a.katalog_id where (a.stufe, a.grenze) is distinct from (n.stufe, n.grenze)");
      expect(d, `Runde ${i}`).toEqual([]);
      const [b] = await q("select md5(string_agg(x::text, '|' order by katalog_id)) m, count(*)::int n, (select count(*)::int from public.zwilling_katalog) k, array_agg(distinct x.stufe || '/' || x.grenze) a from public.zwilling_autonomie_stufen_1222() x");
      expect(b.n).toBe(b.k); bilder.add(b.m); for (const x of b.a) stufen.add(x);
    }
    expect(bilder.size).toBeGreaterThan(20); expect(stufen.size).toBeGreaterThan(6);
  }, 300000);
  it("② pose, rejeu, inverse ; un corps inattendu arrête tout", async () => {
    const neu = await def("zwilling_autonomie_stufen_1222"); await db.exec(MIG); expect(await def("zwilling_autonomie_stufen_1222")).toBe(neu);
    await db.exec(INV); await db.exec(INV); const alt = await def("zwilling_autonomie_stufen_1222"); expect(alt.replace("zwilling_autonomie_stufen_1222(", "x(")).toBe((await def("alt_stufen")).replace("alt_stufen(", "x("));
    await db.exec("begin"); await db.exec(alt.replace("as lohnregel,", "as lohnregel ,")); await expect(db.exec(MIG)).rejects.toThrow(/erwartet 1/); await db.exec("rollback"); await db.exec(MIG); expect(await def("zwilling_autonomie_stufen_1222")).toBe(neu);
  }, 60000);
});
