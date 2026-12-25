// ============================================================
//  Z1, audit du serveur (25.12.2026) · 20261224016500 : une case par Ablauf, mêmes réponses (PGlite, monde de banc).
//   ① listes de tâches tirées au sort, valeurs cassées, « _ » joker de LIKE : mêmes lignes, même ordre, plusieurs Abläufe dans la même instruction ; ② une écriture de state:koordination
//   au milieu : sinon l'ancienne case parlerait ; retour à un point de sauvegarde ; ③ « compte actif du bureau ? » pour chaque compte ; ④ rejeu, retour exact, corps Windows.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224016500_ablauf_faecher_1225", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
let s = 9; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return (s >> 8) % n; }, aus = (l) => l[z(l.length)];
const stand = async () => JSON.stringify(await q("select p.oid::regprocedure::text f, md5(replace(pg_get_functiondef(p.oid), e'\\r', '')) d, proacl::text a from pg_proc p where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const setzen = (v) => q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [v]);
const MODELLE = ["a_b", "axb", "ab", "a", "urlaub_x", "urlaubsx", "a%b", "Ab_c", "a_b_c", "", "nie"];
const aufgabe = (m, i, felder = {}) => ({ id: `kette:funktion_folge:${m}:r${i}:folge_${1 + z(9)}`, createdAt: new Date(Date.now() - z(40) * 864e5).toISOString(), status: aus(["offen", "erledigt", "geprueft", "storniert", null]), erledigtAm: aus([new Date().toISOString(), "", "bald"]), ...felder });
const liste = () => JSON.stringify({ todos: Array.from({ length: z(80) }, (_, i) => aus([aufgabe(aus(MODELLE), i), aufgabe(aus(MODELLE), i), { id: `kette:funktion_folge:a:b:x${i}:folge_1`, createdAt: new Date().toISOString() }, { id: "kette:funktion_folge:a::folge_2", createdAt: new Date().toISOString() }, { id: "kette:funktion_folge", createdAt: "x" }, "kein Objekt", null])) });
const lesen = async () => (await q("select m, tage, (select jsonb_agg(to_jsonb(x)) from public.zwilling_schritt_aufgaben(m, tage) x)::text t from generate_series(0, 1) g(n), lateral (select 7 + 21 * g.n) d(tage), unnest($1::text[]) m order by tage, m", [[...MODELLE, null]]));

beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; await db.exec("set session_replication_role = replica"); }, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224016500 : ein Fach je Ablauf", () => {
  it("① gezogene Listen : dieselben Zeilen, dieselbe Reihenfolge", async () => {
    let n = 0; for (let i = 0; i < 60; i++) { await setzen(i % 12 === 5 ? aus(["", "{", "[]", '{"todos":7}', '{"todos":[]}']) : liste()); await db.exec(INV); const vor = await lesen(); await db.exec(MIG); expect(await lesen()).toEqual(vor); n += vor.filter((x) => x.t).length; }
    await q("delete from public.app_state where key = 'state:koordination'"); expect((await lesen()).every((x) => x.t === null)).toBe(true); expect(n).toBeGreaterThan(300);
  }, 300000);
  it("② eine Änderung mitten in der Anweisung, auch zurückgenommen : immer die gültige Liste", async () => {
    const eins = JSON.stringify({ todos: [aufgabe("a", 1, { id: "kette:funktion_folge:a:r:folge_1", createdAt: new Date().toISOString() })] }), zwei = JSON.stringify({ todos: [aufgabe("b", 1, { id: "kette:funktion_folge:b:r:folge_2", createdAt: new Date().toISOString() })] });
    await setzen(eins);
    await db.exec(`create or replace function pg_temp.probe(p text) returns text language plpgsql as $$ declare o text := ''; begin
      o := o || (select count(*) from public.zwilling_schritt_aufgaben('a', 28)) || (select count(*) from public.zwilling_schritt_aufgaben('b', 28));
      begin update public.app_state set value = p where key = 'state:koordination'; o := o || (select count(*) from public.zwilling_schritt_aufgaben('a', 28)) || (select count(*) from public.zwilling_schritt_aufgaben('b', 28)); perform set_config('zz.o', o, false); raise exception 'zurück'; exception when others then null; end;
      return o || '|' || (select count(*) from public.zwilling_schritt_aufgaben('a', 28)) || (select count(*) from public.zwilling_schritt_aufgaben('b', 28)); end $$`);
    for (const x of [INV, MIG]) { await db.exec(x); await db.exec("begin"); await q("select set_config('zz.o', '', false)"); expect((await q("select pg_temp.probe($1) o", [zwei]))[0].o).toBe("1001|10"); await db.exec("rollback"); }
  });
  it("③ « aktives Büro ? » : für jedes Konto dieselbe Antwort", async () => {
    await db.exec("update public.profiles set aktiv = false where drole in ('qm', 'lnb')");
    const alle = async () => { const o = []; for (const id of [...KONTEN.map((k) => k.id), "00000000-0000-4000-8000-0000000fffff", null]) { await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [id ? JSON.stringify({ sub: id, role: "authenticated" }) : ""]); o.push((await q("select public.planspiel_buero_aktiv_1223() a"))[0].a); await db.exec("rollback"); } return o; };
    await db.exec(INV); const vor = await alle(); await db.exec(MIG); expect(await alle()).toEqual(vor); expect(new Set(vor)).toEqual(new Set([true, false]));
  });
  it("④ zweimal, zurück, wieder : jedes Mal genau derselbe Stand, auch mit Windows-Zeilenenden", async () => {
    await db.exec(MIG); const neu = await stand(); await db.exec(MIG); expect(await stand()).toBe(neu); await db.exec(INV); const alt = await stand(); expect(alt).not.toBe(neu); await db.exec(INV); expect(await stand()).toBe(alt);
    for (const f of ["zwilling_schritt_aufgaben(text,integer)", "planspiel_buero_aktiv_1223()"]) await db.exec((await q("select pg_get_functiondef($1::regprocedure) d", [`public.${f}`]))[0].d.replace(/\r?\n/g, "\r\n"));
    await db.exec(MIG); expect(await stand()).toBe(neu); await db.exec(INV); expect(await stand()).toBe(alt);
  });
});
