// ============================================================
//  N5 (Z1, 13.12.2026) · migration 20261213500300_n5_waisen_vorfilter.
//  app_state_datei_waisen_berechnen : un pré-filtre (alternance littérale des clés) avant les strpos.
//    ① app_state_datei_muster : chaque clé reste LITTÉRALE (métacaractères, unicode, vide) ; NULL si vide / > 1000 ;
//    ② même retour, mêmes marques que le corps d'avant, sur un volume réaliste ET des clés pièges (métacaractères,
//      chevauchements « abc/bcd/abcd », clé contenue dans une autre, clé vide « file: », unicode), références dans
//      app_state (passage a.) et dans kv_zeilen (passage b.) ;
//    ③ plus rapide (mesure jointe au rapport) ;
//    ④ la pose : garde md5, rejouable, droits, aller-retour par l'inverse ; aucun DELETE/DROP/index/cron.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213500300_n5_waisen_vorfilter.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213500300_n5_waisen_vorfilter_inverse.sql"), "utf8");
const ALT_MD5 = "1b783f6b38264a3157c6f493244f169d";
const PIEGES = ["a.b", "x(y", "p+q*", "a|b", "back\\slash", "[k]", "^$", "abc", "bcd", "abcd", "ä€ü", "z{2}", "", "n5-kurz", "n5-kurz-lang"];
let W, db;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const altDef = INV.slice(INV.indexOf("create or replace function public.app_state_datei_waisen_berechnen()"), INV.indexOf("$function$;") + 10)
  .replace("public.app_state_datei_waisen_berechnen()", "public.app_state_datei_waisen_berechnen_alt()");
