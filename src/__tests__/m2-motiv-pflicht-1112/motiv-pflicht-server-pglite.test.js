// ============================================================
//  gs0-d1 · DÉCISION DU PROPRIÉTAIRE (12.11.2026 14:30Z, relayée par M2) — M2.fautes-serveur.
//  « Une NOUVELLE demande Kraftstoff sans motif est REFUSÉE, avec un message clair en allemand.
//    Seules les demandes neuves sont touchées ; les anciennes ne bougent pas. »
//
//  AUJOURD'HUI (ed7fbec01e) : la porte du motif (verbrauchSchaetzung.js#motivFehler) TOLÈRE une
//  demande hors planning (besonderheit) sans `motiv` : « Un motif absent est tolere (demande
//  ancienne, rejeu) : le doute ne refuse pas ». Et le serveur ne juge rien : en mode kv (la prod,
//  read_from.kraftstoff = kv), la demande entre dans state:fuelreq par app_state_eigen_schreiben
//  (le MA) ou par l'écriture de la clé entière (la Disposition), sans aucune garde du motif.
//  CORRECTIF : migration M2 (trg_15u_kraftstoff_motiv_pflicht), derrière
//  read_from["kraftstoff:motiv_pflicht"] = "ein" : une demande NEUVE (id absent de la valeur
//  d'avant) hors planning sans `motiv` est refusée (22023). Une demande liée à une Schicht a son
//  motif (la Schicht) : elle n'est pas jugée. Les demandes déjà là ne sont jamais jugées.
//  Monde : TOUTES les migrations de l'arbre. Sans la migration, ① ② ⑦ sont ROUGES ; avec, tout est vert.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000e8a01";
const DISPO = "00000000-0000-4000-8000-0000000e8d01";
const SCHALTER = "kraftstoff:motiv_pflicht";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
// une demande ANCIENNE hors planning, SANS motif : elle était permise, elle le reste
const FUELREQ = { anfragen: [
  { id: "ka-alt-ohne", maId: "m-1", name: "Anna Muster", status: "eingereicht", besonderheit: true, besonderheitGrund: "Material holen" },
  { id: "ka-schicht", maId: "m-2", name: "Bert Beispiel", status: "eingereicht", besonderheit: false, schichtId: "16.11-22.11.26_0_1_0" }],
  transaktionen: [], belege: [], chats: [], bewegungen: [], lohnabzuege: [], rueckzahlungen: [], konten: {}, verbrauchRegeln: {} };
const neu = (extra = {}) => ({ id: "ka-neu", maId: "m-1", name: "Anna Muster", status: "eingereicht",
  besonderheit: true, besonderheitGrund: "Fahrt", ...extra });

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const schalter = (wert) => (wert == null
  ? q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER])
  : q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [SCHALTER, wert]));
