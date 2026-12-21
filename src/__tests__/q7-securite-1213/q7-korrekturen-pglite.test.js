// ============================================================
//  Q7 · LES DEUX CORRECTIFS DE 20261213210000_q7_sicherheit, PROUVÉS (PGlite, toutes les migrations).
//  ① porte e42_40 scharf (état de production) : une table née APRÈS la bascule n'a pas la policy
//    restrictive konto_gueltig_sperre → un compte DÉSACTIVÉ y lit encore ses lignes. konto_gueltig_sperre_nachziehen()
//    la pose ; porte AUS : rien.
//  ② zwilling_ereignis_melden : krankmeldung, arbeitsunfall, ausfall refusés à tous (corps de 20261213110500, fix1 :
//    le trou relevé par Q7 y est fermé ; Q7 ne redéfinit plus la fonction) ; zwilling_ausfall_melden réservée au plan.
//  ③ l'inverse (supabase/rollback/…_inverse.sql) remet l'état d'avant SANS effacer de donnée — et c'est sur l'état
//    d'avant que le cas ① est ROUGE (preuve que le banc mord).
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { q7Welt, ausBild, porteE4240Scharf, versuch, PROFILE, U } from "./_q7.js";
import { fuellen } from "./_q7-fuellen.js";

const MIGRATION = path.join(process.cwd(), "supabase", "migrations", "20261213210000_q7_sicherheit.sql");
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261213210000_q7_sicherheit_inverse.sql");
const MANIFEST = path.join(process.cwd(), "supabase", "baseline", "manifest-produktion-vor-c17.json");   // C17 : instantané d'avant la reprise du 17.12 (état Q7), la référence vivante a bougé
const lies = (f) => fs.readFileSync(f, "utf8");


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

describe("Q7 ② — Krankmeldung, Arbeitsunfall, Ausfall : jamais par zwilling_ereignis_melden (corps de 20261213110500)", () => {
  // Le trou relevé par Q7 (tout profil du bureau émettait une Krankmeldung à titre libre) est fermé par fix1
  // (20261213110500_zwilling_ausfall) ; Q7 ne redéfinit plus la fonction et vérifie ce corps, profil par profil.
  let db;
  beforeAll(async () => { db = ausBild(bild); await zustandAn(db); }, 120000);
  afterAll(async () => { if (db) await db.close(); });

  it("les 15 profils, le Mitarbeiter et le compte sans profil reçoivent 42501 pour krankmeldung, arbeitsunfall, ausfall", async () => {
    for (const art of ["krankmeldung", "arbeitsunfall", "ausfall"]) {
      for (const w of [...PROFILE, "ma1", "leer"]) {
        const r = await versuch(db, w, "select public.zwilling_ereignis_melden($1, 'person', 'q7-ma-eins', 'Diagnose X') r", [art]);
        expect(r.code, `${art} · ${w}`).toBe("42501");
      }
    }
  }, 300000);

  it("un événement ouvert garde un titre FIXE : le titre libre de l'appelant n'est jamais écrit", async () => {
    // dans UNE transaction annulée : l'appel comme lnb, puis la lecture de la ligne écrite (hors session)
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: U.lnb, role: "authenticated", user_role: "lnb" })]);
      await db.exec("set local role authenticated");
      const r = (await db.query("select public.zwilling_ereignis_melden('ln_abgelehnt', 'ln', 'q7-ln-1', 'Name und Diagnose') r")).rows[0].r;
      await db.exec("reset role");
      const z = (await db.query("select titel from public.zwilling_fakten where id = $1", [r.id])).rows[0];
      expect(z, "la ligne est écrite").toBeTruthy();
      expect(z.titel).not.toMatch(/Name|Diagnose/);
    } finally { await db.exec("rollback"); }
  }, 120000);

  it("zwilling_ausfall_melden : seuls chefin, master, einsatzleiter, teamleiter (qui tiennent le plan)", async () => {
    for (const w of [...PROFILE, "ma1", "leer"]) {
      const r = await versuch(db, w, "select public.zwilling_ausfall_melden('0123456789abcdef', current_date, 'einsatzleiter') r");
      if (["chefin", "master", "einsatzleiter", "teamleiter"].includes(w)) expect(r.ok, `${w} : ${r.message}`).toBe(true);
      else expect(r.code, w).toBe("42501");
    }
  }, 120000);
});

describe("Q7 ③ — l'inverse remet l'état d'avant (banc ROUGE dessus), sans effacer de donnée", () => {
  let db;
  beforeAll(async () => { db = ausBild(bild); }, 120000);
  afterAll(async () => { if (db) await db.close(); });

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
