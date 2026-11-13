// ============================================================
//  M2.a2-sql (13.11.2026) — AUDIT MÉTIER SQL, BANC ROUGE (aucune correction).
//  FAUTE-A2-sql-03 : buero_monat_offen (trg_10 de buero_zeiten) ne juge que
//    NEW.datum. Une ligne d'un mois Büro CLOS se sort par UPDATE vers un mois
//    ouvert : ses heures quittent un mois clos sans réouverture.
//  FAUTE-A2-sql-04 : buero_freigabe_frei (trg_11) ne juge que NEW.datum et
//    NEW.mitarbeiter_ref. Une ligne d'un salaire LIBÉRÉ se déplace (autre mois
//    ou autre salarié) sans « Freigabe zurücknehmen ».
//  Exigence : le client juge l'ANCIEN et le NOUVEAU mois
//    (src/modules/lohn/buero.js:412-420, « MÊME VERROU, LES DEUX MOIS (S24/S40) »).
//  Attendu (le juste) : 23514. Rouge aujourd'hui : l'UPDATE passe.
//  DONNÉES INVENTÉES. PGlite locale seulement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

let db;
async function zeile(ref, datum) {
  await db.exec("select set_config('josan.intern', 'on', false)");
  const r = await db.query("insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden, kategorie) values ($1, $2, 8, 'arbeit') returning id", [ref, datum]);
  await db.exec("select set_config('josan.intern', '', false)");
  return r.rows[0].id;
}
const datumVon = async (id) => (await db.query("select datum::text d, mitarbeiter_ref r from public.buero_zeiten where id = $1", [id])).rows[0];

describe("A2-sql Büro : le verrou juge aussi l'ancien mois", () => {
  beforeAll(async () => {
    db = await basisAufbauen();
    await db.query("insert into public.buero_monatsabschluss (monat, status, schnappschuss) values ('2026-10', 'geschlossen', '{\"erfunden\": true}'::jsonb)");
    await db.query("insert into public.lohn_freigaben (monat, mitarbeiter_ref, status) values ('2026-09', 'ma-a2-erfunden', 'freigegeben')");
  }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("témoin (vert) : écrire DANS le mois clos est refusé (23514)", async () => {
    const id = await zeile("ma-a2-erfunden", "2026-10-05");
    expect(await code(als(db, "lohn", () => db.query("update public.buero_zeiten set stunden = 9 where id = $1", [id])))).toBe("23514");
  });

  it("FAUTE-A2-sql-03 : sortir une ligne du mois Büro clos (2026-10 → 2026-11) est refusé", async () => {
    const id = await zeile("ma-a2-erfunden", "2026-10-06");
    const c = await code(als(db, "lohn", () => db.query("update public.buero_zeiten set datum = '2026-11-03' where id = $1", [id])));
    expect({ c, ...(await datumVon(id)) }).toEqual({ c: "23514", d: "2026-10-06", r: "ma-a2-erfunden" });
  });

  it("FAUTE-A2-sql-04 : déplacer une ligne d'un salaire libéré (autre mois, autre salarié) est refusé", async () => {
    const a = await zeile("ma-a2-erfunden", "2026-09-10");
    const ca = await code(als(db, "lohn", () => db.query("update public.buero_zeiten set datum = '2026-11-10' where id = $1", [a])));
    const b = await zeile("ma-a2-erfunden", "2026-09-11");
    const cb = await code(als(db, "lohn", () => db.query("update public.buero_zeiten set mitarbeiter_ref = 'ma-a2-autre' where id = $1", [b])));
    expect({ ca, cb }).toEqual({ ca: "23514", cb: "23514" });
  });
});