const zuruecksetzen = (key = "state:fuelreq") => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(FUELREQ)]);
let letzterCode = null;
/** Le MA dépose sa demande neuve (sa part, plus la demande). → null si passé, sinon le message. */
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
/** La Disposition écrit la clé entière (`f` reçoit la valeur d'avant). */
async function dispoSchreibt(f, key = "state:fuelreq") {
  letzterCode = null;
  try {
    const [{ value }] = await q("select value from public.app_state where key = $1", [key]);
    await als(DISPO, () => q("update public.app_state set value = $1 where key = $2", [JSON.stringify(f(JSON.parse(value))), key]));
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
  await q("insert into auth.users (id, email) values ($1, 'anna@mp.test'), ($2, 'dispo@mp.test')", [MA1, DISPO]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@mp.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@mp.test', 'disposition', 'master')", [DISPO]);
  await zuruecksetzen();
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("gs0-d1 · une demande Kraftstoff NEUVE hors planning sans motif est refusée (serveur, interrupteur kraftstoff:motiv_pflicht)", () => {
  it("① EIN : le MA dépose une demande hors planning SANS motif → refusée, en allemand, 22023 ; rien n'entre", async () => {
    await schalter("ein");
    for (const [titel, a] of Object.entries({ "motiv absent": neu(), "motiv vide": neu({ motiv: "" }), "motiv blanc": neu({ motiv: "  " }), "motiv null": neu({ motiv: null }) })) {
      const m = await maDepose(a);
      expect(m, titel).toMatch(/Kraftstoff-Anfrage ohne Grund/);
      expect(m, titel).toMatch(/bitte einen Grund aus der Liste wählen/);
      expect(letzterCode, titel).toBe("22023");
      expect(await anfrage("ka-neu"), titel).toBeUndefined();
    }
  });

  it("② EIN : la Disposition qui écrit la clé entière avec une demande neuve sans motif est refusée pareil", async () => {
    await schalter("ein");
    await zuruecksetzen();
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu({ id: "ka-dispo" })] }))).toMatch(/Kraftstoff-Anfrage ohne Grund/);
    expect(letzterCode).toBe("22023");
    expect(await anfrage("ka-dispo")).toBeUndefined();
  });

  it("③ EIN : avec un motif, ou liée à une Schicht, la demande neuve passe", async () => {
    await schalter("ein");
    expect(await maDepose(neu({ motiv: "materialabholung" }))).toBeNull();
    expect((await anfrage("ka-neu")).motiv).toBe("materialabholung");
    expect(await maDepose(neu({ besonderheit: false, schichtId: "16.11-22.11.26_0_1_0" }))).toBeNull();
    expect(await anfrage("ka-neu")).toBeTruthy();
  });

  it("④ EIN : les demandes ANCIENNES ne bougent pas — l'ancienne sans motif se lit, se change (status) et se réécrit", async () => {
    await schalter("ein");
    await zuruecksetzen();
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: w.anfragen.map((a) => (a.id === "ka-alt-ohne" ? { ...a, status: "angenommen" } : a)) }))).toBeNull();
    expect((await anfrage("ka-alt-ohne")).status).toBe("angenommen");
    expect((await anfrage("ka-alt-ohne")).motiv).toBeUndefined();
    // une écriture de la clé qui ne touche pas aux demandes (un chat) passe aussi
    expect(await dispoSchreibt((w) => ({ ...w, chats: [{ id: "c1", text: "ok" }] }))).toBeNull();
  });

  it("⑤ AUS (absent, « an », « true », « EIN ») : la demande neuve sans motif passe, comme en prod aujourd'hui", async () => {
    for (const w of [null, "an", "true", "EIN"]) {
      await schalter(w);
      expect(await maDepose(neu()), String(w)).toBeNull();
      expect(await anfrage("ka-neu"), String(w)).toBeTruthy();
    }
  });

  it("⑥ hors session client (semis, service_role) : rien n'est jugé, même EIN", async () => {
    await schalter("ein");
    await zuruecksetzen();
    await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify({ ...FUELREQ, anfragen: [...FUELREQ.anfragen, neu({ id: "ka-semis" })] })]);
    expect(await anfrage("ka-semis")).toBeTruthy();
    // une session service_role (claims posés, rôle service_role) : pas jugée non plus
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
    try {
      await q("update public.app_state set value = $1 where key = 'state:fuelreq'", [JSON.stringify({ ...FUELREQ, anfragen: [...FUELREQ.anfragen, neu({ id: "ka-dienst" })] })]);
    } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(await anfrage("ka-dienst")).toBeTruthy();
  });

  it("⑦ EIN : la démo (demo:state:fuelreq) suit la même règle", async () => {
    await schalter("ein");
    await zuruecksetzen("demo:state:fuelreq");
    expect(await dispoSchreibt((w) => ({ ...w, anfragen: [...w.anfragen, neu({ id: "ka-demo" })] }), "demo:state:fuelreq")).toMatch(/Kraftstoff-Anfrage ohne Grund/);
  });
});
