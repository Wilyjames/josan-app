// ============================================================
//  M1.ba-02 · 12.11.2026 — S-CHANTIER ln-04, LE VERT D'APRÈS de
//  supabase/migrations/20261112418550_s_chantier_ln_idempotenz_je_ln.sql.
//  Monde COMPLET (toutes les migrations, droits de PRODUCTION), données INVENTÉES.
//  ① les 6 RPC sur un LN existant sont greffées (plus aucune clé 'rpc:<fn>:' || p_request_id) ;
//    la clé n'est pas appelable par un client ;
//  ② le même p_request_id sur un AUTRE LN est traité ; sur le MÊME LN, il reste « bereits_verarbeitet » ;
//  ③ ancienne clé encore consultée : un appel d'AVANT 418550 (clé sans LN) reste reconnu pour SON LN,
//    et ne fait plus taire un autre LN ;
//  ④ ce qui ne change pas : la garde (seuls master et lnb jugent), ln_einreichen du Mitarbeiter ;
//  ⑤ rejouable : la migration rejouée ne change aucun corps.
//  ROUGE sans le fichier de migration, VERT avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261112418550_s_chantier_ln_idempotenz_je_ln.sql";
const SECHS = ["ln_einreichen", "ln_neu_zuordnen", "ln_pruefen", "ln_zeitraum_zuordnen", "ln_zuordnung_bestaetigen", "ln_zuordnung_manuell"];
let db;
const o = {};
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
const koerper = async () => Object.fromEntries((await q(`select p.proname, pg_get_functiondef(p.oid) d from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1`, [SECHS])).map((r) => [r.proname, r.d]));
async function alsMitRolle(sub, userRole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated", user_role: userRole })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const pruefen = (wer, ln, rid) => als(db, wer, async () => (await q("select public.ln_pruefen($1,false,null,'unleserlich',$2) r", [ln, rid]))[0].r);
const status = (ln) => w("select status::text from public.leistungsnachweise where id = $1", [ln]);
const neuesLn = (schicht, baustelle, ma, st) =>
  w("insert into public.leistungsnachweise (schicht_id, baustelle_id, sakra_mitarbeiter_id, status) values ($1,$2,$3,$4) returning id", [schicht, baustelle, ma, st]);

beforeAll(async () => {
  db = await basisAufbauen();
  o.MA1 = await w("insert into public.mitarbeiter (source_key, name) values ('anna-a','Anna Arndt') returning id");
  o.MA2 = await w("insert into public.mitarbeiter (source_key, name) values ('bert-b','Bert Brandt') returning id");
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [o.MA1, KONTEN.ma.sub]);
  o.B1 = await w("insert into public.baustellen (name) values ('BS A') returning id");
  const sch = (d, k) => w("insert into public.schichten (baustelle_id, datum, source_key) values ($1,$2,$3) returning id", [o.B1, d, k]);
  o.L1 = await neuesLn(await sch("2026-10-19", "plan:KW43:b0:t0"), o.B1, o.MA2, "eingereicht");
  o.L2 = await neuesLn(await sch("2026-10-20", "plan:KW43:b0:t1"), o.B1, o.MA2, "eingereicht");
  o.L3 = await neuesLn(await sch("2026-10-21", "plan:KW43:b0:t2"), o.B1, o.MA2, "eingereicht");
  o.L4 = await neuesLn(await sch("2026-10-22", "plan:KW43:b0:t3"), o.B1, o.MA2, "eingereicht");
  o.L5 = await neuesLn(await sch("2026-10-23", "plan:KW43:b0:t4"), o.B1, o.MA1, "angefordert");   // Anna
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ln-04 · ① la greffe", () => {
  it("les 6 RPC sur un LN existant appellent ln_idempotenz_schluessel ; plus aucune clé 'rpc:<fn>:' || p_request_id", async () => {
    const k = await koerper();
    expect(Object.keys(k)).toEqual([...SECHS].sort());
    for (const fn of SECHS) {
      expect(k[fn], fn).toContain(`public.ln_idempotenz_schluessel('${fn}', p_ln_id, p_request_id)`);
      expect(k[fn], fn).not.toContain(`'rpc:${fn}:' || p_request_id`);
    }
  });
  it("la clé n'est pas appelable par un client (anon, authenticated)", async () => {
    for (const r of ["anon", "authenticated"])
      expect(await w("select has_function_privilege($1, 'public.ln_idempotenz_schluessel(text, uuid, text)', 'execute')", [r]), r).toBe(false);
  });
});

