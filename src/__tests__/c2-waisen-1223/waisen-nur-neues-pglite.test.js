// C2-VITESSE-SERVEUR (23.12.2026) — 20261223647000 : la recherche des fichiers orphelins se souvient du passage d'avant. LES MARQUES SONT LES MÊMES.
//  Après chaque suite d'écritures tirée au sort, le corps d'hier (sous un autre nom) et celui du jour partent du même état : même retour, mêmes marques.
//  Références posées, déplacées, retirées, dans app_state, les sauvegardes et les tables ; lignes réécrites, table refaite sur le disque, colonne neuve ;
//  clés pièges (métacaractères, une clé dans l'autre, clé vide). Puis : ce que le deuxième passage relit, la garde md5, l'inverse exact. DONNÉES INVENTÉES.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const N = "20261223647000_waisen_nur_neues_1223";
const POSE = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const PIEGES = ["a.b", "x(y", "p+q*", "a|b", "back\\slash", "[k]", "abc", "bcd", "abcd", "ä€ü", "z{2}", "c2w-kurz", "c2w-kurz-lang"];
let W, db, saat = 20261223;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const zufall = (n) => { saat = (saat * 1103515245 + 12345) % 2147483648; return Math.floor((saat / 2147483648) * n); };
const aus = (l) => l[zufall(l.length)];
const DEF = "select pg_get_functiondef('public.app_state_datei_waisen_berechnen()'::regprocedure) d";
const RECHT = `select p.oid::regprocedure::text s, p.proacl::text a, p.prosecdef d, p.proconfig::text c, has_function_privilege('authenticated', p.oid, 'execute') x
  from pg_proc p where p.proname = 'app_state_datei_waisen_berechnen'`;
const marken = () => q("select key, waise, autor::text, autor_quelle, (seit = now()) jetzt, (geprueft_am = now()) geprueft from public.app_state_datei_waise order by key");
const lauf = async (fn) => ({ r: (await eins(`select public.${fn}() r`)).r, m: await marken() });
const ids = [...PIEGES, ...Array.from({ length: 50 }, (_, i) => "c2wf" + String(i).padStart(3, "0") + "xyz")];
const datei = (id, alt = "2 hours") => q("insert into public.app_state (key, value, updated_at) values ($1, $2, now() - $3::interval) on conflict (key) do nothing", ["file:" + id, JSON.stringify({ data: "d" }), alt]);
const text = (l) => JSON.stringify({ t: "x".repeat(zufall(3000)), l });
const wert = (k, l) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, text(l)]);
const zeile = (i, l) => q(`insert into public.kv_zeilen (schluessel, teil, eintrag_id, daten, domaene) values ('state:c2w', '', $1, $2::jsonb, 'c2w')
  on conflict (schluessel, teil, eintrag_id) do update set daten = excluded.daten`, ["z" + i, text(l)]);
/** Même état de départ pour les deux : l'ancien corps est joué puis annulé, le neuf reste. */
async function vergleich(was) {
  await db.exec("begin");
  const alt = await lauf("waisen_alt_c2");
  await db.exec("rollback");
  await db.exec("begin");
  const neu = await lauf("app_state_datei_waisen_berechnen");
  await db.exec("commit");
  expect(neu.r, was).toEqual(alt.r);
  expect(neu.m, was).toEqual(alt.m);
  return neu.r;
}

