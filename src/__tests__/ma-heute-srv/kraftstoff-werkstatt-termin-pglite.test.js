// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv · 20261108250700 — TANK : le motif
//  d'immobilisation « Inspektion », le véhicule et le moment (werkstattTermin).
//  Monde complet, chemin du client (MA : app_state_eigen_lesen puis
//  app_state_eigen_schreiben ; Disposition : l'écriture de la clé). DONNÉES INVENTÉES.
//   ① le MA dépose sa Werkstatt-Fahrt avec { art inspektion, fahrzeugId f2,
//     zeitpunkt nach_schichtende } : elle passe, et il la RELIT entière (Tank) —
//     avec le nom et le kennzeichen du véhicule (state:fuhrpark, déjà lisible)
//   ② une forme fausse est refusée en 22023 : art inconnu, zeitpunkt inconnu,
//     véhicule inconnu, autre véhicule que celui de la demande, clé en trop, pas
//     un objet, motiv autre que werkstatt
//   ③ la Disposition est jugée pareil (forme fausse : refusée ; juste : passe) ;
//     retirer le champ (null) reste permis ; une demande SANS le champ ne change pas
//   ④ hors session client (semis) : rien n'est jugé
//   ⑤ personne n'exécute la fonction de garde
//   ⑥ (réserve D) un véhicule retiré ne bloque pas une écriture sans rapport
//   ⑦ (réserve P) demo: ne connaît que les véhicules de demo:state:fuhrpark
//  Contre-preuve : WT_MUTANT=1 ôte le trigger → ② et ③ tombent ; D (juger chaque
//  werkstattTermin, même inchangé) → ⑥ ; P (le véhicule cherché en prod) → ⑦.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000e7001";
const DISPO = "00000000-0000-4000-8000-0000000e7d01";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const FUELREQ = { anfragen: [
  { id: "ka-alt", maId: "m-1", name: "Anna Muster", status: "angenommen", motiv: "werkstatt", besonderheit: true, besonderheitGrund: "Werkstatt", betragFreigegeben: 40 },
  { id: "ka-bert", maId: "m-2", name: "Bert Beispiel", status: "eingereicht" }],
  transaktionen: [], belege: [], chats: [], bewegungen: [], lohnabzuege: [], rueckzahlungen: [], konten: {}, verbrauchRegeln: {} };
const FUHRPARK = { fahrzeuge: [
  { id: "f1", kennzeichen: "B-JO 1", name: "Crafter FZ-01", typ: "auto", mitarbeiterId: "m-2" },
  { id: "f2", kennzeichen: "B-JO 7", name: "Caddy FZ-07", typ: "auto", mitarbeiterId: "m-1" }],
  zuordnungen: [], protokolle: [], einstellungen: {} };
