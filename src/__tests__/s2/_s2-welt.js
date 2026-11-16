// ============================================================
//  LOT S2 (03.11.2026) — DIE WELT DER BÄNKE : alle Migrationen des Depots bis
//  VOR eine gegebene Datei, dann (nach dem « vorher ») der Rest.
//  Dekor, Reihenfolge, Spielen : dieselben wie jede Bank (bugs947/l15).
// ============================================================
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const S2_DATEIEN = migrationsListe().filter((f) => /^20261103180[3-9]\d\d_s2_/.test(f));

/** Baut die Welt bis VOR `praefix` ; rend { db, q, rest } — `rest()` spielt den Rest. */
export async function weltBisVor(praefix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  const i = dateien.findIndex((f) => f.startsWith(praefix));
  if (i < 0) throw new Error(`Migration ${praefix} fehlt`);
  for (const f of dateien.slice(0, i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  // AUD-BACK-G6-030 (04.11.2026) : « der Rest » endet mit der letzten Datei
  // des LOTS S2. Die Lose danach (Audit 04.11 …) ändern Rechte mit Absicht
  // und tragen ihre eigenen Bänke ; das Vorher/Nachher dieser Bank misst S2.
  const letzteS2 = dateien.lastIndexOf(S2_DATEIEN[S2_DATEIEN.length - 1]);
  const restListe = dateien.slice(i, Math.max(i, letzteS2 + 1));
  const rest = async () => { for (const f of restListe) await spielen(db, f); };
  const eine = async (f) => spielen(db, f);
  return { db, q, rest, eine, dateien, i, restListe };
}

/** Als Konto `sub` (authenticated) ; danach zurück zum Eigentümer. */
export async function als(db, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

export const uuid = (n) => `00000000-0000-4000-8000-0000005200${String(n).padStart(2, "0")}`;

/** Ein Konto (auth.users + profiles). */
export async function konto(q, id, { email, role = "disposition", drole = null, mitarbeiter_id = null, aktiv = true } = {}) {
  await q("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, email]);
  await q(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv)
           values ($1, $2, $3, $4, $5, $6)`, [id, email, role, drole, mitarbeiter_id, aktiv]);
}
