// ============================================================
//  AUDIT-SERVEUR V2 (24.12.2026, compte 4, SRV2) · 20261224004600_msgs_schnell_1224 (PGlite, arbre entier, monde de banc).
//   ① kv_zeilen_eintraege : l'ancien corps gardé à côté ; chaque domaine déclaré × 40 listes tirées au sort (ids en double, vides, null, nombres,
//      booléens, objets, accents ; éléments qui ne sont pas des objets), mêmes lignes dans le même ordre ;
//   ② la part « msgs » d'un compte : mêmes messages que app_state_ma_ich, pour chaque compte et des messages tordus ;
//   ③ un message envoyé par un Mitarbeiter puis par le bureau : mêmes réponses, mêmes lignes (kv_zeilen, forme, miroir) ;
//   ④ pose, rejeu, inverse au caractère ; un corps inattendu arrête la pose.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224004600_msgs_schnell_1224.sql");
const INV = lies("supabase/rollback/20261224004600_msgs_schnell_1224_inverse.sql");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (drole, sql, p) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === drole).id, role: "authenticated" })]);
  await db.exec("savepoint r; set local role authenticated");
  try { const r = (await q(sql, p))[0].r; await db.exec("reset role; release savepoint r"); return r; } catch (e) { await db.exec("rollback to savepoint r; reset role"); return `fehler ${e.code} ${e.message}`; }
};
let saat = 7; const zufall = (n) => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat % n; };
const wahl = (l) => l[zufall(l.length)];
const IDS = ["a", "b", "ä-1", "Z", "10", "9", "", null, 10, 9.0, true, { x: 1 }, ["a"], "a|b", " a", "🙂"];
const FELDER = ["id", "nummer", "abIso", "baremId", "baustelleKey", "wurzel", "version", "beobachtetAb", "maId", "monat"];
const element = () => wahl([
  () => Object.fromEntries(FELDER.filter(() => zufall(4)).map((f) => [f, wahl(IDS)]).concat([["n", zufall(5)]])), () => Object.fromEntries(FELDER.map((f) => [f, `${f}-${zufall(6)}`])),
  () => Object.fromEntries(FELDER.map((f) => [f, `${f}-${zufall(6)}`])), () => wahl([1, "text", null, [1], [], {}])])();
