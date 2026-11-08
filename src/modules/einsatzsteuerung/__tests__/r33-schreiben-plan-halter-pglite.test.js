// ============================================================
//  R3.3 Einsatzsteuerung — WER HAELT `schreiben.plan`? (Messung, PGlite)
//
//  Koordinator-Entscheid (Etappe 3) : kein neues Recht. « Plan senden »
//  haengt an `schreiben.plan` — aber nur, wenn dessen Halter in ALLEN drei
//  Quellen genau master / chefin / einsatzleiter sind:
//   ① die Datenbank (alle Migrationen + Saat, `public.role_permissions`),
//   ② der Katalog-Standard (lib/rechteKatalog.js),
//   ③ der Client-Standard (lib/roles.js, `schreibRollen("plan")`).
//  Dieser Banc haelt die Halter fest ; aendert sich eine Quelle, wird er rot
//  und der Knopf muss neu bedacht werden.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { standardRollen } from "../../../lib/rechteKatalog.js";
import { schreibRollen } from "../../../lib/roles.js";
import { DROLE_ZU_ROLLE } from "../../../lib/rechteSpeicher.js";

const ERWARTET = ["master", "chefin", "einsatzleiter"];
const messung = {};

beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  messung.db = (await db.query("select rolle::text as r from public.role_permissions where permission = 'schreiben.plan' order by 1"))
    .rows.map((x) => x.r);
  await db.close();
}, 240000);

describe("R3.3 · Halter von schreiben.plan (Messung)", () => {
  it("① Datenbank (Migrationen + Saat)", () => {
    const erwartetDb = ERWARTET.map((d) => DROLE_ZU_ROLLE[d] || d).sort();
    expect(messung.db).toEqual(erwartetDb);
  });
  it("② Katalog-Standard", () => {
    expect([...standardRollen("schreiben.plan")].sort()).toEqual([...ERWARTET].sort());
  });
  it("③ Client-Standard (roles.js)", () => {
    expect([...schreibRollen("plan")].sort()).toEqual([...ERWARTET].sort());
  });
});
