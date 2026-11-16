// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — le décor des bancs d'égalité : la base
//  de W4 (_ma-schreiben.js) et les quinze profils Dispo, chacun avec son
//  compte (role 'disposition', drole = le profil).
// ============================================================
import { baseAufbauen, U } from "./_ma-schreiben.js";
import { expect } from "vitest";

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
