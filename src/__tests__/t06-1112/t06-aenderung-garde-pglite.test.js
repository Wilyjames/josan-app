// ============================================================
//  M1.ba-02 · T06 (12.11.2026, voie (A)) — LA GARDE SERVEUR DE state:antraege
//  ADMET « ÄNDERUNG BEANTRAGEN » SUR UN URLAUB GENEHMIGT, DERRIÈRE
//  read_from["abwesenheit:aenderung_nach_genehmigung"] = "an" (STANDARD AUS).
//  Monde complet (toutes les migrations), chemin du client :
//  app_state_eigen_lesen puis app_state_eigen_schreiben. DONNÉES INVENTÉES.
//   ① AUS : la demande est REFUSÉE (la garde du 08.11 à l'identique)
//   ② EIN : storno à venir et raccourci DANS la période PASSENT
//   ③ EIN : sans motif, statut décidé, champ en trop, date hors période,
//     autre champ changé, ligne non genehmigt, Krank, ligne d'autrui : REFUSÉS
//   ④ JOURS PASSÉS : un congé commencé ne s'annule pas en entier ; le raccourci
//     garde son début et va au moins jusqu'à hier
//   ⑤ les trois gestes d'avant passent toujours ; la Disposition décide
//   ⑥ la migration rejouée ne change rien
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

