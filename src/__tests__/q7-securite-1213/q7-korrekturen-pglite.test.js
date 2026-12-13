// ============================================================
//  Q7 · LES DEUX CORRECTIFS DE 20261213200000_q7_sicherheit, PROUVÉS (PGlite, toutes les migrations).
//  ① porte e42_40 scharf (état de production) : une table née APRÈS la bascule n'a pas la policy
//    restrictive konto_gueltig_sperre → un compte DÉSACTIVÉ y lit encore ses lignes. konto_gueltig_sperre_nachziehen()
//    la pose ; porte AUS : rien.
//  ② zwilling_ereignis_melden : une Krankmeldung ne part que d'un profil qui écrit les absences (42501 sinon).
//  ③ l'inverse (supabase/rollback/…_inverse.sql) remet l'état d'avant SANS effacer de donnée — et c'est sur l'état
//    d'avant que les cas ① et ② sont ROUGES (preuve que le banc mord).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { q7Welt, ausBild, porteE4240Scharf, versuch, PROFILE } from "./_q7.js";
import { fuellen } from "./_q7-fuellen.js";

const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "20261213200000_q7_sicherheit.sql");
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261213200000_q7_sicherheit_inverse.sql");
const MANIFEST = path.join(process.cwd(), "supabase", "baseline", "manifest-produktion.json");
const lies = (f) => fs.readFileSync(f, "utf8");

/** Les profils qui portent un droit d'écriture des absences (la garde ②). */
const KRANK_DARF = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "lohn", "verwaltung"];

let bild;
beforeAll(async () => {
  const db = await q7Welt();
  await fuellen(db);
  bild = await db.dumpDataDir("none");
  await db.close();
}, 300000);

/** Les lectures qu'un compte DÉSACTIVÉ garde sans la policy (mesurées : Mitarbeiter et bureau). */
const FAELLE = [["ma1", "kraftstoff_beleg_ablehnung"], ["ma1", "rechte_je_konto"], ["verwaltung", "vertrag_kontingent_freigaben"]];
const deaktivieren = (db) => db.exec("update public.profiles set aktiv = false where email in ('ma1@q7.test', 'verwaltung@q7.test')");

async function erreichbarOhneSperre(db) {
  return (await db.query(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r','p') and c.relrowsecurity and n.nspname = 'public' and c.relname <> 'profiles'
      and (has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
           or has_any_column_privilege('authenticated', c.oid, 'select, insert, update'))
      and not exists (select 1 from pg_policy p where p.polrelid = c.oid and p.polname = 'konto_gueltig_sperre')
    order by 1`)).rows.map((r) => r.t);
}

/** L'état de production du 25.11 : porte scharf, policy posée, MAIS absente des tables que le manifeste ne couvre pas. */
async function wieProduktion(db) {
  await porteE4240Scharf(db);
  const m = JSON.parse(lies(MANIFEST)).schema;
  const mit = new Set(Object.keys(m.policy).filter((k) => k.endsWith(".konto_gueltig_sperre")).map((k) => k.split(".")[0]));
  const alle = (await db.query(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
     join pg_policy p on p.polrelid = c.oid and p.polname = 'konto_gueltig_sperre' where n.nspname = 'public'`)).rows.map((r) => r.t);
  const weg = alle.filter((t) => !mit.has(t));
  for (const t of weg) await db.exec(`drop policy konto_gueltig_sperre on public."${t}"`);
  return weg;
}

describe("Q7 ① — la porte e42_40 couvre les tables nées après sa bascule", () => {
  let db;
  beforeAll(async () => { db = ausBild(bild); }, 120000);
  afterAll(async () => { if (db) await db.close(); });

  it("porte AUS (défaut du dépôt) : nachziehen ne fait rien, aucune policy konto_gueltig_sperre n'existe", async () => {
    expect((await db.query("select public.konto_gueltig_sperre_nachziehen() n")).rows[0].n).toBe(0);
    expect((await db.query("select count(*)::int n from pg_policy where polname = 'konto_gueltig_sperre'")).rows[0].n).toBe(0);
    expect((await db.query("select count(*)::int n from public.q7_sperre_nachzug")).rows[0].n).toBe(0);
  }, 120000);

  it("état de production : des tables atteignables sans la policy ; un compte désactivé y lit encore SA ligne", async () => {
    const weg = await wieProduktion(db);
    expect(weg.length, "tables sans policy dans le manifeste de production").toBeGreaterThanOrEqual(15);
    expect(weg).toEqual(expect.arrayContaining(["kraftstoff_beleg_ablehnung", "rechte_je_konto", "vertrag_kontingent_freigaben"]));
    expect(await erreichbarOhneSperre(db)).toEqual(weg.slice().sort());
    await deaktivieren(db);
    for (const [w, t] of FAELLE) {
      const r = await versuch(db, w, `select count(*)::int n from public.${t}`);
      expect(r.rows[0].n, `AVANT : ${w} désactivé lit ${t}`).toBe(1);
    }
  }, 120000);

  it("nachziehen pose la policy sur ces tables (et seulement elles), les note ; le compte désactivé ne lit plus rien", async () => {
    const vor = await erreichbarOhneSperre(db);
    const n = (await db.query("select public.konto_gueltig_sperre_nachziehen() n")).rows[0].n;
    expect(n).toBe(vor.length);
    expect(await erreichbarOhneSperre(db)).toEqual([]);
    const notiert = (await db.query("select tabelle from public.q7_sperre_nachzug order by 1")).rows.map((r) => r.tabelle);
    expect(notiert).toEqual(vor.map((t) => "public." + t).sort());
    for (const [w, t] of FAELLE) {
      const r = await versuch(db, w, `select count(*)::int n from public.${t}`);
      expect(r.rows[0].n, `APRÈS : ${w} désactivé, ${t}`).toBe(0);
    }
    // un compte ACTIF garde tout : master (actif) lit toujours ces deux tables
    for (const t of ["kraftstoff_beleg_ablehnung", "vertrag_kontingent_freigaben"]) {
      const m = await versuch(db, "master", `select count(*)::int n from public.${t}`);
      expect(m.ok && m.rows[0].n, `master actif, ${t}`).toBe(1);
    }
    expect((await db.query("select public.konto_gueltig_sperre_nachziehen() n")).rows[0].n, "idempotent").toBe(0);
  }, 120000);

  it("seul service_role (ou la migration) appelle nachziehen ; un compte du bureau reçoit 42501", async () => {
    for (const w of ["master", "ma1", "leer"]) {
      const r = await versuch(db, w, "select public.konto_gueltig_sperre_nachziehen()");
      expect(r.code, w).toBe("42501");
    }
  }, 120000);
});