const FN = "('public.kv_zeilen_eintraege(text,jsonb)'::regprocedure, 'public.app_state_ma_projektion(text,text,jsonb)'::regprocedure)";
const defs = async () => (await q(`select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) m, proacl::text a from pg_proc where oid in ${FN} order by 1`));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(INV);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "schreib_zeile.msgs": "ein", "lies_zeile.msgs": "ein" })]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224004600 : les messages sans un appel par ligne", () => {
  it("① chaque domaine × 40 listes tirées au sort : mêmes lignes, même ordre", async () => {
    const def = (await q("select pg_get_functiondef('public.kv_zeilen_eintraege(text,jsonb)'::regprocedure) d"))[0].d;
    await db.exec(def.replace("FUNCTION public.kv_zeilen_eintraege(", "FUNCTION public.kv_zeilen_eintraege_alt("));
    await db.exec(MIG);
    const dom = await q("select domaene, spec from public.kv_zeilen_domaenen order by 1"); expect(dom.length).toBeGreaterThan(80);
    const specs = [...dom.map((d) => d.spec), [{ form: "liste", pfad: [], teil: "", id: 5 }], [{ form: "liste", pfad: [], teil: "", id: { a: 1 } }], [{ form: "liste", pfad: [], id: null }], [{ form: "liste", pfad: [], teil: "x", id: "nummer" }]];
    let zeilen = 0;
    for (const spec of specs) for (let r = 0; r < 40; r++) {
      const liste = () => Array.from({ length: zufall(12) }, element);
      const wert = (spec[0].pfad || []).length || spec.length > 1 ? Object.fromEntries(spec.filter((s) => (s.pfad || []).length).map((s) => [s.pfad[0], s.form === "liste" ? wahl([liste(), liste(), liste(), {}, null]) : { a: 1, b: null }])) : spec[0].form === "liste" ? liste() : { a: 1, b: null };
      const [z] = await q(`select (select jsonb_agg(to_jsonb(x) order by o) from public.kv_zeilen_eintraege_alt($1, $2::jsonb) with ordinality x(teil, eintrag_id, daten, o)) a,
        (select jsonb_agg(to_jsonb(x) order by o) from public.kv_zeilen_eintraege($1, $2::jsonb) with ordinality x(teil, eintrag_id, daten, o)) n`, [JSON.stringify(wert), JSON.stringify(spec)]);
      expect(z.n, JSON.stringify([spec, wert])).toEqual(z.a); zeilen += (z.a || []).length;
    }
    expect(zeilen).toBeGreaterThan(3000);
    await db.exec("drop function public.kv_zeilen_eintraege_alt(text, jsonb)"); await db.exec(INV);
  }, 300000);

  it("②③ la part de chaque compte et l'envoi d'un message : mêmes réponses, mêmes lignes", async () => {
    const eigen = (await q("select a.ma_id from (select set_config('request.jwt.claims', $1, false)) s, lateral public.app_state_ma_akte() a", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === "mitarbeiter").id, role: "authenticated" })]))[0].ma_id;
    expect(eigen).toBeTruthy(); await q("select set_config('request.jwt.claims', '', false)");
    const L = Array.from({ length: 300 }, (_, i) => ({ id: `n-${i}`, maId: wahl([eigen, ` ${eigen} `, "fremd", null, 5, "", eigen.toUpperCase()]), name: "Erfunden", from: i % 2 ? "ma" : "dispo", text: `T ${i}`, ts: "2026-12-01T08:00:00Z" }));
    await q("update public.app_state set value = $1, version = version + 1 where key = 'state:msgs'", [JSON.stringify(L)]);
    const tordu = JSON.stringify([...L.slice(0, 20), 1, "x", null, [eigen], { maId: { a: eigen } }, { maId: [eigen] }]);
    const lauf = async () => {
      await db.exec("begin"); const out = [];
      try {
        for (const k of ["mitarbeiter", "teamleiter", "chefin"].filter((d) => KONTEN.some((x) => x.drole === d))) {
          await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((x) => x.drole === k).id, role: "authenticated" })]);
          for (const w of [tordu, "{}", "null", "[]"]) out.push((await q("select public.app_state_ma_projektion('msgs', 'state:msgs', $1::jsonb)::text r", [w]))[0].r);
        }
        const teil = await als("mitarbeiter", "select public.app_state_eigen_lesen('state:msgs') r"); out.push(teil);
        const neu = [...JSON.parse(teil.value), { id: "neu-1", maId: eigen, name: "Erfunden", from: "ma", von: "Erfunden", text: "Hallo", topic: "allgemein", ts: "2026-12-24T10:00:00Z" }];
        out.push(await als("mitarbeiter", "select public.app_state_eigen_schreiben('state:msgs', $1, $2) r", [JSON.stringify(neu), teil.version]));
        out.push(await als("chefin", "with u as (update public.app_state set value = $1, version = version + 1 where key = 'state:msgs' returning version) select version::text r from u", [JSON.stringify([...L.slice(5), { id: "neu-2", maId: "fremd", from: "dispo", text: "Büro" }])]));
        out.push((await q("select md5(string_agg(teil || '|' || eintrag_id || '|' || coalesce(daten::text, '-') || '|' || version, ',' order by teil, eintrag_id)) r, count(*)::int n, count(daten)::int d from public.kv_zeilen where schluessel = 'state:msgs'"))[0]);
        out.push((await q("select form, kv_version::text v from public.kv_zeilen_form where schluessel = 'state:msgs'"))[0]);
        out.push((await q("select md5(value) v from public.app_state where key = 'state:msgs'"))[0]);
      } finally { await db.exec("rollback"); }
      return out;
    };
    const vor = await lauf(); await db.exec(MIG); const nach = await lauf();
    expect(nach).toEqual(vor);
    expect(JSON.parse(vor[0]).length).toBeGreaterThan(3); expect(JSON.stringify(vor)).not.toContain("fehler"); expect(vor.at(-3).d).toBe(296);
  }, 300000);

  it("④ pose, rejeu, inverse ; un corps inattendu arrête la pose", async () => {
    await db.exec(INV); const alt = await defs(); await db.exec(MIG); const neu = await defs(); expect(neu).not.toEqual(alt); expect(neu.map((x) => x.a)).toEqual(alt.map((x) => x.a));
    await db.exec(MIG); expect(await defs()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect(await defs()).toEqual(alt);
    await db.exec("begin; create or replace function public.kv_zeilen_eintraege(p_value text, p_spec jsonb) returns table(teil text, eintrag_id text, daten jsonb) language sql stable security definer as $$ select null::text, null::text, null::jsonb where false $$");
    await expect(db.exec(MIG)).rejects.toThrow(/Anker/); await db.exec("rollback");
  }, 300000);
});
