// ============================================================
//  24.11.2026 — migration 20261124170000 : la garde unique de la PIN dans sd_fiche_ablegen (forme ma11/x3i8).
//  Les trois bancs demandés par M3 (7vo0) :
//   ① sans config.write : PIN null, absente ou différente → la PIN de la ligne reste, marquée « portée » ;
//      une ligne neuve naît sans PIN ;
//   ② avec config.write : on change ou on retire la PIN ;
//   ③ sans session (service_role) : comportement d'avant, inchangé.
//  Plus : ④ le chemin stammdaten_buero_zeilen_nachziehen (relevé par CTRL 2zyv) est couvert ; ⑤ l'inverse.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "supabase/migrations/20261124170000_sd_fiche_ablegen_pin_garde.sql";
const INV = "supabase/rollback/20261124170000_sd_fiche_ablegen_pin_garde_inverse.sql";
const U = (n) => `00000000-0000-4000-8000-0000000c5${String(n).padStart(3, "0")}`;
const LOHN = U(1), MASTER = U(2);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** sd_fiche_ablegen appelé sous une session (claims posés) — comme depuis une fonction security definer. */
async function unter(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : ""]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const ablegen = (sub, fiche) => unter(sub, () => q("select public.sd_fiche_ablegen($1::jsonb, 'app') id", [JSON.stringify(fiche)]));
const zeile = async (ref) => (await q("select pin, getragene_felder g from public.mitarbeiter where source_key = $1", [ref]))[0];
const F = (id, extra = {}) => ({ id, name: "Test " + id, tel: "T", funktionen: ["sakra"], ...extra });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < "20261124170000")) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  for (const [id, d] of [[LOHN, "lohn"], [MASTER, "master"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, d + "@garde.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, d + "@garde.test", d]);
  }
  for (const id of ["g-1", "g-2", "g-3", "g-4", "g-5"]) await ablegen(null, F(id, { pin: "1234" }));
  await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261124170000 · garde unique de la PIN dans sd_fiche_ablegen", () => {
  it("① sans config.write : null, absente ou différente → la PIN reste, marquée portée ; une ligne neuve naît sans PIN", async () => {
    for (const extra of [{}, { pin: null }, { pin: "9999" }]) {
      await ablegen(LOHN, F("g-1", { vertrag: "voll", ...extra }));
      const z = await zeile("g-1");
      expect(z.pin, JSON.stringify(extra)).toBe("1234");
      expect(z.g, JSON.stringify(extra)).toContain("pin");
    }
    await ablegen(LOHN, F("g-neu", { pin: "7777" }));
    expect((await zeile("g-neu")).pin).toBeNull();
  });
  it("② avec config.write : on change, puis on retire la PIN", async () => {
    await ablegen(MASTER, F("g-2", { pin: "5555" }));
    expect((await zeile("g-2")).pin).toBe("5555");
    await ablegen(MASTER, F("g-2"));
    expect((await zeile("g-2")).pin).toBeNull();
  });
  it("③ sans session (service_role) : comportement d'avant — la fiche sans PIN retire la PIN", async () => {
    await ablegen(null, F("g-3"));
    expect((await zeile("g-3")).pin).toBeNull();
    await ablegen(null, F("g-3", { pin: "4242" }));
    expect((await zeile("g-3")).pin).toBe("4242");
  });
  it("④ stammdaten_buero_zeilen_nachziehen (lohn.write) : un bloc sans PIN ne l'efface plus", async () => {
    await q(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [F("g-4", { einsatzbereich: "buero" })] })]);
    await q("update public.mitarbeiter set weitere = coalesce(weitere, '{}'::jsonb) || '{\"einsatzbereich\":\"buero\"}' where source_key = 'g-4'");
    await unter(LOHN, () => q("select public.stammdaten_buero_zeilen_nachziehen(array['g-4']) r"));
    expect((await zeile("g-4")).pin).toBe("1234");
  });
  it("⑤ l'inverse remet le corps d'avant (sans config.write, la fiche sans PIN la retire de nouveau)", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(INV, "utf8")));
    await ablegen(LOHN, F("g-5"));
    expect((await zeile("g-5")).pin).toBeNull();
    await db.exec(__anwenden(() => fs.readFileSync(MIG, "utf8")));
  });
  it("⑥ nit M3 (20261124180000) : sans config.write, un scalaire rend null au lieu de lever", async () => {
    await db.exec(__anwenden(() => fs.readFileSync("supabase/migrations/20261124180000_sd_fiche_ablegen_pin_garde_nit.sql", "utf8")));
    const r = await unter(LOHN, () => q("select public.sd_fiche_ablegen('42'::jsonb, 'app') id"));
    expect(r[0].id).toBeNull();
    await ablegen(LOHN, F("g-1", { pin: "9999" }));
    expect((await zeile("g-1")).pin).toBe("1234");
  });
});