async function zustandAn(db) {
  await db.exec(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"zwilling:ein_zustand_1213":"an"}'::jsonb where key = 'read_from'`);
}
const krank = (db, w, ref = "q7-ma-eins") =>
  versuch(db, w, "select public.zwilling_ereignis_melden('krankmeldung', 'person', $1, 'Ausfall gemeldet') r", [ref]);

describe("Q7 ② — une Krankmeldung ne part que d'un profil qui écrit les absences", () => {
  let db;
  beforeAll(async () => { db = ausBild(bild); await zustandAn(db); }, 120000);
  afterAll(async () => { if (db) await db.close(); });

  it("les 8 profils porteurs émettent ; les 7 autres reçoivent 42501, en allemand", async () => {
    for (const p of PROFILE) {
      const r = await krank(db, p);
      if (KRANK_DARF.includes(p)) expect(r.ok, `${p} : ${r.message}`).toBe(true);
      else {
        expect(r.code, p).toBe("42501");
        expect(r.message).toMatch(/^Keine Berechtigung/);
      }
    }
  }, 120000);

  it("le Mitarbeiter et le compte sans profil restent refusés (42501, garde du bureau)", async () => {
    for (const w of ["ma1", "leer"]) expect((await krank(db, w)).code, w).toBe("42501");
  }, 120000);

  it("les autres événements ne changent pas : arbeitsunfall et ln_abgelehnt restent ouverts au bureau", async () => {
    const a = await versuch(db, "statistiker", "select public.zwilling_ereignis_melden('arbeitsunfall', 'baustelle', 'q7-bs', 'Unfall auf der Baustelle') r");
    expect(a.ok, a.message).toBe(true);
    const l = await versuch(db, "lnb", "select public.zwilling_ereignis_melden('ln_abgelehnt', 'ln', 'q7-ln-1', 'LN abgelehnt') r");
    expect(l.ok, l.message).toBe(true);
  }, 120000);
});

describe("Q7 ③ — l'inverse remet l'état d'avant (bancs ROUGES dessus), sans effacer de donnée", () => {
  let db;
  beforeAll(async () => { db = ausBild(bild); await zustandAn(db); }, 120000);
  afterAll(async () => { if (db) await db.close(); });

  it("après l'inverse : statistiker émet de nouveau une Krankmeldung (le trou ② est revenu)", async () => {
    expect((await krank(db, "statistiker")).code).toBe("42501");
    await db.exec(lies(INVERSE));
    const r = await krank(db, "statistiker");
    expect(r.ok, "sans le correctif, la garde ② manque").toBe(true);
  }, 120000);

  it("après l'inverse : la policy part des seules tables notées ; les lignes de q7_sperre_nachzug restent", async () => {
    // on rejoue la migration (idempotente), puis l'état de production, puis nachziehen, puis l'inverse
    await db.exec(lies(MIGRATION));
    const weg = await wieProduktion(db);
    await deaktivieren(db);
    expect((await db.query("select public.konto_gueltig_sperre_nachziehen() n")).rows[0].n).toBe(weg.length);
    const notiert = (await db.query("select count(*)::int n from public.q7_sperre_nachzug")).rows[0].n;
    const sperrenVor = (await db.query("select count(*)::int n from pg_policy where polname = 'konto_gueltig_sperre'")).rows[0].n;
    await db.exec(lies(INVERSE));
    expect((await db.query("select count(*)::int n from public.q7_sperre_nachzug")).rows[0].n, "aucune ligne effacée").toBe(notiert);
    expect((await db.query("select count(*)::int n from pg_policy where polname = 'konto_gueltig_sperre'")).rows[0].n).toBe(sperrenVor - weg.length);
    for (const [w, t] of FAELLE) {
      const r = await versuch(db, w, `select count(*)::int n from public.${t}`);
      expect(r.rows[0].n, `sans le correctif, ${w} désactivé relit ${t} (trou ①)`).toBe(1);
      expect((await db.query(`select count(*)::int n from public.${t}`)).rows[0].n, "la donnée est toujours là").toBeGreaterThanOrEqual(1);
    }
  }, 120000);
});
