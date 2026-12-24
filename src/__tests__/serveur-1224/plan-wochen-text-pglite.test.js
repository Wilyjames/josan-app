// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224006200 : plan_wochen_lesen, le même texte au caractère (PGlite, monde de banc).
//   ① le plan du banc, chaque semaine et toutes ensemble, chaque droit ; ② 300 blocs volontairement tordus, tirés au sort : Kasten absent,
//      liste, clés avec guillemets, accents ou déjà nommées d, m, p ; cases, postes et lignes absents, hors de la semaine ou en trop ;
//   ③ signature et droits inchangés, rejouable, inverse au caractère, corps inattendu laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const NAME = "20261224006200_plan_wochen_ein_text_1224";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const lesen = async (tags) => (await q("select public.plan_wochen_lesen($1::text[])::text t", [tags]))[0].t;
const alsKonto = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const alle = async () => {
  const tags = (await q("select tag from public.plan_wochen order by tag")).map((r) => r.tag), o = {};
  for (const k of KONTEN) o[k.drole] = await alsKonto(k, () => lesen([...tags, tags[0], null, "gibts nicht"]));
  await alsKonto(KONTEN.find((k) => k.drole === "chefin"), async () => { for (const t of tags) o[t] = await lesen([t]); o.leer = await lesen([]); o.null = await lesen(null); });
  return o;
};
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a, proowner o from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
let s = 11; const zufall = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; const eins = (a) => a[Math.floor(zufall() * a.length)];
const WERTE = [null, "null", '""', '"Ünï „x\\"y\\\\ \\n\\u0007"', "7", "1.50", "1e3", "true", "[]", "{}", '{"b":1,"a":[null,{"zz":"q"}],"aaa":2}', '["Müller","",null]'];
const KASTEN = [null, "{}", "[]", '[1,"x"]', '"text"', "5", "null", '{"d":"alt","m":1,"p":[],"t":["x","","","","","",""]}', '{"é":1,"zz":2,"a\\"b":3,"ab":{"y":1,"x":2},"Z":0,"_":null,"kurz":"","länger":[1, 2]}'];

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec("update public.app_config set value = value || '{\"perf:plan_wochen_lesen_1222\":\"an\"}' where key = 'read_from'");
  await db.exec("set session_replication_role = replica");
  const wochen = (await q("select id from public.plan_wochen order by id limit 12")).map((r) => r.id), bau = (await q("select baustelle_id b from public.schichten limit 1"))[0].b;
  for (let i = 0; i < 300; i++) {
    const w = eins(wochen), [b] = await q("insert into public.plan_bloecke (woche_id, block_index, source_key, kasten, material, zeilen_anzahl, inhalt_hash) values ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7) returning id", [w, 1000 + i, "tordu" + i, eins(KASTEN), eins(WERTE), eins([0, 1, 2, 5]), eins([null, "h" + i])]);
    for (const t of [0, 1, 2, 3, 4, 5, 6, null]) if (zufall() < 0.6) {
      const [x] = await q("insert into public.schichten (baustelle_id, datum, source_key, woche_id, block_id, block_index, wochentag, roh) values ($1, '2026-12-01', $2, $3, $4, $5, $6, $7::jsonb) returning id", [bau, `t${i}-${t}`, w, b.id, 1000 + i, t, eins(WERTE)]);
      for (const z of [0, 1, 2, 4, 9]) if (zufall() < 0.5) await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, source_key, roh) values ($1, $2, $3, $4::jsonb)", [x.id, z, `z${i}-${t}-${z}`, eins(WERTE)]);
    }
  }
  for (const [i, k] of [null, "[]", '{"blocks":[1],"x":"é"}', '{"blocks":[]}', "{}"].entries()) await q("update public.plan_wochen set kopf = $2::jsonb where id = $1", [wochen[i], k]);
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("plan_wochen_lesen, le texte écrit une fois", () => {
  it("même réponse au caractère ; formes, rejeu, inverse, corps inattendu", async () => {
    const vorF = await stand(), vor = await alle();
    await db.exec(MIG); const nachF = await stand();
    expect(JSON.parse(nachF).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(vorF)[i])).map((x) => x.f)).toEqual(["plan_wochen_lesen_1222(text[])"]);
    const nach = await alle(); for (const k of Object.keys(vor)) expect(nach[k] === vor[k], k).toBe(true);
    expect(vor.chefin.length).toBeGreaterThan(100000); expect((await q("select public.perf_plan_wochen_lesen_1222_an() a"))[0].a).toBe(true); expect(vor.chefin).toContain('"a\\"b"'); expect(new Set(Object.values(vor)).size).toBeGreaterThan(20);
    await db.exec(MIG); expect(await stand()).toBe(nachF); await db.exec(INV); expect(await stand()).toBe(vorF);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.plan_wochen_lesen_1222(text[])'::regprocedure), 'höchstens 60', 'höchstens  60'); end $$");
    const x = await stand(); await db.exec(MIG); expect(await stand()).toBe(x);
  }, 300000);
});
