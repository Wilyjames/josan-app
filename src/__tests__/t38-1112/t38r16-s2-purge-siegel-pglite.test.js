// ============================================================================
//  T38/R16 · R2 (relecture M2.chef-serveur-2 …g7x0 ; porteur M1.ba-19, M1 05:58Z). DONNÉES INVENTÉES.
//  La rétention S2 (20261103180320, s2_aufbewahrung_purgen) retire d'event_log tout ce qui a plus de 6 mois
//  (partitions détachées puis supprimées, lignes de la partition par défaut). La chaîne audit_kette gardait les
//  maillons de ces événements : audit_kette_pruefen rendait « fehlt » (depuis R10), ou « reprise » quand le
//  sceau d'une restauration couvrait des événements purgés. Un faux « bruch », tous les mois, après EIN.
//  ① purge seule : la chaîne reste cohérente ; un maillon « purge » nomme la limite et scelle le reste ;
//  ② un événement RESTANT retouché après la purge est trouvé (grund « purge ») ; un événement d'après aussi (« inhalt ») ;
//  ③ restauration PUIS purge : cohérente (la purge scelle par-dessus la reprise) ;
//  ④ rien à purger : aucun maillon écrit ; ⑤ droits : la fonction de sceau est fermée à anon et authenticated.
//  ROUGE SANS LE CORRECTIF : T38R16_R2_OHNE=1 joue toutes les migrations sauf la nôtre (① : « fehlt »).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FIX = /_t38r16_s2_purge_siegel\.sql$/;
const OHNE = process.env.T38R16_R2_OHNE === "1";
const ADMIN = "00000000-0000-4000-8000-0000000b1911";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const ereignis = async (typ, am) => (await q(
  "insert into public.event_log (typ, tabelle, payload, am) values ($1, 't38r16-r2', '{}'::jsonb, coalesce($2::timestamptz, now())) returning id", [typ, am || null]))[0].id;
const purgen = async (stichtag) => (await q("select public.s2_aufbewahrung_purgen(true, coalesce($1::timestamptz, now())) r", [stichtag || null]))[0].r;
const pruefen = async () => (await q("select * from public.audit_kette_pruefen()"))[0];
const letzte = async () => (await q("select art, event_id, event_am from public.audit_kette order by seq desc limit 1"))[0];
const foto = async () => {
  const s = await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ('manuell', 'banc', 'r2', '{}'::jsonb) returning id");
  await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s[0].id]));
  return s[0].id;
};
const fehlerCode = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && FIX.test(f))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t38r16r2.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t38r16r2.test', 'dispo', 'master')", [ADMIN]);
  await q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('db:pflichten', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await ereignis("r2.alt-1", new Date(Date.now() - 300 * 864e5).toISOString());
  await ereignis("r2.alt-2", new Date(Date.now() - 250 * 864e5).toISOString());
  await ereignis("r2.neu-1");
  await ereignis("r2.neu-2");
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T38/R16 · R2 · la rétention S2 ne casse plus la chaîne", () => {
  it("① purge : les vieux événements partent, la chaîne reste cohérente, un maillon « purge » nomme la limite", async () => {
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
    const r = await purgen();
    expect(r.angewendet).toBe(true);
    expect((await q("select typ from public.event_log where tabelle = 't38r16-r2' order by id")).map((x) => x.typ)).toEqual(["r2.neu-1", "r2.neu-2"]);
    const p = await pruefen();
    expect(p, JSON.stringify(p)).toMatchObject({ bruch_seq: null });
    const siegel = (await q("select art, event_am from public.audit_kette where art = 'purge' order by seq desc limit 1"))[0];
    expect(siegel?.art).toBe("purge");
    expect(new Date(siegel.event_am).getTime()).toBe(new Date(r.grenze).getTime());
  });

  it("② retouche après la purge : un événement restant (grund purge), un événement d'après (grund inhalt)", async () => {
    const n1 = (await q("select id, payload from public.event_log where typ = 'r2.neu-1'"))[0];
    await q("update public.event_log set payload = '{\"x\": 1}'::jsonb where id = $1", [n1.id]);
    expect((await pruefen()).grund).toBe("purge");
    await q("update public.event_log set payload = $2::jsonb where id = $1", [n1.id, JSON.stringify(n1.payload)]);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
    const id = await ereignis("r2.neu-3");
    expect((await letzte()).art).toBe("ereignis");
    await q("update public.event_log set payload = '{\"x\": 2}'::jsonb where id = $1", [id]);
    const p = await pruefen();
    expect(p.grund).toBe("inhalt");
    expect(String(p.bruch_event_id)).toBe(String(id));
    await q("update public.event_log set payload = '{}'::jsonb where id = $1", [id]);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
  });

  it("③ restauration PUIS purge : la purge scelle par-dessus la reprise, la chaîne reste cohérente", async () => {
    await ereignis("r2.alt-3", new Date(Date.now() - 200 * 864e5).toISOString());
    const f = await foto();
    await alsAdmin(() => q("select public.wiederherstellung_tabellen($1) r", [f]));
    expect((await letzte()).art).toBe("reprise");
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
    const reprise = Number((await q("select max(seq) s from public.audit_kette where art = 'reprise'"))[0].s);
    await purgen();
    // le sceau « purge » vient après la reprise (puis, éventuellement, le maillon du journal S2 lui-même)
    expect(Number((await q("select max(seq) s from public.audit_kette where art = 'purge'"))[0].s)).toBeGreaterThan(reprise);
    expect((await q("select typ from public.event_log where typ = 'r2.alt-3'"))).toEqual([]);
    const p = await pruefen();
    expect(p, JSON.stringify(p)).toMatchObject({ bruch_seq: null });
  });

  it("④ rien à purger : aucun maillon neuf", async () => {
    const vorher = Number((await q("select count(*) n from public.audit_kette"))[0].n);
    const r = await purgen();
    expect(r.event_log_partitionen).toEqual([]);
    expect(Number(r.event_log_default_zeilen)).toBe(0);
    const nachher = Number((await q("select count(*) n from public.audit_kette where art = 'purge'"))[0].n);
    expect(Number((await q("select count(*) n from public.audit_kette"))[0].n) - vorher).toBeLessThanOrEqual(1);   // au plus le journal S2 (notifications), jamais un sceau
    expect(nachher).toBe(2);
    expect(await pruefen()).toMatchObject({ bruch_seq: null });
  });

  it("⑤ droits : audit_kette_siegel_inhalt, audit_kette_purge_kopf et s2_aufbewahrung_purgen fermés à anon et authenticated (42501)", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      for (const sql of ["select public.audit_kette_siegel_inhalt('x', 0, 0)", "select public.audit_kette_purge_kopf(now())", "select public.s2_aufbewahrung_purgen(false, now())"]) {
        await db.exec("begin");
        await db.exec(`set local role ${rolle}`);
        const c = await fehlerCode(db.query(sql));
        await db.exec("rollback");
        expect(c, `${rolle} : ${sql}`).toBe("42501");
      }
    }
  });
});
