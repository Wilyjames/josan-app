// ============================================================
//  T38 · R10 (DB-Verpflichtungserklärung, M3 « revisionssicher aufbewahren ») — M2.fautes-serveur, 12.11.2026.
//  « un journal d'audit en table append-only (aucune mise à jour, aucune suppression), chaîne de hachage d'une
//  entrée à la suivante » (docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:87). Constat d'aujourd'hui :
//  src/lib/audit/db-anforderungen.js:179 (M3 « nicht_vorhanden »).
//
//  Aujourd'hui (33b) : public.event_log n'a aucune chaîne. Une ligne retouchée ou retirée par une session de
//  service ne laisse aucune trace. Correction : migration T38 R10 (table public.audit_kette + trigger AFTER INSERT
//  sur event_log + public.audit_kette_pruefen()), derrière read_from["db:pflichten"] = "ein". AUS = aujourd'hui.
//  Monde : TOUTES les migrations de l'arbre. Sans la migration, ①②③④⑥ sont ROUGES ; avec, tout est vert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";

const ADMIN = "00000000-0000-4000-8000-0000000f3a01";
const MA = "00000000-0000-4000-8000-0000000f3a02";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };
const schalter = async (an) => {
  if (an) await q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('db:pflichten', 'ein')) on conflict (key) do update set value = public.app_config.value || excluded.value");
  else await q("update public.app_config set value = value - 'db:pflichten' where key = 'read_from'");
};
const existiert = async (rel) => (await q("select to_regclass($1) is not null r", [rel]))[0].r;
const fnExistiert = async (sig) => (await q("select to_regprocedure($1) is not null r", [sig]))[0].r;
/** Un événement du journal, comme l'écrivent les triggers d'audit. Rend son id. */
const ereignis = async (typ, payload) => (await q(
  "insert into public.event_log (typ, tabelle, payload) values ($1, 't38_r10', $2::jsonb) returning id", [typ, JSON.stringify(payload)]))[0].id;
const kette = () => q("select * from public.audit_kette order by seq");
const pruefen = async () => (await q("select * from public.audit_kette_pruefen()"))[0];
async function als(sub, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = await r32Base();
  await q("insert into auth.users (id, email) values ($1, 'admin.t38r10@test'), ($2, 'ma.t38r10@test') on conflict do nothing", [ADMIN, MA]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin.t38r10@test', 'disposition', 'master') on conflict (id) do nothing", [ADMIN]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma.t38r10@test', 'mitarbeiter', 'm-r10', 'Muster R10') on conflict (id) do nothing", [MA]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T38 · R10 · journal chaîné, en ajout seul", () => {
  it("① la chaîne existe : table public.audit_kette et contrôle public.audit_kette_pruefen()", async () => {
    expect(await existiert("public.audit_kette"), "table audit_kette").toBe(true);
    expect(await fnExistiert("public.audit_kette_pruefen()"), "fonction audit_kette_pruefen").toBe(true);
  });

  it("② EIN : chaque événement prend un maillon, relié au précédent ; le contrôle est vert", async () => {
    await schalter(true);
    const ids = [await ereignis("t38.a", { n: 1 }), await ereignis("t38.b", { n: 2, tz: "2026-11-12T08:00:00+01:00" }), await ereignis("t38.c", { n: 3 })];
    const k = (await kette()).filter((z) => ids.map(String).includes(String(z.event_id)));
    expect(k.length).toBe(3);
    for (let i = 1; i < k.length; i += 1) expect(k[i].vorher_hash).toBe(k[i - 1].hash);
    expect(new Set(k.map((z) => z.hash)).size).toBe(3);
    // un contrôle lu sous un AUTRE fuseau horaire donne le même verdict (empreinte indépendante de la session)
    await q("set timezone = 'America/New_York'");
    const p = await pruefen();
    await q("set timezone = 'Europe/Berlin'");
    expect(p).toMatchObject({ bruch_seq: null });
    expect(Number(p.geprueft)).toBeGreaterThanOrEqual(3);
  });

  it("③ un événement RETOUCHÉ après coup (session de service) est trouvé : le contrôle nomme son maillon", async () => {
    await schalter(true);
    const id = await ereignis("t38.d", { betrag: 100 });
    await ereignis("t38.e", { n: 5 });
    await q("update public.event_log set payload = $2::jsonb where id = $1", [id, JSON.stringify({ betrag: 1000 })]);
    const p = await pruefen();
    expect(p.bruch_seq, JSON.stringify(p)).not.toBeNull();
    expect(String(p.bruch_event_id)).toBe(String(id));
    expect(p.grund).toMatch(/inhalt/);
    await q("update public.event_log set payload = $2::jsonb where id = $1", [id, JSON.stringify({ betrag: 100 })]);
    expect((await pruefen()).bruch_seq).toBeNull();
  });

  it("④ un événement RETIRÉ est trouvé", async () => {
    await schalter(true);
    const id = await ereignis("t38.f", { n: 6 });
    const zeile = (await q("select * from public.event_log where id = $1", [id]))[0];
    await q("delete from public.event_log where id = $1", [id]);
    const p = await pruefen();
    expect(String(p.bruch_event_id)).toBe(String(id));
    expect(p.grund).toMatch(/fehlt/);
    await q("insert into public.event_log (id, am, typ, tabelle, payload) overriding system value values ($1, $2, $3, $4, $5)", [zeile.id, zeile.am, zeile.typ, zeile.tabelle, zeile.payload]);
  });

  it("⑤ la chaîne ne se modifie ni ne se vide — pas même par le propriétaire de la base", async () => {
    await schalter(true);
    await ereignis("t38.g", { n: 7 });
    expect(await fehler(q("update public.audit_kette set hash = 'x' where seq = (select max(seq) from public.audit_kette)"))).not.toBeNull();
    expect(await fehler(q("delete from public.audit_kette where seq = (select max(seq) from public.audit_kette)"))).not.toBeNull();
    expect(await fehler(q("truncate public.audit_kette"))).not.toBeNull();
    expect(await fehler(als(ADMIN, "administrator", () => q("insert into public.audit_kette (event_id, event_am, inhalt_hash, vorher_hash, hash) values (1, now(), 'a', 'b', 'c')")))).not.toBeNull();
  });

  it("⑥ lecture : le Mitarbeiter ne lit ni la chaîne ni son contrôle ; l'administrateur oui", async () => {
    expect(await als(MA, "mitarbeiter", () => q("select count(*)::int n from public.audit_kette")), "MA : aucune ligne").toEqual([{ n: 0 }]);
    expect(await fehler(als(MA, "mitarbeiter", () => pruefen())), "MA : contrôle refusé").not.toBeNull();
    const n = await als(ADMIN, "administrator", () => q("select count(*)::int n from public.audit_kette"));
    expect(n[0].n).toBeGreaterThan(0);
    expect((await als(ADMIN, "administrator", () => pruefen())).bruch_seq).toBeNull();
  });

  it("⑦ AUS = aujourd'hui : un événement ne prend aucun maillon, le journal s'écrit comme avant", async () => {
    await schalter(false);
    const vor = (await q("select count(*)::int n from public.event_log"))[0].n;
    const kVor = (await existiert("public.audit_kette")) ? (await q("select count(*)::int n from public.audit_kette"))[0].n : 0;
    await ereignis("t38.h", { n: 8 });
    expect((await q("select count(*)::int n from public.event_log"))[0].n).toBe(vor + 1);
    const kNach = (await existiert("public.audit_kette")) ? (await q("select count(*)::int n from public.audit_kette"))[0].n : 0;
    expect(kNach).toBe(kVor);
  });
});
