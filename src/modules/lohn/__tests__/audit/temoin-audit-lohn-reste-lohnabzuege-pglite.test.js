// ============================================================
//  AUDIT PAIE (06.11.2026) · volet RESTE ① — state:fuelreq.lohnabzuege (domaine
//  lohn_abzuege = master, chefin, lohn ; et kraftstoff pour la clé entière).
//  Question : un profil SANS droit Lohn (EL, TL, Verwaltung, LNB, Fuhrpark, QM,
//  Statistiker, PM) peut-il, par REST ou par sa part, confirmer, changer,
//  effacer ou poser une retenue sur le Lohn d'un MA ?
//  Chaque cas attend le REFUS (la valeur serveur inchangée). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, upsert, aendern as restAendern, eigenAendern } from "../../../../__tests__/w4/_ma-schreiben.js";
import { r32Base } from "../../../../__tests__/w4/_r32.js";

const K = "state:fuelreq";
const LA = { id: "la-1", maId: "anna-a", maName: "Anna Arndt", betrag: 60, monat: "2026-10", grund: "Tankbeleg-Differenz", status: "vorgeschlagen" };
const LB = { id: "la-2", maId: "bert-b", maName: "Bert Brandt", betrag: 40, monat: "2026-10", grund: "Rückzahlung Kraftstoff", status: "bestaetigt", ausgleichId: "bw-9" };
const FUEL = () => ({ anfragen: [], transaktionen: [], belege: [], chats: [], konten: {}, rueckzahlungen: [], belegverluste: [],
  bewegungen: [{ id: "bw-1", maId: "anna-a", betrag: -60, grund: "tankbeleg_differenz" }, { id: "bw-9", maId: "bert-b", betrag: 40, grund: "lohnabzug" }],
  lohnabzuege: [{ ...LA }, { ...LB }] });
const aendern = async (db, wer, key, fn) => { const r = await restAendern(db, wer, key, fn); return r.code === "0ROWS" ? eigenAendern(db, wer, key, fn) : r; };
const G = {
  bestaetigen: (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => (l.id === "la-1" ? { ...l, status: "bestaetigt", bestaetigtVon: "x" } : l)) }),
  betragAendern: (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => (l.id === "la-2" ? { ...l, betrag: 999 } : l)) }),
  stornieren: (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => (l.id === "la-2" ? { ...l, status: "storniert" } : l)) }),
  loeschen: (s) => ({ ...s, lohnabzuege: s.lohnabzuege.filter((l) => l.id !== "la-2") }),
  neu: (s) => ({ ...s, lohnabzuege: [...(s.lohnabzuege || []), { id: "la-boese", maId: "bert-b", betrag: 500, monat: "2026-10", status: "bestaetigt" }] }),
};
const WER = ["einsatzleiter", "teamleiter", "verwaltung", "lnb", "fuhrpark", "qm", "statistiker", "projektmanager", "anna"];
let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT reste ① · retenues Kraftstoff sur le Lohn, écrites sans droit Lohn", () => {
  for (const wer of WER) for (const g of Object.keys(G)) {
    it(`${wer} · ${g} → refusé`, async () => {
      await setzen(db, K, FUEL());
      const r = await aendern(db, wer, K, G[g]);
      const nach = (await lesen(db, K)).value.lohnabzuege;
      expect(nach, `${wer} ${g} : ${JSON.stringify(r)}`).toEqual(FUEL().lohnabzuege);
    }, 120000);
  }
  it("témoin : lohn confirme (geste réel) → passe", async () => {
    await setzen(db, K, FUEL());
    const r = await aendern(db, "lohn", K, G.bestaetigen);
    expect(r.ok, JSON.stringify(r)).toBe(true);
  }, 120000);
  it("Ganz-Ersetzen par EL/TL → refusé", async () => {
    for (const wer of ["einsatzleiter", "teamleiter"]) {
      await setzen(db, K, FUEL());
      await upsert(db, wer, K, { ...FUEL(), lohnabzuege: [] });
      expect((await lesen(db, K)).value.lohnabzuege.length, wer).toBe(2);
    }
  }, 120000);
});
