// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-036 — divergenz_marken et
//  ln_ablehnungsgruende lisibles par la seule Dispo
//  (migration 20261104120300_audit_b_lesen_nur_dispo.sql).
//
//  Schalter e22_14 scharf (comme Staging et Prod le 04.11.2026) : le MA et un
//  compte sans profil Dispo lisent 0 ligne ; la Dispo (einsatzleiter, chefin)
//  lit tout ; les tables gardées ouvertes (fahrzeuge, app_config) ne
//  changent pas. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const U = {
  einsatzleiter: "00000000-0000-4000-8000-0000000b4001",
  chefin: "00000000-0000-4000-8000-0000000b4002",
  ma: "00000000-0000-4000-8000-0000000b4003",
  ohneprofil: "00000000-0000-4000-8000-0000000b4004",
};
async function zaehlen(sub, t) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return (await q(`select count(*)::int n from public.${t}`))[0].n;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@b4.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Probe Anna')", [id, drole + "@b4.test"]);
    else if (drole !== "ohneprofil") await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "@b4.test", drole]);
  }
  await q("insert into public.divergenz_marken (geste, wer, grund) values ('manuell', 'Probe', 'Bank')");
  await q("insert into public.fahrzeuge (kennzeichen) values ('B-PROBE 1')");
  await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e22_14'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-036 · deux tables de plus pour la seule Dispo", () => {
  it.each(["divergenz_marken", "ln_ablehnungsgruende"])("%s : Dispo lit, MA et sans profil 0", async (t) => {
    const voll = (await q(`select count(*)::int n from public.${t}`))[0].n;
    expect(voll).toBeGreaterThan(0);
    expect(await zaehlen(U.einsatzleiter, t)).toBe(voll);
    expect(await zaehlen(U.chefin, t)).toBe(voll);
    expect(await zaehlen(U.ma, t)).toBe(0);
    expect(await zaehlen(U.ohneprofil, t)).toBe(0);
  });
  it.each(["fahrzeuge", "app_config", "role_permissions"])("%s reste lisible par le MA (un écran la lit)", async (t) => {
    expect(await zaehlen(U.ma, t)).toBeGreaterThan(0);
  });
});
