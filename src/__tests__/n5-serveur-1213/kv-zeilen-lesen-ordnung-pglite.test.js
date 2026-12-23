// ============================================================
//  N5 (Z1, 13.12.2026) · migration 20261213500400_n5_kv_zeilen_lesen_ordnung.
//  kv_zeilen_lesen : le tri d'une liste à la racine n'est plus quadratique.
//    ① même texte, octet pour octet, que le corps d'avant : listes à la racine (state:dokumente, state:antraege),
//      chemin général (state:durchfuehrung, chat), ordre inversé, ids absents de l'ordre, id DOUBLÉ dans l'ordre
//      (repli sur la requête d'avant), élément null ou nombre dans l'ordre, liste vide, clé refusée / absente ;
//    ② 3 000 entrées : bien plus rapide (mesure jointe au rapport) ;
//    ③ la pose : garde md5, rejouable, droits inchangés, aller-retour par l'inverse ; ni DELETE ni index.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, BUERO, MA, median } from "../lot-f-lesen-1111/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261213500400_n5_kv_zeilen_lesen_ordnung.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213500400_n5_kv_zeilen_lesen_ordnung_inverse.sql"), "utf8");
const ALT_MD5 = "b56abf81ce8e5582db577d149595d3d0";
const N = 3000;
let W;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const altDef = INV.slice(INV.indexOf("create or replace function public.kv_zeilen_lesen(p_keys text[])"), INV.lastIndexOf("$function$") + 10)
  .replace("public.kv_zeilen_lesen(p_keys text[])", "public.kv_zeilen_lesen_alt(p_keys text[])");
const lesen = (fn, sub, keys) => W.als(sub, async () => (await q(`select x::text t from public.${fn}($1::text[]) x`, [keys])).map((r) => r.t));
const beide = async (sub, keys) => ({ alt: await lesen("kv_zeilen_lesen_alt", sub, keys), neu: await lesen("kv_zeilen_lesen", sub, keys) });
const KEYS = ["state:dokumente", "state:antraege", "state:durchfuehrung", "chat:konv:n5-1", "state:fehlt-n5"];
const ordnung = (key, fn) => q("update public.kv_zeilen_form set form = jsonb_set(form, '{o,\"\"}', $2::jsonb) where schluessel = $1", [key, JSON.stringify(fn)]);
const ordnungJetzt = async (key) => (await eins("select form -> 'o' -> '' o from public.kv_zeilen_form where schluessel = $1", [key])).o;

beforeAll(async () => {
  W = await welt();
  await W.db.exec(altDef);
  await q("grant execute on function public.kv_zeilen_lesen_alt(text[]) to authenticated");
  const karte = {}; for (const d of ["dokumente", "antraege", "durchfuehrung", "chat"]) { karte["schreib_zeile." + d] = "ein"; karte["lies_zeile." + d] = "ein"; }
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]);
  // ordre d'écriture ≠ ordre alphabétique
  await W.setzen("state:dokumente", Array.from({ length: N }, (_, i) => ({ id: "d" + ((i * 7919) % N), titel: "Dok " + i, text: "x".repeat(600) })));
  await W.setzen("state:antraege", Array.from({ length: 40 }, (_, i) => ({ id: "u" + (40 - i), name: "Person " + i, typ: "urlaub", status: "beantragt" })));
  await W.setzen("state:durchfuehrung", Object.fromEntries(Array.from({ length: 300 }, (_, i) => ["k" + i, { st: "offen", n: i }])));
  await W.setzen("chat:konv:n5-1", { id: "n5-1", titel: "Probe", messages: Array.from({ length: 50 }, (_, i) => ({ id: "m" + (50 - i), text: "Hallo " + i })) });
}, 900000);
afterAll(async () => { await W?.db.close(); });

describe("① le même texte", () => {
  it("toutes les clés, Büro (lit) et Mitarbeiter (refusé) : identique ; les listes passent bien par le chemin direct", async () => {
    const r = await beide(BUERO, KEYS);
    expect(r.neu).toEqual(r.alt);
    const roh = await W.als(BUERO, async () => q("select key, da, quelle, grund from public.kv_zeilen_lesen($1::text[])", [KEYS]));
    expect(roh.filter((x) => x.da && x.quelle === "zeilen").map((x) => x.key)).toEqual(["state:dokumente", "state:antraege", "state:durchfuehrung", "chat:konv:n5-1"]);
    const m = await beide(MA, KEYS);
    expect(m.neu).toEqual(m.alt);
  }, 300000);
  it("ordre inversé, ids absents de l'ordre, id doublé, null et nombre dans l'ordre, ordre vide", async () => {
    const o = await ordnungJetzt("state:dokumente");
    expect(o.length).toBe(N);
    const varianten = [
      [...o].reverse(),
      o.filter((_, i) => i % 3 !== 0),
      [o[5], ...o],                    // id doublé : repli sur la requête d'avant
      [null, 17, ...o.slice(0, 100)],
      [],
    ];
    for (const v of varianten) {
      await ordnung("state:dokumente", v);
      const r = await beide(BUERO, ["state:dokumente"]);
      expect(r.neu, JSON.stringify(v.slice(0, 3))).toEqual(r.alt);
    }
    await ordnung("state:dokumente", o);
  }, 300000);
});

describe("② 3 000 entrées", () => {
  it("bien plus rapide", async () => {
    const alt = await median(() => lesen("kv_zeilen_lesen_alt", BUERO, ["state:dokumente"]), 3);
    const neu = await median(() => lesen("kv_zeilen_lesen", BUERO, ["state:dokumente"]), 3);
    expect(neu, `${neu.toFixed(0)} ms contre ${alt.toFixed(0)} ms`).toBeLessThan(alt / 3);
    fs.appendFileSync(process.env.N5_MESURES || "/dev/null", `kv_zeilen_lesen (liste de ${N}) ${alt.toFixed(0)} → ${neu.toFixed(0)} ms\n`);
  }, 300000);
});

describe("③ la pose", () => {
  const info = async () => eins("select md5(replace(prosrc, E'\\r', '')) m, proacl::text acl, prosecdef, provolatile from pg_proc where oid = to_regprocedure('public.kv_zeilen_lesen(text[])')");
  it("garde md5, rejouable, inverse, droits inchangés", async () => {
    // 23.12 (SRV2-SCHNELL) : 20261223622000 a repris cette fonction après N5 ; son inverse rend le corps de N5, que ce banc juge
    await W.db.exec(fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261223622000_kv_zeilen_lesen_ein_gang_1223_inverse.sql"), "utf8"));
    const neu = await info();
    expect(neu.m).not.toBe(ALT_MD5);
    await W.db.exec(MIG);
    expect(await info()).toEqual(neu);
    await W.db.exec(INV);
    expect(await info()).toEqual({ ...neu, m: ALT_MD5 });
    await W.db.exec(MIG);
    expect(await info()).toEqual(neu);
    expect([neu.prosecdef, neu.provolatile]).toEqual([true, "s"]);
  });
  it("ni DELETE, ni DROP, ni index, ni timeout", () => {
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\bdrop\s|\btruncate\b|create\s+index|statement_timeout/i);
  });
});
