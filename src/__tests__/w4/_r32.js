// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — le décor des bancs d'égalité : la base
//  de W4 (_ma-schreiben.js) et les quinze profils Dispo, chacun avec son
//  compte (role 'disposition', drole = le profil).
// ============================================================
import { baseAufbauen, U, aendern as restAendern, upsert as restUpsert, eigenAendern, eigenSetzen, zeileSichtbar } from "./_ma-schreiben.js";
import { expect } from "vitest"; import { eigenSchluessel } from "../../lib/kvEigen.js";

export const PROFILE = ["master", "chefin", "einsatzleiter", "teamleiter", "verwaltung", "lohn", "lnb", "kraftstoff",
  "fuhrpark", "qm", "statistiker", "projektmanager", "unterkunft", "fahrgemeinschaft", "material"];

export async function r32Base(opts) {
  const db = await baseAufbauen(opts);
  let i = 10;
  for (const d of PROFILE) {
    const id = `00000000-0000-4000-8000-0000000c4c${i++}`;
    U[d] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `${d}@r32`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3) on conflict (id) do update set role = 'disposition', drole = excluded.drole", [id, `${d}@r32`, d]);
  }
  return db;
}

export const ok = (r, wer) => expect(r, `${wer} : ${r.message}`).toMatchObject({ ok: true });
export const nein = (r, wer) => {
  expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false);
  expect(r.code, `${wer} : ${r.message}`).toBe("42501");
};

/** Les profils qui tiennent un ensemble — le reste est refusé. */
export const ausser = (liste) => PROFILE.filter((p) => !liste.includes(p));

/** Refusé : par la RLS de la clé (aucune ligne — la matrice) ou par le contenu (42501). */
export const abgewiesen = (r, wer) => {
  expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false);
  expect(["42501", "0ROWS"], `${wer} : ${r.message}`).toContain(r.code);
};

/** R3.2 × R3.1 (27.10.2026) — le chemin RÉEL du client (src/supabase.js) :
 *  depuis la lecture W4 (20261027040750/-760, -770/-780), la ligne de
 *  state:antraege, app:stammdaten, … est cachée à qui n'a pas son droit de
 *  ligne ; le client lit alors la part (app_state_eigen_lesen) et écrit par
 *  app_state_eigen_schreiben, que la projection par champ (trg_17) juge
 *  ensuite. Ligne visible → REST, comme avant. */
const enPart = async (db, wer, key) => eigenSchluessel(key) && !(await zeileSichtbar(db, wer, key));
export async function aendern(db, wer, key, fn, leer = null) {
  return (await enPart(db, wer, key)) ? eigenAendern(db, wer, key, fn) : restAendern(db, wer, key, fn, leer);
}
export async function upsert(db, wer, key, value) {
  return (await enPart(db, wer, key)) ? eigenSetzen(db, wer, key, value) : restUpsert(db, wer, key, value);
}