let alt0, recht0;
beforeAll(async () => {
  W = await welt(); db = W.db;
  await db.exec(INV);
  alt0 = (await eins(DEF)).d; recht0 = await q(RECHT);
  await db.exec(alt0.replace("public.app_state_datei_waisen_berechnen()", "public.waisen_alt_c2()"));
  await db.exec("set session_replication_role = replica");
  await db.exec("create table public.c2w_belege (nr int primary key, beleg_datei text, was text)");
  for (const id of ids.slice(0, 45)) await datei(id);
  for (let i = 0; i < 25; i++) await wert("state:c2w" + i, [aus(ids), aus(ids)]);
  for (let i = 0; i < 60; i++) await zeile(i, i % 6 ? [] : [aus(ids)]);
  for (let i = 0; i < 40; i++) await q("insert into public.c2w_belege values ($1, $2, 'x')", [i, i % 5 ? null : "file:" + aus(ids)]);
  await wert("backup:c2w", [ids[3], ids[20]]);
  await db.exec(POSE);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("mêmes marques, passage après passage", () => {
  it("quarante passages après des écritures tirées au sort", async () => {
    let frei = 0, gebunden = 0;
    const e = await vergleich("premier passage"); expect(e.geprueft).toBeGreaterThan(40);
    const geste = [
      () => wert("state:c2w" + zufall(28), [aus(ids), aus(ids)]), () => wert("state:c2w" + zufall(28), []),
      () => q("delete from public.app_state where key = $1", ["state:c2w" + zufall(28)]),
      () => zeile(zufall(70), [aus(ids)]), () => zeile(zufall(70), []), () => q("delete from public.kv_zeilen where schluessel = 'state:c2w' and eintrag_id = $1", ["z" + zufall(70)]),
      () => q("update public.c2w_belege set beleg_datei = $2 where nr = $1", [zufall(40), aus([null, "file:" + aus(ids), "https://x/" + aus(ids) + ".pdf", "demo:file:" + aus(ids)])]),
      () => q("update public.c2w_belege set was = was || 'y' where nr = $1", [zufall(40)]),
      () => wert("backup:c2w" + zufall(3), [aus(ids)]), () => q("delete from public.app_state where key = $1", ["backup:c2w" + zufall(3)]),
      () => datei(aus(ids)), () => datei(aus(ids), "5 minutes"), () => q("delete from public.app_state where key = $1", ["file:" + aus(ids)]),
      () => q("update public.app_state set updated_at = now() - interval '3 hours' where key = $1", ["file:" + aus(ids)]),
    ];
    for (let p = 0; p < 40; p++) {
      if (p === 10) await db.exec("vacuum full public.c2w_belege");          // le fichier de la table change, les ctid aussi, les xmin non
      if (p === 15) { await db.exec("delete from public.c2w_belege where nr < 10"); await db.exec("vacuum public.c2w_belege"); for (let i = 0; i < 10; i++) await q("insert into public.c2w_belege values ($1, $2, 'neu')", [i, "file:x" + aus(ids)]); }
      if (p === 20) await db.exec(`alter table public.c2w_belege add column scan_ort text default '${ids[14]} ${ids[30]}'`);   // aucune ligne réécrite, pourtant une référence de plus
      if (p === 25) await db.exec("alter table public.c2w_belege drop column scan_ort");
      if (p === 30) await datei("");                                          // la clé vide se trouve dans tout texte
      if (p === 33) await q("delete from public.app_state where key = 'file:'");
      if (p === 36) { await db.exec("begin"); await wert("state:c2w-zurueck", ids); await db.exec("rollback"); }
      await db.exec("begin");
      for (let i = zufall(6); i > 0; i--) { await db.exec("savepoint s"); await aus(geste)(); if (zufall(5) === 0) await db.exec("rollback to savepoint s"); }
      await db.exec("commit");
      const r = await vergleich("passage " + p);
      frei += r.markiert; gebunden += r.geprueft - r.markiert;
    }
    expect(frei).toBeGreaterThan(100); expect(gebunden).toBeGreaterThan(100);
  }, 900000);

  it("brouillon vidé, ou venu d'une autre base : même réponse ; plus aucun fichier : brouillon vide", async () => {
    await db.exec("truncate public.waisen_suche_1223"); await vergleich("vidé");
    await db.exec("update public.waisen_suche_1223 set bis = 4000000000000, art = 'nirgends'"); await vergleich("borne impossible");
    await db.exec("begin"); await q("delete from public.app_state where key like 'file:%' or key like 'demo:file:%'");
    const r = await lauf("app_state_datei_waisen_berechnen"); expect(r.r.geprueft).toBe(0); expect(await q("select 1 from public.waisen_suche_1223")).toEqual([]);
    await db.exec("rollback");
  }, 300000);
});

describe("les deux pièges du disque", () => {
  const marke = async (id) => (await eins("select waise from public.app_state_datei_waise where key = $1", ["file:" + id]))?.waise ?? false;
  it("table refaite : une autre ligne, aussi vieille, prend la place de celle qui citait", async () => {
    await db.exec("create table public.c2w_scan (nr int primary key, scan_name text)");
    await datei("c2w-platz"); await q("insert into public.c2w_scan select g, case when g = 2 then 'file:c2w-platz.pdf' else 'nichts' end from generate_series(1, 4) g");
    await vergleich("citée"); expect(await marke("c2w-platz")).toBe(false);
    await db.exec("delete from public.c2w_scan where nr = 2"); await db.exec("vacuum full public.c2w_scan");
    expect((await eins("select nr from public.c2w_scan where ctid = '(0,2)'")).nr).toBe(3);
    await vergleich("place reprise"); expect(await marke("c2w-platz")).toBe(true);
  }, 300000);
  it("colonne neuve avec une valeur d'office : aucune ligne réécrite, et pourtant citée", async () => {
    await vergleich("orpheline"); expect(await marke("c2w-platz")).toBe(true);
    await db.exec("alter table public.c2w_scan add column foto text default 'c2w-platz'");
    await vergleich("citée d'office"); expect(await marke("c2w-platz")).toBe(false);
  }, 300000);
});

describe("ce que le passage suivant coûte", () => {
  it("trois cents valeurs de 200 Ko : la deuxième lecture ne les relit pas", async () => {
    await q("insert into public.app_state (key, value) select 'backup:c2wgross' || g, (select string_agg(md5(g::text || i::text), '') from generate_series(1, 6250) i) from generate_series(1, 300) g");
    const zeit = async (fn) => { const a = performance.now(); await lauf(fn); return performance.now() - a; };
    const alt = await zeit("waisen_alt_c2"), voll = await zeit("app_state_datei_waisen_berechnen"), danach = await zeit("app_state_datei_waisen_berechnen");
    console.log("[waisen]", JSON.stringify({ alt: Math.round(alt), voll: Math.round(voll), danach: Math.round(danach) }));
    await vergleich("grosse Werte");
    expect(danach).toBeLessThan(alt / 2);
  }, 300000);
});

describe("la pose", () => {
  it("rien d'ouvert, rejouable, garde md5, inverse exact", async () => {
    expect(await q(RECHT)).toEqual(recht0);
    expect(await q(`select p.proname from pg_proc p where p.proname like 'waisen%1223' and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute')
      or not coalesce(p.proconfig::text, '') like '%search_path=%')`)).toEqual([]);
    expect(await q("select klasse from public.tabellen_klassen where tabelle = 'waisen_suche_1223'")).toEqual([{ klasse: "system" }]);
    expect(await eins("select has_table_privilege('authenticated', 'public.waisen_suche_1223', 'select') a, has_table_privilege('anon', 'public.waisen_suche_1223', 'select') b, relrowsecurity r from pg_class where relname = 'waisen_suche_1223'"))
      .toEqual({ a: false, b: false, r: true });
    const neu = (await eins(DEF)).d; await db.exec(POSE); expect((await eins(DEF)).d).toBe(neu);
    await db.exec(INV); await db.exec(INV);
    expect((await eins(DEF)).d).toBe(alt0); expect(await q(RECHT)).toEqual(recht0);
    expect(await q("select proname from pg_proc where proname like 'waisen%1223'")).toEqual([]);
    const fremd = alt0.replace("v_geprueft := coalesce", "v_geprueft :=  coalesce"); await db.exec(fremd);
    await db.exec(POSE); expect((await eins(DEF)).d).toBe(fremd); expect((await eins("select to_regclass('public.waisen_suche_1223') t")).t).toBeNull();
    await db.exec(alt0); await db.exec(POSE); expect((await eins(DEF)).d).toBe(neu);
  }, 300000);
});
