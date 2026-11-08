// ============================================================
//  AUDIT PAIE (06.11.2026) · volet DROITS — le mois clos n'est gardé que par le client.
//  Règle (kraftstoff/repository.js#lohnabzugVorschlagen → monatsTor) : une retenue
//  ne se propose pas sur un mois de paie déjà clos (state:monatsabschluss
//  status geschlossen). Côté serveur, aucune garde de app_state ne lit la clôture
//  (seuls buero_zeiten.trg_10_monat_offen, la cascade Baustelle et le Papierkorb
//  du plan la lisent) : la même écriture, envoyée par la porte REST, passe.
//  BANC ROUGE tant que le Kraftstoff-Manager pose une retenue sur 2026-10 clos.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../../../../__tests__/w4/_r32.js";
import { setzen, lesen, aendern } from "../../../../__tests__/w4/_ma-schreiben.js";

const K = "state:fuelreq";
let db;
beforeAll(async () => {
  db = await r32Base();
  await setzen(db, "state:monatsabschluss", { "2026-10": { monat: "2026-10", status: "geschlossen", von: "Lohnbüro", geschlossenAm: "2026-11-02T10:00:00Z" } });
  await setzen(db, K, { anfragen: [], transaktionen: [], belege: [], chats: [], konten: {}, rueckzahlungen: [], belegverluste: [],
    bewegungen: [{ id: "bw1", maId: "anna-a", betrag: -60, grund: "tankbeleg_differenz" }], lohnabzuege: [] });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT droits · Sperre du mois côté serveur", () => {
  it("une retenue Kraftstoff ne s'écrit pas sur un mois de paie clos", async () => {
    const r = await aendern(db, "kraftstoff", K, (s) => ({ ...s, lohnabzuege: [...s.lohnabzuege,
      { id: "la1", maId: "anna-a", maName: "Anna Arndt", betrag: 60, monat: "2026-10", status: "vorgeschlagen", grund: "Tankbeleg-Differenz" }] }));
    const n = (await lesen(db, K)).value.lohnabzuege.filter((l) => l.monat === "2026-10").length;
    expect(n, `écriture ${JSON.stringify(r)}`).toBe(0);
  }, 120000);
});
