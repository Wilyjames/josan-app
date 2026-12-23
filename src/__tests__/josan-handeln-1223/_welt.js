// S2-HANDELN (23.12.2026) — le monde commun des bancs : team-t2k (comptes inventés) + une Verwaltung et une deuxième, inventées aussi.
import { readFileSync } from "node:fs";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

export const VERA = { sub: "00000000-0000-4000-8000-000012230001", email: "vera.verwaltung@t2k.test", drole: "verwaltung", name: "Vera Verwaltung" };
export const VIKTOR = { sub: "00000000-0000-4000-8000-000012230002", email: "viktor.verwaltung@t2k.test", drole: "verwaltung", name: "Viktor Verwaltung" };
const SUB = { ...Object.fromEntries(Object.entries(KONTEN).map(([k, v]) => [k, v.sub])), vera: VERA.sub, viktor: VIKTOR.sub };
export const sub = (wer) => SUB[wer];
export const KLE = "josan:zwilling_eins_1223";

export async function welt() {
  const db = await weltAufbauen();
  for (const k of [VERA, VIKTOR]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, k.email, k.drole, k.name]);
  }
  return db;
}
export const schalter = (db, karte) => db.query(
  "insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || $1::jsonb", [JSON.stringify(karte)]);

export async function alsKonto(db, wer, fn) {
  const claims = wer ? { sub: SUB[wer], role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
export const rpcAls = (db, wer) => (name, args = {}) => alsKonto(db, wer, () => db.query(
  `select public.${name}(${Object.keys(args).map((k, i) => `${k} => $${i + 1}`).join(", ")}) r`,
  Object.entries(args).map(([k, v]) => (v !== null && typeof v === "object" && !["p_an", "p_ids"].includes(k) ? JSON.stringify(v) : v)))).then((x) => x.rows[0].r, (e) => { const f = new Error(e.message); f.code = e.code; throw f; });
export const code = (p) => p.then(() => "ok", (e) => e.code);
/** Les cloches vivantes d'un compte. */
export const glocken = async (db, wer, typ) => (await db.query(
  "select quelle_id, titel, text, ziel, daten from public.notifications where empfaenger_id = $1 and typ = $2 and zurueckgezogen_am is null order by created_at", [SUB[wer], typ])).rows;
export const sqlDatei = (p) => readFileSync(p, "utf8");
