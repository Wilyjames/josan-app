// ============================================================
//  07.11.2026 · Lot ma-checkin-ns (c) — le check-in à statut côté base
//  (migration 20261108208100_ma_checkin_status.sql), PGlite, toutes les
//  migrations, les droits du dépôt joués tels quels. DONNÉES INVENTÉES.
//   ① le Mitarbeiter écrit POUR LUI SEUL : sa référence (son maId), horodaté
//     serveur, premier geste gardé, feierabend après vor Ort ;
//   ② il ne lit que ses lignes, n'écrit rien en direct ;
//   ③ l'Einsatzleitung (schreiben.plan) lit ; un Mitarbeiter non ;
//   ④ clef neuve : aucune écriture dans app_state (state:anwesen intact).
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
const melden = (ref, st, start = null) => wert("select public.ma_status_melden($1, $2, $3::timestamptz, 'BS Probe')", [ref, st, start]);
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
  appStateVorher = await wert("select count(*)::int from public.app_state");
}, 300000);
afterAll(async () => { if (db) await db.close(); });


// RELECTURE C.aud-droits (q5i6) : la ponctualité lue par l'Einsatzleitung ne doit pas venir d'une heure fournie par le client.
describe("r-aud-droits · ponctualité", () => {
  it("le MA arrive 2 h après le début du plan mais envoie p_start = maintenant : l'Einsatzleitung ne doit pas lire « 0′ »", async () => {
    const REFX = "02.11-08.11.26:3:4:MA-CS1";
    await als(MA1, () => melden(REFX, "vor_ort", new Date().toISOString()));
    const liste = await als(EL, () => wert("select public.ma_status_lesen(null)"));
    const e = liste.find((x) => x.ref === REFX);
    process.stdout.write(`\n[ck] minuten lu par l'Einsatzleitung : ${e && e.minuten} (startAm=${e && e.startAm})\n`);
    expect(e.minuten).not.toBe(0);   // ROUGE : le serveur prend le début du client
  });
});
