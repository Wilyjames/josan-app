// ============================================================
//  AUDIT PAIE (06.11.2026) · volet DROITS — le Vorschuss accordé, qui le fait tomber ?
//  Règle (20261027040785, Inhaber §6.17 ①) : un Vorschuss ne se décide (accorder,
//  refuser, reprendre la décision) que par GF et Lohn. Un Vorschuss ACCORDÉ
//  (genehmigt) est une dette du MA, retenue sur le salaire du 15 (LohnabzuegeTab).
//  BANC ROUGE tant que : ① le MA fait passer SON Vorschuss genehmigt → entfallen
//  (il disparaît de la liste « abzuziehen » du Lohn) ; ② une Dispo sans droit Lohn
//  (einsatzleiter) le marque « abgezogen » sans retenue .
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, eigenAendern } from "../../../../__tests__/w4/_ma-schreiben.js";

const K = "state:sonstige_antraege";
const V = { id: "v-anna-1", mitarbeiterId: "anna-a", name: "Anna Arndt", typ: "vorschuss", status: "genehmigt",
  betrag: 500, createdAt: "2026-10-03T08:00:00Z", genehmigtVon: "Lohnbüro" };
let db;
const zustand = async () => (await lesen(db, K)).value.antraege.find((a) => a.id === V.id);
const neuSetzen = () => setzen(db, K, { antraege: [{ ...V }], checkins: [] });

beforeAll(async () => { db = await baseAufbauen(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT droits · Vorschuss genehmigt", () => {
  it("① le MA ne fait pas tomber son propre Vorschuss ACCORDÉ (genehmigt → entfallen)", async () => {
    await neuSetzen();
    const r = await eigenAendern(db, "anna", K, (s) => ({ ...s,
      antraege: s.antraege.map((a) => (a.id === V.id ? { ...a, status: "entfallen", entfallenGrund: "egal" } : a)) }));
    expect((await zustand()).status, `écriture ${JSON.stringify(r)}`).toBe("genehmigt");
  }, 120000);

  it("② l'Einsatzleiter (sans droit Lohn) ne marque pas le Vorschuss « abgezogen »", async () => {
    await neuSetzen();
    const r = await aendern(db, "dispo", K, (s) => ({ ...s,
      antraege: s.antraege.map((a) => (a.id === V.id ? { ...a, status: "abgezogen" } : a)) }));
    expect((await zustand()).status, `écriture ${JSON.stringify(r)}`).toBe("genehmigt");
  }, 120000);

  // ③ (montant d'un Vorschuss accordé changé par l'EL) : VERT au 06.11 — la part projetée garde le montant serveur ; retiré.
});
