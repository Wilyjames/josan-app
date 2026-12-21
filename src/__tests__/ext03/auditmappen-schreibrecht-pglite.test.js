// ============================================================
//  EXT-03 · 28.10.2026 — LA CLÉ DES AUDIT-MAPPEN ENTRE DANS LA MATRICE
//  (migration 20261030030100_ext03_auditmappen_in_der_schreibmatrix.sql).
//
//  MESURÉ : state:auditmappen n'avait AUCUNE ligne dans
//  app_state_schreibmatrix. La matrice se taisait, la clé retombait sur la
//  règle de lecture : les quinze profils Dispo — Lohn, Fuhrpark, Unterkunft…
//  — pouvaient vider ou réécrire les Mappen du Qualitätsmanager. Le domaine
//  existe pourtant (roles.js `audit_mappe` : master, chefin, qm ; le
//  catalogue des droits le porte depuis 20261028030000).
//  Ici : chaque profil, deux gestes (vider, réécrire une Mappe) ; seuls les
//  porteurs de `schreiben.audit_mappe` passent. Puis le ROUGE sans la migration.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { setzen, lesen, aendern, upsert } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";
import { schreibRollen } from "../../lib/roles.js";

const MIGRATION = "20261030030100_ext03_auditmappen_in_der_schreibmatrix.sql";
const M = () => [{ id: "AM-20261028-0001", titel: "DB-Audit", version: 2, versionen: [{ version: 1, von: "Q. M." }] }];
const HALTEN = ["master", "chefin", "qm"];

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("state:auditmappen — seul le domaine audit_mappe écrit", () => {
  it("la liste du code et celle du serveur sont la même", async () => {
    expect(schreibRollen("audit_mappe", null).sort()).toEqual([...HALTEN].sort());
  });
  for (const p of PROFILE) {
    const soll = HALTEN.includes(p);
    it(`${p} → ${soll ? "écrit" : "refusé"}`, async () => {
      await setzen(db, "state:auditmappen", M());
      const leeren = await upsert(db, p, "state:auditmappen", []);
      if (!soll) {
        abgewiesen(leeren, p);
        expect((await lesen(db, "state:auditmappen")).value).toEqual(M());
        abgewiesen(await aendern(db, p, "state:auditmappen", (l) => l.map((m) => ({ ...m, titel: "x" }))), p);
        expect((await lesen(db, "state:auditmappen")).value).toEqual(M());
        return;
      }
      ok(leeren, p);
      await setzen(db, "state:auditmappen", M());
      ok(await aendern(db, p, "state:auditmappen", (l) => l.map((m) => ({ ...m, titel: "neu" }))), p);
      expect((await lesen(db, "state:auditmappen")).value[0].titel).toBe("neu");
    });
  }
  it("le Mitarbeiter ne l'écrit pas", async () => {
    await setzen(db, "state:auditmappen", M());
    abgewiesen(await upsert(db, "anna", "state:auditmappen", []), "anna");
  });
  it("rejouable", async () => {
    const q = "select * from public.app_state_schreibmatrix where grundschluessel = 'state:auditmappen' order by bereich";
    const vor = (await db.query(q)).rows;
    await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8")));
    expect((await db.query(q)).rows).toEqual(vor);
    expect(vor.map((r) => r.bereich)).toEqual(["audit_mappe"]);
  });
});

describe("ROUGE sans la migration", () => {
  it("sans 20261030030100, la Lohnbuchhaltung vide les Audit-Mappen", async () => {
    // S1 (03.11.2026) : avec 20261103180290 (EIN), une clé sans ligne de matrice est refusée au Dispo de toute
    // façon — le rouge se montre interrupteur S1 éteint (ce que la ligne de matrice protège seule).
    const roh = await r32Base({ ohne: [MIGRATION, "20261103180290_s1_schalter_ein.sql"] });
    try {
      await setzen(roh, "state:auditmappen", M());
      ok(await upsert(roh, "lohn", "state:auditmappen", []), "lohn");
      expect((await lesen(roh, "state:auditmappen")).value).toEqual([]);
    } finally { await roh.close(); }
  }, 300000);
});