// Le fichier de migration : son numéro vient d'A. Tant qu'il n'est pas posé, le banc lit le brouillon (T06_MIG).
const MIG_NAME = migrationsListe().find((f) => /_t06_urlaub_aenderung_garde\.sql$/.test(f)) || null;
const MIG = process.env.T06_MIG || (MIG_NAME ? `supabase/migrations/${MIG_NAME}` : null);
const KLE = "abwesenheit:aenderung_nach_genehmigung";
const MA1 = "00000000-0000-4000-8000-0000000e6001";
const MA2 = "00000000-0000-4000-8000-0000000e6002";
const DISPO = "00000000-0000-4000-8000-0000000e6d01";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const berlin = (plus = 0) => { const d = new Date(Date.now() + plus * 864e5); return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d); };
const L = () => [
  { id: "g1", name: "Probe Anna", maId: "m-1", typ: "urlaub", art: "Urlaub", von: berlin(30), bis: berlin(34), status: "genehmigt" },
  { id: "g2", name: "Probe Anna", maId: "m-1", typ: "urlaub", art: "Urlaub", von: berlin(-2), bis: berlin(3), status: "genehmigt" },
  { id: "e1", name: "Probe Anna", maId: "m-1", typ: "urlaub", art: "Urlaub", von: berlin(40), bis: berlin(42), status: "eingereicht" },
  { id: "k1", name: "Probe Anna", maId: "m-1", typ: "krank", von: berlin(20), bis: berlin(22), status: "genehmigt", fileId: "au", auVorhanden: true },
  { id: "x1", name: "Probe Bert", maId: "m-2", typ: "urlaub", von: berlin(30), bis: berlin(31), status: "genehmigt" }];

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zuruecksetzen = () => q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(L())]);
const zeile = async (id) => JSON.parse((await q("select value from public.app_state where key = 'state:antraege'"))[0].value).find((a) => a.id === id);
async function ma(f, { sub = MA1 } = {}) {
  await zuruecksetzen();
  try {
    await als(sub, async () => {
      const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", ["state:antraege"]);
      await q("select public.app_state_eigen_schreiben($1, $2, $3)", ["state:antraege", JSON.stringify(f(JSON.parse(r.value))), r.version]);
    });
    return null;
  } catch (e) { return String(e.message); }
}
const an = (id, g) => (w) => w.map((a) => (a.id === id ? g(a) : a));
const mitAe = (id, ae) => an(id, (a) => ({ ...a, aenderung: { status: "offen", am: "2026-11-12T08:00:00Z", grund: "Familienfeier verschoben", ...ae } }));
async function schalter(ein) {
  if (ein) await q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
                    on conflict (key) do update set value = public.app_config.value || excluded.value`, [KLE]);
  else await q(`update public.app_config set value = value - $1::text where key = 'read_from'`, [KLE]);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  if (MIG && process.env.T06_MIG) await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (source_key, name) values ('m-1', 'Probe Anna'), ('m-2', 'Probe Bert')");
  await q("insert into auth.users (id, email) values ($1, 'anna@t06.test'), ($2, 'dispo@t06.test'), ($3, 'bert@t06.test')", [MA1, DISPO, MA2]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@t06.test', 'mitarbeiter', 'm-1', 'Probe Anna'), ($2, 'bert@t06.test', 'mitarbeiter', 'm-2', 'Probe Bert')", [MA1, MA2]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@t06.test', 'disposition', 'master')", [DISPO]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("T06 · ① AUS = la garde d'aujourd'hui", () => {
  it("la demande d'Änderung sur un Urlaub genehmigt est REFUSÉE", async () => {
    await schalter(false);
    expect(await ma(mitAe("g1", { art: "storno" }))).toMatch(/Keine Berechtigung/);
    expect((await zeile("g1")).aenderung).toBeUndefined();
  });
});

describe("T06 · ② EIN : les demandes légitimes passent", () => {
  it("storno d'un congé à venir ; raccourci DANS la période", async () => {
    await schalter(true);
    expect(await ma(mitAe("g1", { art: "storno" })), "storno").toBeNull();
    expect((await zeile("g1")).aenderung).toMatchObject({ art: "storno", status: "offen" });
    expect((await zeile("g1")).status).toBe("genehmigt");
    expect(await ma(mitAe("g1", { art: "kuerzen", von: berlin(30), bis: berlin(32) })), "kuerzen").toBeNull();
  });
});

describe("T06 · ③ EIN : la demande ne porte QUE ce qu'elle doit", () => {
  it("sans motif, statut décidé, champ en trop, hors période, inchangé, dates fausses : REFUSÉS", async () => {
    await schalter(true);
    expect(await ma(mitAe("g1", { art: "storno", grund: " " })), "sans motif").toMatch(/Grund/);
    expect(await ma(mitAe("g1", { art: "storno", status: "angenommen" })), "décidée par le MA").toMatch(/entscheidet/);
    expect(await ma(mitAe("g1", { art: "storno", genehmigtVon: "Probe Anna" })), "champ en trop").toMatch(/trägt nur/);
    expect(await ma(mitAe("g1", { art: "kuerzen", von: berlin(29), bis: berlin(32) })), "avant la période").toMatch(/innerhalb/);
    expect(await ma(mitAe("g1", { art: "kuerzen", von: berlin(30), bis: berlin(36) })), "prolongation").toMatch(/innerhalb/);
    expect(await ma(mitAe("g1", { art: "kuerzen", von: berlin(30), bis: berlin(34) })), "inchangé").toMatch(/innerhalb/);
    expect(await ma(mitAe("g1", { art: "kuerzen", von: "2026-13-40", bis: berlin(32) })), "date fausse").toMatch(/gültige Daten/);
    expect(await ma(mitAe("g1", { art: "verlaengern" })), "art inconnue").toMatch(/unbekannte/);
  });
  it("l'Änderung + un autre champ, une ligne non genehmigt, un Krank, la ligne d'autrui : REFUSÉS", async () => {
    await schalter(true);
    expect(await ma((w) => mitAe("g1", { art: "storno" })(w).map((a) => (a.id === "g1" ? { ...a, bis: berlin(31) } : a))), "+ bis").toMatch(/Keine Berechtigung/);
    expect(await ma(mitAe("e1", { art: "storno" })), "eingereicht").toMatch(/Keine Berechtigung/);
    expect(await ma(mitAe("k1", { art: "storno" })), "krank").toMatch(/Keine Berechtigung/);
    // la ligne d'autrui n'est même pas dans la part du MA (app_state_eigen_lesen) : rien ne l'atteint
    await ma(mitAe("x1", { art: "storno" }));
    expect((await zeile("x1")).aenderung, "autrui").toBeUndefined();
  });
});

describe("T06 · ④ jours passés", () => {
  it("un congé commencé : storno REFUSÉ ; raccourci qui garde le début et va jusqu'à hier : PASSE ; qui coupe le passé : REFUSÉ", async () => {
    await schalter(true);
    expect(await ma(mitAe("g2", { art: "storno" })), "storno commencé").toMatch(/vergangene/);
    expect(await ma(mitAe("g2", { art: "kuerzen", von: berlin(-2), bis: berlin(-1) })), "jusqu'à hier").toBeNull();
    expect(await ma(mitAe("g2", { art: "kuerzen", von: berlin(-2), bis: berlin(1) })), "jusqu'à demain").toBeNull();
    expect(await ma(mitAe("g2", { art: "kuerzen", von: berlin(-1), bis: berlin(2) })), "début coupé").toMatch(/vergangene/);
    expect(await ma(mitAe("g2", { art: "kuerzen", von: berlin(-2), bis: berlin(-2) })), "passé coupé").toMatch(/vergangene/);
  });
});

describe("T06 · ⑤ le reste ne bouge pas", () => {
  it("EIN : selbstrueckzug d'une demande non tranchée passe ; auto-accord toujours refusé", async () => {
    await schalter(true);
    expect(await ma(an("e1", (a) => ({ ...a, status: "storniert", zurueckGrund: "Termin fällt weg", zurueckgezogenVon: "Probe Anna", zurueckgezogenAm: "2026-11-12T08:00:00Z" })))).toBeNull();
    expect(await ma(an("e1", (a) => ({ ...a, status: "genehmigt" })))).toMatch(/Keine Berechtigung/);
  });
  it("la Disposition (hors session MA) accepte : status, dates et aenderung angenommen", async () => {
    await schalter(true);
    await zuruecksetzen();
    const neu = L().map((a) => (a.id === "g1" ? { ...a, bis: berlin(32), aenderung: { art: "kuerzen", von: berlin(30), bis: berlin(32), grund: "x", status: "angenommen" } } : a));
    await als(DISPO, async () => { await q("update public.app_state set value = $1 where key = 'state:antraege'", [JSON.stringify(neu)]); });
    expect((await zeile("g1")).aenderung.status).toBe("angenommen");
  });
});

describe("T06 · ⑥ rejeu", () => {
  it("la migration rejouée ne change rien ; AUS rend la garde d'avant", async () => {
    expect(MIG, "le fichier de migration T06").toBeTruthy();
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    await schalter(true);
    expect(await ma(mitAe("g1", { art: "storno" }))).toBeNull();
    await schalter(false);
    expect(await ma(mitAe("g1", { art: "storno" }))).toMatch(/Keine Berechtigung/);
  });
});
