// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (g) — « Nicht stören » côté base
//  (migration 20261108208000_ma_nicht_stoeren.sql), PGlite, toutes les
//  migrations, les droits du dépôt joués tels quels. DONNÉES INVENTÉES.
//   ① le Mitarbeiter allume/éteint POUR LUI SEUL (aucun id passé), ne lit
//     que sa ligne, n'écrit rien en direct ; un compte sans fiche ne peut pas ;
//   ⓪ GARDE-FOU (A rxdk) : sans signe de vie de la version de push-dispatch
//     qui filtre, filter_aktiv = false et ALLUMER est refusé (éteindre passe) ;
//     le signe (push_nicht_stoeren_bereit) est service_role seul ;
//   ② push_nicht_stoeren_lage : service_role seul ; réglage, « en service
//     maintenant » par la ligne du plan (schicht_zeilen), Schicht stornée
//     exclue, jour de la Schicht visée par l'avis (ziel.weekTag + ziel.tag).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000c5001";
const MA2 = "00000000-0000-4000-8000-0000000c5002";
const EL = "00000000-0000-4000-8000-0000000c5003";
let db, M1, M2, N1, N2, N3, N4;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0])[0];
async function als(sub, fn, role = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role })]);
  await db.exec(`set role ${role}`);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (fn) => { try { await fn(); return null; } catch (e) { return String(e.message || e); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-NS1', 'Erster Probe') returning id");
  M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-NS2', 'Zweiter Probe') returning id");
  for (const [id, n] of [[MA1, "ns1"], [MA2, "ns2"], [EL, "nsel"]]) await db.query(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'ns1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-NS1', $4),
      ($2, 'ns2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-NS2', $5),
      ($3, 'nsel@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null)`, [MA1, MA2, EL, M1, M2]);
  const B = await wert("insert into public.baustellen (name) values ('BS Nicht stören') returning id");
  // MA1 : une Schicht qui couvre toute la journée d'aujourd'hui (Berlin) → en service.
  const S1 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis, typ)
      values ($1, (now() at time zone 'Europe/Berlin')::date, '00:00', '23:59', 'Tag') returning id`, [B]);
  await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 0, 'Erster Probe', $2)", [S1, M1]);
  // MA2 : sa Schicht d'aujourd'hui est STORNIERT, l'autre est dans cinq jours → hors service.
  const S2 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status)
      values ($1, (now() at time zone 'Europe/Berlin')::date, '00:00', '23:59', 'Tag', 'storniert') returning id`, [B]);
  const S3 = await wert(`insert into public.schichten (baustelle_id, datum, von, bis, typ)
      values ($1, (now() at time zone 'Europe/Berlin')::date + 5, '07:00', '15:00', 'Tag') returning id`, [B]);
  for (const s of [S2, S3]) await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 0, 'Zweiter Probe', $2)", [s, M2]);
  await db.query(`insert into public.plan_wochen (tag, monday) values ('NS-PROBE', (now() at time zone 'Europe/Berlin')::date)`);
  const notif = (emp, typ, ziel) => wert(`insert into public.notifications (empfaenger_id, typ, prioritaet, titel, ziel)
      values ($1, $2, 'info', 'Probe', $3::jsonb) returning id`, [emp, typ, ziel ? JSON.stringify(ziel) : null]);
  N1 = await notif(MA1, "chat_nachricht", null);
  N2 = await notif(MA2, "chat_nachricht", null);
  N3 = await notif(MA2, "schicht_uhrzeit_geaendert", { tab: "plan", weekTag: "NS-PROBE", block: 0, tag: 1 });
  N4 = await notif(MA2, "schicht_uhrzeit_geaendert", { tab: "plan", weekTag: "NS-PROBE", block: 0, tag: "x; drop" });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("garde-fou A rxdk · pas de réglage sans filtre qui tourne", () => {
  it("sans signe de vie : filter_aktiv faux, ALLUMER refusé, éteindre permis, rien d'allumé", async () => {
    expect(await als(MA1, () => wert("select public.nicht_stoeren_lesen()"))).toEqual({ an: false, moeglich: true, filter_aktiv: false });
    expect(await als(MA1, () => fehler(() => q("select public.nicht_stoeren_setzen(true)")))).toMatch(/Filter nicht aktiv/);
    expect(await als(MA1, () => wert("select public.nicht_stoeren_setzen(false)"))).toEqual({ an: false, moeglich: true, filter_aktiv: false });
    expect(await q("select count(*)::int n from public.ma_nicht_stoeren where an")).toEqual([{ n: 0 }]);
  });
  it("le signe : un compte connecté ne peut ni le poser ni lire la table ; service_role le pose", async () => {
    expect(await als(MA1, () => fehler(() => q("select public.push_nicht_stoeren_bereit()")))).toMatch(/permission denied/);
    expect(await als(MA1, () => q("select * from public.ma_nicht_stoeren_filter"))).toEqual([]);   // RLS sans policy : rien ne se lit
    await als(null, () => q("select public.push_nicht_stoeren_bereit()"), "service_role");
    expect(await als(MA1, () => wert("select public.nicht_stoeren_lesen()"))).toMatchObject({ filter_aktiv: true });
  });
  it("un signe de plus d'1 h ne compte plus", async () => {
    await q("update public.ma_nicht_stoeren_filter set gesehen_am = now() - interval '61 minutes'");
    expect(await als(MA1, () => wert("select public.nicht_stoeren_lesen()"))).toMatchObject({ filter_aktiv: false });
    await als(null, () => q("select public.push_nicht_stoeren_bereit()"), "service_role");
  });
});

