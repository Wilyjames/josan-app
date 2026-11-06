// AUDIT (lecture seule, 06.11.2026) — Schwarzes Brett : un Aushang adressé à
// la seule Disposition (zielgruppe ["dispo"]) arrive-t-il chez un compte
// Mitarbeiter par la porte REST ? Toutes migrations jouées. Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000ab001";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const STORE = { items: [
  { id: "an-alle", titel: "Sommerfest", zielgruppe: "alle", ts: "2026-11-01T08:00:00Z" },
  { id: "an-buero", titel: "Intern: Abmahnung Anna Muster vorbereiten", text: "nur Büro", zielgruppe: ["dispo"], ts: "2026-11-02T08:00:00Z" },
] };
const LES = { "an-buero": { "d:eva@test.invalid": "2026-11-02T09:00:00Z" }, "an-alle": { "ma-2": "2026-11-01T09:00:00Z" } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await q("insert into auth.users (id, email) values ($1, 'ma1@audit.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@audit.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  await q("insert into public.app_state (key, value, version) values ('state:anschlaege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(STORE)]);
  await q("insert into public.app_state (key, value, version) values ('state:anschlag_lesungen', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(LES)]);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT Brett · Zielgruppe à la lecture REST", () => {
  it("témoin : la garde de lecture MA est armée (lesen_scharf)", async () => {
    expect((await q("select lesen_scharf from public.app_state_ma_schalter limit 1"))[0].lesen_scharf).toBe(true);
  });
  it("Z1 le compte Mitarbeiter ne reçoit pas l'Aushang adressé à la seule Disposition", async () => {
    const rows = await als(MA1, () => q("select value from public.app_state where key = 'state:anschlaege'"));
    const ids = rows.length ? JSON.parse(rows[0].value).items.map((a) => a.id) : [];
    expect(ids).not.toContain("an-buero");
  });
  it("Z2 le compte Mitarbeiter ne lit pas les signatures (adresses e-mail du bureau) des autres", async () => {
    const rows = await als(MA1, () => q("select value from public.app_state where key = 'state:anschlag_lesungen'"));
    const v = rows.length ? JSON.parse(rows[0].value) : {};
    expect(JSON.stringify(v)).not.toContain("eva@test.invalid");
  });
});