async function probe(fn) {
  await db.exec("begin");
  try {
    const r = await fn();
    const marken = await q("select key, waise, autor::text, autor_quelle from public.app_state_datei_waise order by key");
    return { r, marken };
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  W = await welt(); db = W.db;
  await W.db.exec(fs.readFileSync("supabase/rollback/20261223647000_waisen_nur_neues_1223_inverse.sql", "utf8"));   // ce banc juge le corps d'avant 20261223647000 (c2-waisen-1223) : son retour le remet
  await db.exec(altDef);
  await q("set session_replication_role = replica");
  const datei = (id) => q("insert into public.app_state (key, value, updated_at) values ($1, $2, now() - interval '2 hours')", ["file:" + id, JSON.stringify({ name: "f", data: "d".repeat(500) })]);
  for (let i = 0; i < 165; i++) await datei("n5f" + String(i).padStart(4, "0") + "abcdef");
  for (const id of PIEGES) await datei(id);
  for (let i = 0; i < 400; i++)
    await q("insert into public.app_state (key, value) values ($1, $2)", ["state:n5w" + i, JSON.stringify({ liste: Array.from({ length: 60 }, (_, j) => ({ id: "e" + j, text: "t".repeat(700),
      datei: (i * 60 + j) % 499 === 0 ? "n5f" + String(i % 165).padStart(4, "0") + "abcdef" : null })) })]);
  // pièges : « xabcdx » contient abc, bcd ET abcd ; « a.b » littéral (pas « aXb ») ; la clé vide se trouve partout
  await q("insert into public.app_state (key, value) values ('state:n5piege', $1)", [JSON.stringify({ t: "xabcdx aXb p+q* [k] ^$ ä€ü n5-kurz back\\slash" })]);
  await q(`insert into public.kv_zeilen (schluessel, teil, eintrag_id, daten, domaene)
    select 'state:n5z' || (g % 50), '', 'z' || g, jsonb_build_object('t', repeat('k', 300), 'ref', case when g % 4001 = 0 then 'n5f0007abcdef' when g = 77 then 'z{2}' else null end), 'n5'
      from generate_series(1, 12000) g`);
  await q("set session_replication_role = origin");
  await q("analyze");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("① l'alternance littérale", () => {
  it("chaque clé ne touche que son texte ; vide / trop longue → NULL", async () => {
    for (const id of PIEGES.filter((x) => x !== "")) {
      const r = await eins("select ('<' || $1 || '>') ~ public.app_state_datei_muster(array[$1]) ja, 'rien de tel ici' ~ public.app_state_datei_muster(array[$1]) nein", [id]);
      expect(r, id).toEqual({ ja: true, nein: false });
    }
    expect((await eins("select 'aXb' ~ public.app_state_datei_muster(array['a.b']) x")).x).toBe(false);
    expect((await eins("select 'zz' ~ public.app_state_datei_muster(array['z{2}']) x")).x).toBe(false);
    expect((await eins("select public.app_state_datei_muster(array['', 'abc']) m")).m).toBeNull();   // clé vide : pas de pré-filtre
    expect((await eins("select public.app_state_datei_muster('{}'::text[]) m")).m).toBeNull();
    expect((await eins("select public.app_state_datei_muster(array[null]::text[]) m")).m).toBeNull();
    expect((await eins("select public.app_state_datei_muster(array(select 'k' || g from generate_series(1, 1001) g)) m")).m).toBeNull();
    expect((await eins("select public.app_state_datei_muster(array(select 'k' || g from generate_series(1, 1000) g)) is not null m")).m).toBe(true);
  });
});

describe("② ③ mêmes marques, plus vite", () => {
  it("ancien et nouveau corps : même retour, mêmes marques ; deux passes ; temps", async () => {
    let a = performance.now();
    const alt = await probe(async () => (await eins("select public.app_state_datei_waisen_berechnen_alt() r")).r);
    const msAlt = performance.now() - a; a = performance.now();
    const neu = await probe(async () => (await eins("select public.app_state_datei_waisen_berechnen() r")).r);
    const msNeu = performance.now() - a;
    expect(neu.r).toEqual(alt.r);
    expect(neu.marken).toEqual(alt.marken);
    expect(alt.r.geprueft).toBe(165 + PIEGES.length);
    const gefunden = new Set(PIEGES.filter((id) => !alt.marken.some((m) => m.key === "file:" + id && m.waise)));
    expect([...gefunden].sort(), JSON.stringify([...gefunden])).toEqual(["", "[k]", "^$", "abc", "abcd", "bcd", "n5-kurz", "p+q*", "z{2}", "ä€ü"].sort());   // « a.b » : le texte porte « aXb » (littéral) ; « back\\slash » : le JSON double la barre
    expect(alt.marken.some((m) => m.key === "file:n5f0007abcdef" && m.waise)).toBe(false);
    expect(alt.r.markiert).toBeGreaterThan(50);
    // deuxième passe sur l'état laissé par la première : toujours égales
    const zwei = (f) => probe(async () => { await q(`select public.${f}()`); return (await eins(`select public.${f}() r`)).r; });
    const a2 = await zwei("app_state_datei_waisen_berechnen_alt"), n2 = await zwei("app_state_datei_waisen_berechnen");
    expect(n2).toEqual(a2);
    void msAlt; void msNeu;
  }, 600000);
  it("sans la clé vide (le cas réel) : mêmes marques, et plus vite", async () => {
    await q("delete from public.app_state where key = 'file:'");   // la donnée de banc, pas la migration
    let a = performance.now();
    const alt = await probe(async () => (await eins("select public.app_state_datei_waisen_berechnen_alt() r")).r);
    const msAlt = performance.now() - a; a = performance.now();
    const neu = await probe(async () => (await eins("select public.app_state_datei_waisen_berechnen() r")).r);
    const msNeu = performance.now() - a;
    expect(neu).toEqual(alt);
    expect(msNeu, `${msNeu.toFixed(0)} ms contre ${msAlt.toFixed(0)} ms`).toBeLessThan(msAlt);
    fs.appendFileSync(process.env.N5_MESURES || "/dev/null", `app_state_datei_waisen_berechnen ${msAlt.toFixed(0)} → ${msNeu.toFixed(0)} ms\n`);
  }, 600000);
});

describe("④ la pose", () => {
  const md5 = async () => (await eins("select md5(replace(prosrc, E'\\r', '')) m, proacl::text acl from pg_proc where oid = to_regprocedure('public.app_state_datei_waisen_berechnen()')"));
  it("garde md5, rejouable, inverse (corps d'avant), droits service_role seul", async () => {
    const neu = await md5();
    expect(neu.m).not.toBe(ALT_MD5);
    expect(neu.acl).toBe("{postgres=X/postgres,service_role=X/postgres}");
    await db.exec(MIG);
    expect((await md5()).m).toBe(neu.m);
    await db.exec(INV);
    expect(await md5()).toEqual({ m: ALT_MD5, acl: "{postgres=X/postgres,service_role=X/postgres}" });
    expect((await eins("select has_function_privilege('service_role', 'public.app_state_datei_muster(text[])', 'execute') x")).x).toBe(false);
    await db.exec(MIG);
    expect(await md5()).toEqual(neu);
    for (const r of ["anon", "authenticated"]) expect((await eins(`select has_function_privilege('${r}', 'public.app_state_datei_muster(text[])', 'execute') x`)).x).toBe(false);
  });
  it("aucun DELETE, DROP, TRUNCATE, index, cron ni timeout", () => {
    const sql = MIG.replace(/--[^\n]*/g, "");
    expect(sql).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b|create\s+index|cron\.|statement_timeout/i);
  });
});