describe("ma_nicht_stoeren · le Mitarbeiter pour lui seul", () => {
  it("lire avant tout réglage : éteint, possible pour un MA, impossible sans fiche", async () => {
    expect(await als(MA1, () => wert("select public.nicht_stoeren_lesen()"))).toEqual({ an: false, moeglich: true, filter_aktiv: true });
    expect(await als(EL, () => wert("select public.nicht_stoeren_lesen()"))).toEqual({ an: false, moeglich: false, filter_aktiv: true });
  });
  it("allumer écrit SA ligne ; l'autre ne la voit pas ; un compte sans fiche est refusé", async () => {
    expect(await als(MA2, () => wert("select public.nicht_stoeren_setzen(true)"))).toEqual({ an: true, moeglich: true, filter_aktiv: true });
    expect(await als(MA2, () => q("select profile_id, an from public.ma_nicht_stoeren"))).toEqual([{ profile_id: MA2, an: true }]);
    expect(await als(MA1, () => q("select profile_id from public.ma_nicht_stoeren"))).toEqual([{ profile_id: MA1 }]);   // la sienne (éteinte), jamais celle de MA2
    expect(await als(EL, () => fehler(() => q("select public.nicht_stoeren_setzen(true)")))).toMatch(/nur für Mitarbeiter/);
  });
  it("aucune écriture directe, aucun appel anonyme", async () => {
    expect(await als(MA1, () => fehler(() => q("insert into public.ma_nicht_stoeren (profile_id, an) values ($1, true)", [MA2])))).toBeTruthy();
    expect(await als(MA1, () => fehler(() => q("update public.ma_nicht_stoeren set an = false")))).toBeNull();
    expect((await q("select an from public.ma_nicht_stoeren where profile_id = $1", [MA2]))[0].an).toBe(true);
    expect(await als(null, () => fehler(() => q("select public.nicht_stoeren_setzen(true)")), "anon")).toMatch(/permission denied/);
  });
});

describe("push_nicht_stoeren_lage · pour push-dispatch seul", () => {
  it("un compte connecté ne peut pas l'appeler", async () => {
    expect(await als(MA1, () => fehler(() => q("select * from public.push_nicht_stoeren_lage($1)", [[N1]])))).toMatch(/permission denied/);
  });
  it("service_role : réglage, en service, jour de la Schicht visée", async () => {
    await als(MA1, () => q("select public.nicht_stoeren_setzen(true)"));
    const r = await als(null, () => q("select id, nicht_stoeren, im_dienst, schicht_datum::text d from public.push_nicht_stoeren_lage($1)", [[N1, N2, N3, N4]]), "service_role");
    const by = Object.fromEntries(r.map((x) => [x.id, x]));
    const heute = await wert("select (now() at time zone 'Europe/Berlin')::date::text");
    const morgen = await wert("select ((now() at time zone 'Europe/Berlin')::date + 1)::text");
    expect(by[N1]).toMatchObject({ nicht_stoeren: true, im_dienst: true });          // sa Schicht couvre maintenant
    expect(by[N2]).toMatchObject({ nicht_stoeren: true, im_dienst: false, d: null }); // stornée aujourd'hui, l'autre dans 5 jours
    expect(by[N3].d).toBe(morgen);                                                     // monday + 1
    expect(by[N4].d).toBeNull();                                                       // tag illisible : aucune date devinée
    expect(heute).not.toBe(morgen);
  });
  it("réglage éteint : ni service ni date calculés", async () => {
    await als(MA1, () => q("select public.nicht_stoeren_setzen(false)"));
    const r = await als(null, () => q("select nicht_stoeren, im_dienst, schicht_datum from public.push_nicht_stoeren_lage($1)", [[N1]]), "service_role");
    expect(r).toEqual([{ nicht_stoeren: false, im_dienst: null, schicht_datum: null }]);
  });
});
