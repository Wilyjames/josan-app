// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (c) — le check-in à statut côté base
//  (migration 20261108208100_ma_checkin_status.sql), PGlite, toutes les
//  migrations, les droits du dépôt joués tels quels. DONNÉES INVENTÉES.
//   ① le Mitarbeiter écrit POUR LUI SEUL : sa référence (son maId), horodaté
//     serveur, premier geste gardé, feierabend après vor Ort ;
//   ② il ne lit que ses lignes, n'écrit rien en direct ;
//   ③ l'Einsatzleitung (schreiben.plan) lit ; un Mitarbeiter non ;
//   ④ clef neuve : aucune écriture dans app_state (state:anwesen intact) ;
//   ⑤ relecture C.aud-droits (km7h) : la Schicht, son début et sa Baustelle
//     viennent du PLAN — p_start et p_baustelle du client sont ignorés ; une
//     référence sans Schicht au plan pour ce MA, ou stornée, est refusée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000c6001";
const MA2 = "00000000-0000-4000-8000-0000000c6002";
const EL = "00000000-0000-4000-8000-0000000c6003";
const REF1 = "02.11-08.11.26:0:5:MA-CS1";
const REF2 = "02.11-08.11.26:0:5:MA-CS2";
const REF_SPAET = "02.11-08.11.26:3:4:MA-CS1";   // le scénario de C (r-aud-droits-checkin-puenktlich), Schicht posée au plan
const REF_STORNO = "02.11-08.11.26:1:5:MA-CS1";
const REF_FREMD = "02.11-08.11.26:2:5:MA-CS1";   // Schicht au plan, mais au nom de MA2
let db;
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
const melden = (ref, st, start = null) => wert("select public.ma_status_melden($1, $2, $3::timestamptz, 'BS vom Client')", [ref, st, start]);
let appStateVorher;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-CS1', 'Erster Status') returning id");
  const M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-CS2', 'Zweiter Status') returning id");
  for (const [id, n] of [[MA1, "cs1"], [MA2, "cs2"], [EL, "csel"]]) await db.query(`insert into auth.users (id, email) values ($1, '${n}@beispiel.de')`, [id]);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'cs1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-CS1', $4),
      ($2, 'cs2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-CS2', $5),
      ($3, 'csel@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null)`, [MA1, MA2, EL, M1, M2]);
  // LE PLAN (tables) : une semaine, cinq Schichten. REF1/REF2 : aujourd'hui il y a 7 min ;
  // REF_SPAET : début il y a 2 h ; REF_STORNO : stornée ; REF_FREMD : au nom de MA2 seul.
  const W = await wert("insert into public.plan_wochen (tag, monday) values ('02.11-08.11.26', date '2026-11-02') returning id");
  const B = await wert("insert into public.baustellen (name) values ('BS vom Plan') returning id");
  const schicht = async (bi, tag, vorMin, status = "geplant") => wert(`insert into public.schichten
      (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
      values ($1, ((now() - make_interval(mins => $2)) at time zone 'Europe/Berlin')::date,
              ((now() - make_interval(mins => $2)) at time zone 'Europe/Berlin')::time(0), null, 'Tag', $3::public.schicht_status, $4, $5, $6) returning id`,
    [B, vorMin, status, W, bi, tag]);
  const zeile = (s, m, i = 0) => q("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, $2, 'Probe', $3)", [s, i, m]);
  const S0 = await schicht(0, 5, 7); await zeile(S0, M1, 0); await zeile(S0, M2, 1);
  const S3 = await schicht(3, 4, 120); await zeile(S3, M1);
  const S1 = await schicht(1, 5, 7, "storniert"); await zeile(S1, M1);
  const S2 = await schicht(2, 5, 7); await zeile(S2, M2);
  appStateVorher = await wert("select count(*)::int from public.app_state");
}, 300000);
afterAll(async () => { if (db) await db.close(); });


// RELECTURE C.aud-droits (km7h → q3ud) : début et Baustelle du PLAN ; une heure ou un chantier forgés par le client ne passent pas.
describe("r-aud-droits · ponctualité et chantier du plan", () => {
  it("début du plan il y a 2 h, p_start = maintenant, p_baustelle forgée : l'Einsatzleitung lit ~120′ et la Baustelle du plan", async () => {
    const REFX = "02.11-08.11.26:3:4:MA-CS1";
    await als(MA1, () => wert("select public.ma_status_melden($1, 'vor_ort', $2::timestamptz, 'GEFAELSCHT')", [REFX, new Date().toISOString()]));
    const liste = await als(EL, () => wert("select public.ma_status_lesen(null)"));
    const e = liste.find((x) => x.ref === REFX);
    process.stdout.write(`\n[ck] minuten=${e && e.minuten} baustelle=${e && e.baustelle}\n`);
    expect(e.minuten).toBeGreaterThanOrEqual(115);
    expect(e.minuten).toBeLessThanOrEqual(125);
    expect(e.baustelle).toBe("BS vom Plan");
  });
  it("une référence sans Schicht au plan pour ce MA : refus, rien d'écrit", async () => {
    const vor = await wert("select count(*)::int from public.ma_checkin_status");
    const f = await fehler(() => als(MA1, () => melden("02.11-08.11.26:9:6:MA-CS1", "vor_ort")));
    expect(f).toMatch(/Schicht nicht im Plan/);
    expect(await wert("select count(*)::int from public.ma_checkin_status")).toBe(vor);
  });
});
