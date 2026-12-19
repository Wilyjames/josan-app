// ============================================================
//  HOTFIX 24.11.2026 — migration 20261124150000 : la PIN d'une fiche ne se change que sous config.write.
//  Mesuré en prod : stammdaten_fichen_lesen rend pin = NULL hors config.write, sd_fiche_ablegen écrit
//  pin = excluded.pin ; une fiche écrite par la Verwaltung (ou le Lohn par l'union de ses profils) EFFAÇAIT la
//  PIN. ① avant la migration : la PIN tombe (le rouge mesuré) ; ② après : elle reste, et une PIN envoyée par
//  un profil sans config.write ne passe pas ; ③ sous config.write rien ne change ; ④ les autres champs
//  (datevPersonalnr dans `weitere`) s'écrivent ; ⑤ l'inverse remet le corps d'avant. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "supabase/migrations/20261124150000_fiche_pin_nur_config_write.sql";
const INV = "supabase/rollback/20261124150000_fiche_pin_nur_config_write_inverse.sql";
const U = (n) => `00000000-0000-4000-8000-0000000c4${String(n).padStart(3, "0")}`;
const VERW = U(1), MASTER = U(2);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const lesen = async (ref) => (await q("select pin, weitere from public.mitarbeiter where source_key = $1", [ref]))[0];
const version = async (ref) => Number((await q("select fiche_version from public.mitarbeiter where source_key = $1", [ref]))[0].fiche_version);
const schreiben = async (sub, fiche) => {
  const v = await version(fiche.id);
  return als(sub, () => q("select public.stammdaten_fiche_schreiben($1::jsonb) r", [JSON.stringify([{ fiche, version: v }])]));
};
const FICHE = (id, extra = {}) => ({ id, name: "Test " + id, tel: "T", funktionen: ["sakra"], vertrag: "voll", ...extra });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < "20261124150000")) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  for (const [id, d] of [[VERW, "verwaltung"], [MASTER, "master"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@pin.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, d + "@pin.test", d]);
  }
  for (const id of ["pin-a", "pin-b", "pin-c"]) await q("select public.sd_fiche_ablegen($1::jsonb, 'test')", [JSON.stringify(FICHE(id, { pin: "1234" }))]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261124150000 · la PIN ne se change que sous config.write", () => {
  it("① avant : une fiche de la Verwaltung (sans PIN, comme la lit stammdaten_fichen_lesen) efface la PIN", async () => {
    expect((await lesen("pin-a")).pin).toBe("1234");
    await schreiben(VERW, FICHE("pin-a", { datevPersonalnr: "4711" }));
    expect((await lesen("pin-a")).pin).toBeNull();
  });
  it("② après : la PIN reste ; une PIN envoyée par la Verwaltung ne passe pas", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
    await schreiben(VERW, FICHE("pin-b", { datevPersonalnr: "4712" }));
    expect((await lesen("pin-b")).pin).toBe("1234");
    await schreiben(VERW, FICHE("pin-b", { datevPersonalnr: "4712", pin: "9999" }));
    expect((await lesen("pin-b")).pin).toBe("1234");
  });
  it("③ sous config.write rien ne change : la PIN envoyée s'écrit", async () => {
    await schreiben(MASTER, FICHE("pin-c", { pin: "5555" }));
    expect((await lesen("pin-c")).pin).toBe("5555");
  });
  it("④ les autres champs s'écrivent : datevPersonalnr dans weitere", async () => {
    expect((await lesen("pin-b")).weitere).toMatchObject({ datevPersonalnr: "4712" });
  });
  it("⑤ l'inverse remet le corps d'avant (la PIN de la fiche s'écrit telle quelle)", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    await schreiben(VERW, FICHE("pin-c", { datevPersonalnr: "1" }));
    expect((await lesen("pin-c")).pin).toBeNull();
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
  });
});
