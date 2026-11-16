// ============================================================
//  TEAM-CHAT PHASE 2 · DROITS (T2-b, T2-f, T2-i — B.t2droits, 07.11.2026).
//  Le décor commun : la base droits-fuites (toutes les migrations, droits de
//  PRODUCTION, interrupteurs de prod, 15 profils Dispo + Anna), plus un 2e
//  Mitarbeiter (Bert), un Mitarbeiter sorti (aktiv = false), un compte de
//  test, une semaine de plan (Anna au bloc 0, Bert au bloc 1) et les deux
//  fils de chantier. T2_ROT=1 : la base SANS les trois migrations du lot.
//  DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { basisAufbauen, KONTEN as DF_KONTEN } from "../droits-fuites/_basis.js";

export const T2 = [
  "20261108202000_team_t2b_einreichen_ziel_bauleitung.sql",
  "20261108202100_team_t2f_eingaenge.sql",
  "20261108202200_team_t2i_alle_mitarbeiter.sql",
];
export const ROT = process.env.T2_ROT === "1";

const uid = (i) => `00000000-0000-4000-8000-0000071108${String(i).padStart(2, "0")}`;
export const KONTEN = {
  ...DF_KONTEN,
  ma2: { sub: uid(41), role: "mitarbeiter", maId: "bert-b", name: "Bert Brandt" },
  ma_weg: { sub: uid(42), role: "mitarbeiter", maId: "carl-c", name: "Carl Cohn", aus: true },
  test: { sub: uid(43), role: "disposition", drole: "lohn", email: "p-rolle-x@josan-test.invalid" },
  ma_test: { sub: uid(44), role: "mitarbeiter", maId: "dora-d", name: "Dora Dahl", email: "p-ma-x@josan-test.invalid" },
};

export const W = "02.11-08.11.26";
export const WS = "02-11-08-11-26";
export const B0 = `b_${WS}_b0`; // Anna
export const B1 = `b_${WS}_b1`; // Bert
const ZELLE = (name, id) => ["SAKRA", name, "", "", id];
const SCHLUESSEL = {
  "app:stammdaten": { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt", email: "ma@df.test" }, { id: "bert-b", name: "Bert Brandt", email: "ma2@t2.test" }] },
  "plan:index": [W],
  [`plan:week:${W}`]: { tag: W, blocks: [{ p: [[ZELLE("Anna Arndt", "anna-a")]] }, { p: [[ZELLE("Bert Brandt", "bert-b")]] }] },
  [`chat:konv:${B0}`]: { messages: [{ id: "m0", vonId: "d:einsatz", vonName: "Eva", text: "Treffpunkt 05:30" }] },
  [`chat:konv:${B1}`]: { messages: [{ id: "m1", vonId: "d:einsatz", vonName: "Eva", text: "Zufahrt Nord gesperrt" }] },
};

const NAMEN = { master: "Max Meister", chefin: "Clara Chef", teamleiter: "Tom Leiter", einsatzleiter: "Eva Einsatz", material: "Mia Lager" };

export async function weltAufbauen() {
  const db = await basisAufbauen({ ohne: ROT ? T2 : [] });
  for (const [d, n] of Object.entries(NAMEN)) await db.query("update public.profiles set name = $1 where id = $2", [n, KONTEN[d].sub]);
  for (const name of ["ma2", "ma_weg", "test", "ma_test"]) {
    const k = KONTEN[name];
    const email = k.email || `${name}@t2.test`;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, email, k.role, k.drole || null, k.maId || null, k.name || null]);
    if (k.aus) await db.query("update public.profiles set aktiv = false where id = $1", [k.sub]);
  }
  for (const [key, v] of Object.entries(SCHLUESSEL))
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  return db;
}

/** fn dans la session REST de `name` (rôle authenticated, RLS active). */
export async function als(db, name, fn) {
  const k = KONTEN[name];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Le SQLSTATE d'un appel, ou "ok". */
export async function code(p) { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } }

/** Une ligne (la première) d'une requête. */
export async function eins(db, sql, p) { return (await db.query(sql, p)).rows[0]; }
