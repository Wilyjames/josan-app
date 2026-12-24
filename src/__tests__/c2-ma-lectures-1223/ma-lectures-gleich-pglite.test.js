// C2-VITESSE-SERVEUR (23.12.2026) — 640000 et 641000 : LES LECTURES D'UN MITARBEITER VONT PLUS VITE, PAS UN CARACTÈRE NE CHANGE.
//  Monde piégé : maId avec espaces, maId absente, nom en 2e colonne, tabulation, umlaut, Kasten sans tableau, semaine illisible,
//  semaine sans lundi ou au lundi sans fuseau, copie envoyée (index 17), Sakra. Trois comptes, douze couples (maId, nom).
//  Index à jour, périmé, absent, interrupteur éteint : même réponse. L'inverse rend les fonctions à l'identique. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, U, STAMMDATEN } from "../w4/_ma-schreiben.js";

const M = ["20261223640000_ma_schichten_index_1223", "20261223641000_ma_plan_sicht_vorfilter_1223"];
const FN = ["app_state_ma_nahe_sicht", "app_state_ma_plan_sicht", "app_state_ma_schichten_sicht", "app_state_ma_zellen_setzen"];
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const z2 = (n) => String(n).padStart(2, "0");
const montag = (w) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7 * w); return d; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6); return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const FAELLE = [["bert-b", "bert brandt"], ["anna-a", "anna arndt"], [null, "anna arndt"], ["anna-a", null], [null, null], ["x\"y", "bert brandt"], ["bert-b", "jörg müller"], [null, "jörg müller"], ["p-3", "person 03"], ["p-3", "o\\neil \"x\""], ["niemand", "niemand da"], [" bert-b ", "émile éclair"]];
const KEYS = ["state:ist", "state:conf2", "state:durchfuehrung", "state:anwesen", "state:psaq", "state:ln", "state:antraege", "app:stammdaten", "state:wa"];
let db; const tags = [];
const q = async (s, p) => (await db.query(s, p)).rows;
const viele = async (wer, k) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]); await db.exec("set role authenticated");
  try { return JSON.stringify((await q("select public.app_state_eigen_viele_lesen($1::text[]) j", [k]))[0].j); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); }
};
const messen = async () => {
  const r = {};
  for (const w of ["anna", "bert", "dispo"]) { r[`viele ${w}`] = await viele(w, KEYS); r[`plan ${w}`] = await viele(w, tags.map((t) => `plan:week:${t}`)); }
  r.nahe = JSON.stringify((await q("select array(select unnest(public.app_state_ma_nahe_sicht('')) order by 1) a"))[0].a);
  for (const [id, n] of FAELLE) {
    // un tag en double garde sa multiplicité ; un tag sans ligne ne rend rien
    r[`schichten ${id}|${n}`] = JSON.stringify(await q("select md5(string_agg(x::text, '~' order by x::text collate \"C\")) m, count(*)::int n, count(*) filter (where x.eigen)::int e, count(x.montag)::int mo from public.app_state_ma_schichten_sicht('', $1::text[], $2, $3) x", [[...tags, tags[8], "gibt-es-nicht"], id, n]));
    r[`plan_sicht ${id}|${n}`] = JSON.stringify((await q("select md5(string_agg(coalesce(public.app_state_ma_plan_sicht(public.app_state_ma_json(value), $1, $2)::text, 'null'), '~' order by key collate \"C\")) m from public.app_state where key like 'plan:week:%'", [id, n]))[0]);
  }
  return r;
};
const schalter = (an) => q("update public.app_config set value = value || jsonb_build_object('ma_wochen_index', $1::text) where key = 'read_from'", [an ? "an" : "aus"]);
const defs = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' order by 1"));
const rechte = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, p.proacl::text a, p.prosecdef s, p.provolatile v, p.proconfig c from pg_proc p where p.pronamespace = 'public'::regnamespace order by 1"));
const spalten = async () => (await q("select string_agg(column_name, ',' order by ordinal_position) c from information_schema.columns where table_name = 'app_state_ma_zellen_stand'"))[0].c;
const vor = async () => { for (const m of M) await db.exec(`begin; ${lies(`supabase/migrations/${m}.sql`)} commit;`); };
const nach = async () => { for (const m of [...M].reverse()) await db.exec(`begin; ${lies(`supabase/rollback/${m}_inverse.sql`)} commit;`); };

