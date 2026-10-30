// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 04-1 : `meine_dokumente()` (migration
//  20261031123100), joué sur PGlite avec TOUTES les migrations.
//   ① le MA lit SES documents actifs, avec dateiId/fname de la Personalakte ;
//   ② jamais ceux d'un autre, jamais un document effacé, jamais la notiz ;
//   ③ un compte sans fiche : zéro ligne ; anon : pas d'exécution.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U_ANNA = "00000000-0000-4000-8000-0000000a0401";
const U_OHNE = "00000000-0000-4000-8000-0000000a0402";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(uid, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: uid, role: rolle, user_role: "mitarbeiter", user_roles: ["mitarbeiter"] })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const anna = (await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('ma-anna', 'Anna Probe', '{SIPO}') returning id`))[0].id;
  await q(`insert into public.mitarbeiter (source_key, name, funktionen) values ('ma-bernd', 'Bernd Probe', '{SIPO}')`);
  for (const [id, mu] of [[U_ANNA, anna], [U_OHNE, null]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, id + "@test"]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_uuid) values ($1, $2, 'mitarbeiter', 'mitarbeiter', $3)", [id, id + "@test", mu]);
  }
  const vw = { dokumentTypen: [{ id: "t-v", name: "Arbeitsvertrag", kategorie: "vertrag" }, { id: "t-s", name: "Sehtest", ausNachweis: true }],
    maDokumente: [
      { id: "d1", mitarbeiterId: "ma-anna", typId: "t-v", ausgestelltAm: "2026-01-01" },
      { id: "d2", mitarbeiterId: "ma-anna", typId: "t-s", ablaufAm: "2027-03-01" },
      { id: "d3", mitarbeiterId: "ma-bernd", typId: "t-v" },
      { id: "d4", mitarbeiterId: "ma-anna", typId: "t-v", deletedAt: "2026-02-01T00:00:00Z" },
    ] };
  const akte = { dokumente: { d1: { dateiId: "f1", fname: "Vertrag.pdf", notiz: "GEHEIM" }, d3: { dateiId: "f3" }, d4: { dateiId: "f4" } }, medizinischZugriffe: [] };
  await q("insert into public.app_state (key, value) values ('state:verwaltung', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(vw)]);
  await q("insert into public.app_state (key, value) values ('state:personalakte', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(akte)]);
}, 240000);

describe("meine_dokumente() — die schmale Tür", () => {
  it("① eigene aktive Dokumente, mit Datei aus der Personalakte", async () => {
    const r = await als(U_ANNA, () => q("select * from public.meine_dokumente() order by id"));
    expect(r.map((x) => x.id)).toEqual(["d1", "d2"]);
    expect(r[0]).toMatchObject({ name: "Arbeitsvertrag", kategorie: "vertrag", datei_id: "f1", fname: "Vertrag.pdf", ausgestellt: "2026-01-01" });
    expect(r[1]).toMatchObject({ name: "Sehtest", ablauf: "2027-03-01", datei_id: null });
  });
  it("② nie fremde, nie gelöschte, nie die Notiz", async () => {
    const r = await als(U_ANNA, () => q("select * from public.meine_dokumente()"));
    expect(JSON.stringify(r)).not.toMatch(/d3|d4|f3|f4|GEHEIM/);
  });
  it("③ Konto ohne Akte: keine Zeile; anon: kein Aufruf", async () => {
    expect(await als(U_OHNE, () => q("select * from public.meine_dokumente()"))).toEqual([]);
    await expect(als(U_ANNA, () => q("select * from public.meine_dokumente()"), "anon")).rejects.toThrow(/permission denied/i);
  });
});
