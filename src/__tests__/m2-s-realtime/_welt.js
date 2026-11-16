// ============================================================
//  M2.s-realtime — le décor commun : la base PGlite du dépôt (toutes les
//  migrations), deux postes (Dispo A, Dispo B) et un Mitarbeiter, joués par
//  la porte REST simulée (rôle authenticated + claims). PGlite n'a qu'une
//  connexion : « deux postes » = deux identités qui s'entrelacent, chacune
//  avec ce qu'elle a LU avant l'écriture de l'autre.
//  DONNÉES INVENTÉES.
// ============================================================
import { baseAufbauen, U } from "../w4/_ma-schreiben.js";

export const STEMPEL = "20261111426000_s_rt_app_state_stempel_server.sql";
export const DISPO_B = "00000000-0000-4000-8000-0000000a4a04";

export async function welt(opts) {
  const db = await baseAufbauen(opts);
  await db.query("insert into auth.users (id, email) values ($1, 'dispo-b@test')", [DISPO_B]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'dispo-b@test', 'einsatzleiter', 'einsatzleiter')", [DISPO_B]);
  return db;
}

const KONTO = { a: [U.dispo, "einsatzleiter"], b: [DISPO_B, "einsatzleiter"], anna: [U.anna, "mitarbeiter"] };

/** Une requête sous l'identité `wer` ; rend { n, rows } ou { fehler }. */
export async function als(db, wer, sql, params) {
  const [sub, rolle] = KONTO[wer];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try {
    const r = await db.query(sql, params);
    return { n: r.affectedRows ?? 0, rows: r.rows };
  } catch (e) {
    return { fehler: String(e.code || "") + " " + String(e.message || e).split("\n")[0] };
  } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

export async function zeile(db, key) {
  const r = (await db.query("select value, version, updated_at from public.app_state where key = $1", [key])).rows[0];
  return r ? { value: r.value, version: Number(r.version), am: new Date(r.updated_at).getTime() } : null;
}
export async function signal(db, key) {
  const r = (await db.query("select version from public.app_state_signal where key = $1", [key])).rows[0];
  return r ? (r.version == null ? null : Number(r.version)) : undefined;
}
export async function schalter(db, name, wert) {
  if (wert == null) await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [name]);
  else await db.query("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [name, wert]);
}