beforeAll(async () => {
  db = await baseAufbauen(); await nach();
  await setzen(db, "app:stammdaten", STAMMDATEN);
  await q("insert into public.app_config (key, value) values ('read_from', '{\"ma_wochen_index\":\"an\"}') on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  const Z = (fn, name, id) => [fn, name, "", "", id]; const karte = {}, ln = {}, conf2 = {}, durch = {};
  for (let w = -10; w < 6; w += 1) {
    const mon = montag(w), tag = tagVon(mon); tags.push(tag);
    const leute = (b, pi, d) => [Z(pi === 0 ? "SAKRA" : "100", "Bert Brandt", "bert-b"), Z("100", "Anna  Arndt", ""), Z("SAKRA", "anna\tarndt", ""), Z("100", "BERT BRANDT", " bert-b "),
      ["100", "Alias", "Bert Brandt", "", "", "bert-b", "SAKRA"], Z("100", `Person ${z2((b + pi) % 8)}`, `p-${(b + pi) % 8}`), Z("100", "JÖRG Müller", ""), Z("SAKRA", "O\\Neil \"x\"", ""), Z("100", "Émile Éclair", ""), Z("100", "", "")][(b * 3 + pi + d + w + 40) % 10];
    const tagEintrag = (d) => { const a = Array(18).fill(""); a[13] = `s${d}`; a[17] = { "bert brandt": { s: `s${d}` }, "anna arndt": { s: d === 3 ? "alt" : `s${d}` } }; return a; };
    const blocks = Array.from({ length: 7 }, (_, b) => (b === 6 ? { a: "B6", p: "kein-array" } : { a: `B${b}`, rn: `R${b}`, t: Array(7).fill(`T${b}`), m: [`m${b}`], d: Array.from({ length: 7 }, (__, d) => (b === 5 ? tagEintrag(d) : null)),
      p: b === 5 ? [[Z("100", "Fremd Fremd", "p-99")]] : Array.from({ length: 4 }, (__, pi) => Array.from({ length: 7 }, (___, d) => (d < 5 ? leute(b, pi, d) : ["", "", "", "", ""]))) }));
    const iso = mon.toISOString().slice(0, 10);
    const lundi = w === -3 ? {} : { monday: w === -4 ? `${iso}T23:30:00` : w === -5 ? iso : w === -6 ? `${iso}T22:30:00.000Z` : `${iso}T00:00:00.000Z` };
    await setzen(db, `plan:week:${tag}`, w === -2 ? { tag, blocks: "pas un tableau" } : { tag, ...lundi, blocks });
    for (let b = 0; b < 6; b += 1) for (let d = 0; d < 6; d += 1) { ln[`${tag}|${b}|${d}`] = { nr: `L${b}${d}` }; for (let pi = 0; pi < 4; pi += 1) karte[`${tag}_${b}_${d}_${pi}`] = { st: "ok", grund: "g", von: "07:00", geheim: "x" }; }
    for (const n of ["bert brandt", "anna arndt", "person 03", "jörg müller"]) { conf2[`${tag}_${n}`] = { ts: 1, schichten: { "b0:t1:p0": { st: "ok" }, "b2:t3:p1": { st: "ok" } } }; durch[`${tag}_${n}`] = { ts: 1, schichten: { "b1:t2:p2": { st: "durchgefuehrt" } } }; }
  }
  await q("update public.app_state set value = '{kaputt' where key = $1", [`plan:week:${tags[3]}`]);
  for (const k of ["state:ist", "state:anwesen", "state:psaq"]) await setzen(db, k, karte);
  await setzen(db, "state:ln", ln); await setzen(db, "state:conf2", conf2); await setzen(db, "state:durchfuehrung", durch); await setzen(db, "plan:index", tags);
  const iso = (t) => montag(t).toISOString().slice(0, 10);
  await setzen(db, "state:antraege", ["Bert Brandt", "Anna Arndt", "Jörg Müller", "Person 03", "Person 05"].flatMap((name, i) => [0, 1].map((w) => ({ id: `${i}${w}`, name, maId: i === 0 ? "bert-b" : i > 2 ? `p-${name.slice(-1)}` : "", von: iso(w), bis: iso(w + 1), typ: "urlaub", status: "offen", grund: "privat" }))));
  await q("select public.app_state_ma_zellen_nachfuellen()");
}, 600000);
afterAll(async () => { await db?.close(); });

describe("640000 et 641000 : les lectures d'un Mitarbeiter", () => {
  it("même réponse avant et après, index à jour, périmé, absent, éteint ; retour exact", async () => {
    const d0 = await defs(), r0 = await rechte(), s0 = await spalten(), a0 = await messen();
    expect(await messen()).toEqual(a0);
    const voll = JSON.parse(a0["schichten bert-b|bert brandt"])[0]; expect(voll.e).toBeGreaterThan(20); expect(voll.n).toBeGreaterThan(voll.e); expect(voll.mo).toBeGreaterThan(0);   // le banc regarde de vraies cases
    expect(a0["viele bert"].length).toBeGreaterThan(20000); expect(a0["viele bert"]).not.toBe(a0["viele anna"]);
    await vor();
    expect(await rechte()).toBe(r0);
    const anders = (a, b) => { const x = JSON.parse(a), y = new Map(JSON.parse(b).map((l) => [l.n, l.d])); return x.filter((l) => y.get(l.n) !== l.d).map((l) => l.n.split("(")[0]).sort(); };
    expect(anders(d0, await defs())).toEqual(FN);
    expect(await messen()).toEqual(a0);                                                        // ① index à jour (lundis remplis par la migration)
    await q("select public.app_state_ma_zellen_nachfuellen()"); expect(await messen()).toEqual(a0);   // ② lundis écrits par la fonction neuve
    await q("update public.app_state_ma_zellen_stand set version = version - 1 where key = any ($1::text[])", [tags.slice(6, 12).map((t) => `plan:week:${t}`)]);
    await q("delete from public.app_state_ma_zellen_stand where key = $1", [`plan:week:${tags[9]}`]);
    await q("delete from public.app_state_ma_zellen where key = any ($1::text[])", [tags.slice(6, 12).map((t) => `plan:week:${t}`)]);
    expect(await messen()).toEqual(a0);                                                        // ③ index périmé, moitié-moitié
    await schalter(false); expect(await messen()).toEqual(a0); await schalter(true);           // ④ éteint
    // ⑤ une écriture du plan passe par le déclencheur : ancien et nouveau voient la même semaine neuve
    const w = JSON.parse((await q("select value from public.app_state where key = $1", [`plan:week:${tags[11]}`]))[0].value);
    w.blocks.reverse(); w.monday = "2026-11-02T00:00:00.000Z"; await setzen(db, `plan:week:${tags[11]}`, w); await q("delete from public.app_state where key = $1", [`plan:week:${tags[12]}`]);
    const n1 = await messen(); expect(n1).not.toEqual(a0);
    await nach(); expect(await defs()).toBe(d0); expect(await rechte()).toBe(r0); expect(await spalten()).toBe(s0);
    expect(await messen()).toEqual(n1);
  }, 600000);

  it("avec l'index à jour, plus aucune semaine n'est redécoupée", async () => {
    await vor(); await q("select public.app_state_ma_zellen_nachfuellen()");
    await db.exec("begin; set local track_functions = 'all'");
    await q("select count(*) from public.app_state_ma_schichten_sicht('', $1::text[], 'bert-b', 'bert brandt')", [tags]);
    const f = await q("select funcname n, calls::int c from pg_stat_xact_user_functions where funcname in ('app_state_ma_woche_zellen', 'app_state_ma_json', 'app_state_ma_schichten_sicht') order by 1");
    await db.exec("rollback"); expect(f).toEqual([{ n: "app_state_ma_schichten_sicht", c: 1 }]);
  }, 120000);
});
