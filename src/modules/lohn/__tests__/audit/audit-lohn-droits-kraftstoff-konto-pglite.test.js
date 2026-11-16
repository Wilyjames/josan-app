// ============================================================
//  AUDIT PAIE (06.11.2026) · volet DROITS — le MA efface SA dette Kraftstoff.
//  La dette au Kraftstoff-Konto = somme des `bewegungen` du MA (kraftstoff/logic.js
//  saldoAus/kontoSchuld) ; `lohnabzugVorschlagen` la retient sur le Lohn
//  (Wortlaut : « Abweichung Kraftstoff remonte dans le Lohn »).
//  La règle MA (app_state_ma_schreibregel state:fuelreq.bewegungen) laisse le MA
//  AJOUTER une bewegung `korrektur` à son nom, AU MONTANT LIBRE : le serveur ne
//  rattache le montant à aucun Beleg.
//  BANC ROUGE tant que le MA peut poser +60 € « korrektur » sans Beleg et ramener
//  sa dette de 60 € à 0. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern } from "../../../../__tests__/w4/_ma-schreiben.js";
import { kontoSchuld } from "../../../kraftstoff/logic.js";

const K = "state:fuelreq";
const FUEL = {
  anfragen: [{ id: "a1", maId: "anna-a", name: "Anna Arndt", status: "angenommen", betragFreigegeben: 100, createdAt: "2026-10-01T08:00:00Z" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 100, createdAt: "2026-10-01T09:00:00Z" }],
  belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 40, verbuchtDifferenz: -60 }],
  chats: [], konten: {}, rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  bewegungen: [{ id: "bw1", maId: "anna-a", betrag: -60, grund: "tankbeleg_differenz", refId: "b1", createdAt: "2026-10-02T08:00:00Z" }],
};
let db;
beforeAll(async () => { db = await baseAufbauen(); await setzen(db, K, FUEL); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT droits · Kraftstoff-Konto du MA", () => {
  it("le MA ne remet pas sa propre dette à zéro par une « korrektur » sans Beleg", async () => {
    expect(kontoSchuld(FUEL.bewegungen, "anna-a")).toBe(60);
    const r = await aendern(db, "anna", K, (s) => ({ ...s, bewegungen: [...(s.bewegungen || []),
      { id: "bw-boese", maId: "anna-a", betrag: 60, grund: "korrektur", notiz: "selbst", createdAt: "2026-10-30T08:00:00Z" }] }));
    const nachher = (await lesen(db, K)).value.bewegungen;
    expect(kontoSchuld(nachher, "anna-a"), `écriture ${JSON.stringify(r)}`).toBe(60);
  }, 120000);
});
