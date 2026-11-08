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
//  Contre-preuve : WT_MUTANT=1 ôte le trigger → ② et ③ tombent.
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
});