const GUT = { art: "inspektion", fahrzeugId: "f2", zeitpunkt: "nach_schichtende" };
const neu = (extra = {}) => ({ id: "ka-neu", maId: "m-1", name: "Anna Muster", status: "eingereicht", motiv: "werkstatt",
  besonderheit: true, besonderheitGrund: "Werkstatt", fahrzeugId: "f2", werkstattTermin: GUT, ...extra });

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zuruecksetzen = () => q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(FUELREQ)]);
let letzterCode = null;
/** Le MA dépose : sa part, plus la demande neuve. → null si passé, sinon le message. */
async function maDepose(anfrage) {
  await zuruecksetzen(); letzterCode = null;
  try {
    await als(MA1, async () => {
      const [{ r }] = await q("select public.app_state_eigen_lesen('state:fuelreq') r");
      const w = JSON.parse(r.value);
      await q("select public.app_state_eigen_schreiben('state:fuelreq', $1, $2)", [JSON.stringify({ ...w, anfragen: [...w.anfragen, anfrage] }), r.version]);
    });
    return null;
  } catch (e) { letzterCode = e.code; return String(e.message); }
}
/** La Disposition écrit la clé entière. */
async function dispoSchreibt(f) {
  letzterCode = null;
  try {
    const [{ value }] = await q("select value from public.app_state where key = 'state:fuelreq'");
    await als(DISPO, () => q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify(f(JSON.parse(value)))]));
    return null;
  } catch (e) { letzterCode = e.code; return String(e.message); }
}
const anfrage = async (id) => JSON.parse((await q("select value from public.app_state where key = 'state:fuelreq'"))[0].value).anfragen.find((a) => a.id === id);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (source_key, name) values ('m-1', 'Anna Muster'), ('m-2', 'Bert Beispiel')");
  await q("insert into auth.users (id, email) values ($1, 'anna@wt.test'), ($2, 'dispo@wt.test')", [MA1, DISPO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@wt.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@wt.test', 'disposition', 'master')", [DISPO]);
  await q("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FUHRPARK)]);
  await zuruecksetzen();
  if (process.env.WT_MUTANT === "1")   // ROUGE prouvé : sans la garde, la forme fausse entre
    await q("drop trigger if exists trg_15t_kraftstoff_werkstatt_termin on public.app_state");
  // réserves C.rel-trig (D, P) : contre-preuves par mutant de la fonction de garde
  const mutant = async (alt, neuText) => {
    const src = (await q("select pg_get_functiondef('public.kraftstoff_werkstatt_termin_form()'::regprocedure) d"))[0].d;
    const m = src.split(alt).join(neuText); if (m === src) throw new Error("Mutant : motif introuvable " + alt); await db.exec(m);
  };
  if (process.env.WT_MUTANT === "D") await mutant("and (a.e -> 'werkstattTermin') is distinct from (b.e -> 'werkstattTermin')", "");
  if (process.env.WT_MUTANT === "P") await mutant("s.key = v_pf || 'state:fuhrpark'", "s.key = 'state:fuhrpark'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("250700 · werkstattTermin — Inspektion, véhicule, moment", () => {
  it("① le MA dépose sa Werkstatt-Fahrt et la relit entière, avec le véhicule", async () => {
    expect(await maDepose(neu())).toBeNull();
    expect((await anfrage("ka-neu")).werkstattTermin).toEqual(GUT);
    const sicht = await als(MA1, async () => {
      const [{ r }] = await q("select public.app_state_eigen_lesen('state:fuelreq') r");
      const [{ f }] = await q("select public.app_state_eigen_lesen('state:fuhrpark') f");
      return { fuel: JSON.parse(r.value), fp: f && f.value != null ? JSON.parse(f.value) : null };
    });
    expect(sicht.fuel.anfragen.find((a) => a.id === "ka-neu").werkstattTermin).toEqual(GUT);
    // ce que B3 compose : « Inspektion » · le véhicule (state:fuhrpark, lisible) · « nach Schichtende »
    const fp = sicht.fp || JSON.parse((await als(MA1, () => q("select value from public.app_state where key = 'state:fuhrpark'")))[0].value);
    expect(fp.fahrzeuge.find((x) => x.id === "f2")).toMatchObject({ name: "Caddy FZ-07", kennzeichen: "B-JO 7" });
  });

  it("② une forme fausse est refusée (22023)", async () => {
    const faelle = {
      "art inconnu": neu({ werkstattTermin: { ...GUT, art: "reparatur" } }),
      "zeitpunkt inconnu": neu({ werkstattTermin: { ...GUT, zeitpunkt: "irgendwann" } }),
      "véhicule inconnu": neu({ fahrzeugId: null, werkstattTermin: { ...GUT, fahrzeugId: "f9" } }),
      "autre véhicule que la demande": neu({ werkstattTermin: { ...GUT, fahrzeugId: "f1" } }),
      "clé en trop": neu({ werkstattTermin: { ...GUT, notiz: "x" } }),
      "pas un objet": neu({ werkstattTermin: "Inspektion FZ-07" }),
      "motiv autre": neu({ motiv: "materialabholung" }),
      "sans véhicule": neu({ fahrzeugId: null, werkstattTermin: { art: "inspektion", zeitpunkt: "nach_schichtende" } }),
    };
    for (const [titel, a] of Object.entries(faelle)) {
      expect(await maDepose(a), titel).toMatch(/werkstattTermin/);
      expect(letzterCode, titel).toBe("22023");
      expect(await anfrage("ka-neu"), titel).toBeUndefined();
    }
    // sans fahrzeugId sur la demande, un véhicule connu suffit
    expect(await maDepose(neu({ fahrzeugId: null, werkstattTermin: { ...GUT, fahrzeugId: "f1" } }))).toBeNull();
  });

  it("③ la Disposition est jugée pareil ; retirer le champ reste permis", async () => {
    await zuruecksetzen();
    const setz = (t) => (w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-alt" ? { ...a, werkstattTermin: t } : a)) });
    expect(await dispoSchreibt(setz({ ...GUT, zeitpunkt: "morgen" }))).toMatch(/zeitpunkt/);
    expect(letzterCode).toBe("22023");
    expect(await dispoSchreibt(setz({ ...GUT, zeitpunkt: "vor_schichtbeginn" }))).toBeNull();
    expect((await anfrage("ka-alt")).werkstattTermin.zeitpunkt).toBe("vor_schichtbeginn");
    expect(await dispoSchreibt(setz(null))).toBeNull();
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-bert" ? { ...a, status: "angenommen" } : a)) })), "une demande sans le champ").toBeNull();
  });

  it("④ hors session client (semis) : rien n'est jugé", async () => {
    await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify({ ...FUELREQ, anfragen: [...FUELREQ.anfragen, neu({ werkstattTermin: { art: "alt" } })] })]);
    expect((await anfrage("ka-neu")).werkstattTermin).toEqual({ art: "alt" });
    await zuruecksetzen();
  });

  it("⑤ personne n'exécute la fonction de garde", async () => {
    for (const rolle of ["anon", "authenticated", "service_role"])
      expect((await q("select has_function_privilege($1, 'public.kraftstoff_werkstatt_termin_form()', 'execute') d", [rolle]))[0].d, rolle).toBe(false);
  });

  it("⑥ (réserve D) un véhicule retiré de state:fuhrpark ne bloque pas une écriture Dispo sans rapport", async () => {
    await zuruecksetzen();
    // ka-alt porte un werkstattTermin sur f2, posé quand f2 existait
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-alt" ? { ...a, fahrzeugId: "f2", werkstattTermin: GUT } : a)) }))).toBeNull();
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [JSON.stringify({ ...FUHRPARK, fahrzeuge: FUHRPARK.fahrzeuge.filter((f) => f.id !== "f2") })]);
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-bert" ? { ...a, status: "angenommen" } : a)) })), "écriture sans rapport").toBeNull();
    expect((await anfrage("ka-alt")).werkstattTermin, "le champ reste tel quel").toEqual(GUT);
    await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [JSON.stringify(FUHRPARK)]);
    await zuruecksetzen();
  });

  it("⑦ (réserve P) demo:state:fuelreq ne connaît que les véhicules de demo:state:fuhrpark (22023)", async () => {
    await q("insert into public.app_state (key, value, version) values ('demo:state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ ...FUHRPARK, fahrzeuge: [{ id: "fd1", kennzeichen: "D-EMO 1", name: "Demo FZ", typ: "auto" }] })]);
    await q("insert into public.app_state (key, value, version) values ('demo:state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FUELREQ)]);
    const demo = (t) => async () => {
      const [{ value }] = await q("select value from public.app_state where key = 'demo:state:fuelreq'");
      const w = JSON.parse(value);
      await als(DISPO, () => q("update public.app_state set value = $1 where key = 'demo:state:fuelreq'", [JSON.stringify({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-alt" ? { ...a, fahrzeugId: null, werkstattTermin: t } : a)) })]));
    };
    let code = null, msg = null;
    try { await demo({ ...GUT, fahrzeugId: "f2" })(); } catch (e) { code = e.code; msg = String(e.message); }
    expect([code, msg && /unbekanntes Fahrzeug/.test(msg)], "f2 n'existe qu'en prod").toEqual(["22023", true]);
    await demo({ ...GUT, fahrzeugId: "fd1" })();   // le véhicule démo passe
    const [{ value }] = await q("select value from public.app_state where key = 'demo:state:fuelreq'");
    expect(JSON.parse(value).anfragen.find((a) => a.id === "ka-alt").werkstattTermin.fahrzeugId).toBe("fd1");
  });
});
