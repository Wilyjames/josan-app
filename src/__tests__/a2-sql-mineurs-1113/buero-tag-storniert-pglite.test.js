// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-11 (B3) : buero_tag_nicht_doppelt ignore
//  une Schicht STORNIERT. Migration 20261113432800_a2m_buero_tag_storniert.sql.
//  ① Schicht storniert, Zuweisung bestätigt : le jour d'Urlaub au bureau passe (rouge avant) ;
//  ② Schicht geplant : refus 23514 comme avant ; ③ ausfall_bezahlt : refus comme avant
//    (non tranché par l'audit, inchangé) ; ④ rejouable. DONNÉES INVENTÉES, PGlite locale.
//  Rouge sans la migration : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, code } from "../droits-fuites/_basis.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432800_a2m_buero_tag_storniert.sql";
const ROT = process.env.M_ROT === "1";
let db, ma;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
const schicht = async (datum, status) => {
  const b = (await eins("insert into public.baustellen (name) values ($1) returning id", [`BS-A2M ${datum} erfunden`])).id;
  const s = (await eins("insert into public.schichten (baustelle_id, datum, status) values ($1, $2, $3) returning id", [b, datum, status])).id;
  await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id, status) values ($1, $2, 'bestaetigt')", [s, ma]);
};
const urlaub = (datum) => db.query("insert into public.buero_zeiten (mitarbeiter_ref, mitarbeiter_id, datum, stunden, kategorie) values ('ma-a2m-b3', $1, $2, 8, 'urlaub')", [ma, datum]);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await basisAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ④ rejouable
  ma = (await eins("insert into public.mitarbeiter (name) values ('MA-A2M erfunden') returning id")).id;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("B3 — un jour d'absence et une Schicht annulée", () => {
  it("① Schicht storniert : l'Urlaub du même jour passe", async () => {
    await schicht("2026-10-14", "storniert");
    expect(await code(urlaub("2026-10-14"))).toBe("ok");
  });
  it("② Schicht geplant : refus 23514, comme avant", async () => {
    await schicht("2026-10-15", "geplant");
    expect(await code(urlaub("2026-10-15"))).toBe("23514");
  });
  it("③ ausfall_bezahlt : refus, comme avant (non tranché, inchangé)", async () => {
    await schicht("2026-10-16", "ausfall_bezahlt");
    expect(await code(urlaub("2026-10-16"))).toBe("23514");
  });
});