describe("ln-04 · ② même p_request_id, autre LN", () => {
  it("rid sur L1 traité ; le MÊME rid sur L2 est traité aussi (le défaut d'hier : « bereits_verarbeitet » sans rien faire)", async () => {
    const a = await pruefen("lnb", o.L1, "rid-j-1");
    const b = await pruefen("lnb", o.L2, "rid-j-1");
    expect([a.bereits_verarbeitet, b.bereits_verarbeitet]).toEqual([false, false]);
    expect([await status(o.L1), await status(o.L2)]).toEqual(["abgelehnt", "abgelehnt"]);
  });
  it("le MÊME rid rejoué sur le MÊME LN reste « bereits_verarbeitet » (1 seul refus compté)", async () => {
    const c = await pruefen("lnb", o.L1, "rid-j-1");
    expect(c.bereits_verarbeitet).toBe(true);
    expect(await w("select count(*)::int from public.ln_ablehnungen where ln_id = $1", [o.L1])).toBe(1);
    expect(await w("select count(*)::int from public.event_log where idempotenz_key = $1", [`rpc:ln_pruefen:${o.L1}:rid-j-1`])).toBe(1);
  });
});

describe("ln-04 · ③ ancienne clé encore consultée", () => {
  it("un appel d'AVANT 418550 (clé 'rpc:ln_pruefen:alt-1', ref L3) : rejoué sur L3 → « bereits_verarbeitet », rien n'est fait", async () => {
    await q("select public.log_event('rpc.ln_pruefen', 'leistungsnachweise', $1, '{}'::jsonb, 'rpc:ln_pruefen:alt-1')", [o.L3]);
    const r = await pruefen("lnb", o.L3, "alt-1");
    expect(r.bereits_verarbeitet).toBe(true);
    expect(await status(o.L3)).toBe("eingereicht");
  });
  it("… et ne fait plus taire un AUTRE LN (L4) : traité", async () => {
    const r = await pruefen("lnb", o.L4, "alt-1");
    expect(r.bereits_verarbeitet).toBe(false);
    expect(await status(o.L4)).toBe("abgelehnt");
  });
});

describe("ln-04 · ④ ce qui ne change pas", () => {
  it("la garde : la Teamleiterin, la Geschäftsführung et le Mitarbeiter restent refusés (42501) par ln_pruefen", async () => {
    for (const r of ["teamleiter", "chefin", "ma"])
      expect(await als(db, r, () => code(db.query("select public.ln_pruefen($1,false,null,'x','rid-g')", [o.L2]))), r).toBe("42501");
  });
  it("ln_einreichen : le Mitarbeiter dépose SON LN ; rejoué (même id) → « bereits_verarbeitet »", async () => {
    const [a, b] = await alsMitRolle(KONTEN.ma.sub, "mitarbeiter", async () => [
      (await q("select public.ln_einreichen($1,null,'rid-e-j') r", [o.L5]))[0].r,
      (await q("select public.ln_einreichen($1,null,'rid-e-j') r", [o.L5]))[0].r,
    ]);
    expect([a.bereits_verarbeitet, b.bereits_verarbeitet]).toEqual([false, true]);
  });
});

describe("ln-04 · ⑤ rejouable", () => {
  it("la migration rejouée deux fois ne change aucun corps", async () => {
    const vor = await koerper();
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect(await koerper()).toEqual(vor);
  });
});
