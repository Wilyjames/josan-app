// ============================================================
//  BA-05 · BLOQUANT TERRAIN W-03 (M2.audit-flotte …nj8b) — LE SECOND
//  TANKBELEG LIBÉRÉ PAR LE LEITSTAND ARRIVE AU MITARBEITER.
//  La règle d'écriture du MA (20261027120000) prévoit qu'il CONSOMME la
//  libération de SA transaction (doppelFreigaben.verbrauchtVon) et garde la
//  trace de SON refus (doppelVersuche, nouveau seulement) ; mais sa VUE
//  (app_state_eigen_spec, 20261027040100) n'avait ni l'une ni l'autre : le
//  client (repository.js doppelTor) ne trouvait jamais la libération →
//  « bereits eingereicht » à chaque essai, et la trace était avalée.
//  Migration 20261111418410 : les deux parties entrent dans la vue, limitées
//  aux transactions du MA (même verweis que `belege`). Cas inventés.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, eigenLesen, eigenAendern } from "./_ma-schreiben.js";

let db;
const LEER = () => ({ anfragen: [], transaktionen: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], belegverluste: [], lohnabzuege: [], belege: [], doppelVersuche: [], doppelFreigaben: [] });
const WELT = () => ({ ...LEER(),
  anfragen: [{ id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "angenommen", betragFreigegeben: 50 },
    { id: "an-x", maId: "bert-b", name: "Bert Beispiel", status: "angenommen", betragFreigegeben: 40 }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }, { id: "tx-x", anfrageId: "an-x", betrag: 40 }],
  doppelFreigaben: [{ id: "fr1", schluessel: "tx:tx-a", transaktionId: "tx-a", gegenBelegId: "bl-b", verbrauchtVon: null },
    { id: "fr2", schluessel: "tx:tx-x", transaktionId: "tx-x", gegenBelegId: "bl-c", verbrauchtVon: null }],
  doppelVersuche: [{ id: "dv:x", schluessel: "sha:zz", gegenBelegId: "bl-c", transaktionId: "tx-x", status: "offen" }] });

beforeAll(async () => { db = await baseAufbauen(); }, 600000);
afterAll(async () => { if (db) await db.close(); });

it("W-03 : la vue du Mitarbeiter porte la libération de SA transaction, pas celle d'un autre", async () => {
  await setzen(db, "state:fuelreq", WELT());
  const v = (await eigenLesen(db, "anna", "state:fuelreq")).value;
  expect((v.doppelFreigaben || []).map((f) => f.id)).toEqual(["fr1"]);
  expect((v.doppelVersuche || []).map((f) => f.id)).toEqual([]);
});

it("W-03 : il consomme la libération, et la trace de SON refus s'écrit", async () => {
  await setzen(db, "state:fuelreq", WELT());
  await eigenAendern(db, "anna", "state:fuelreq", (s) => ({ ...s,
    doppelFreigaben: (s.doppelFreigaben || []).map((f) => (f.id === "fr1" ? { ...f, verbrauchtVon: "bl-neu", verbrauchtAm: "2026-11-11T10:00:00Z" } : f)),
    doppelVersuche: [...(s.doppelVersuche || []), { id: "dv:a", schluessel: "sha:aa", gegenBelegId: "bl-b", transaktionId: "tx-a", status: "offen" }] }));
  const nach = (await lesen(db, "state:fuelreq")).value;
  expect(nach.doppelFreigaben.find((f) => f.id === "fr1").verbrauchtVon).toBe("bl-neu");
  expect(nach.doppelFreigaben.find((f) => f.id === "fr2").verbrauchtVon).toBeNull();
  expect(nach.doppelVersuche.map((d) => d.id).sort()).toEqual(["dv:a", "dv:x"]);
});

it("garde : il ne consomme pas la libération d'un autre", async () => {
  await setzen(db, "state:fuelreq", WELT());
  await eigenAendern(db, "anna", "state:fuelreq", (s) => ({ ...s,
    doppelFreigaben: [...(s.doppelFreigaben || []), { id: "fr2", schluessel: "tx:tx-x", transaktionId: "tx-x", gegenBelegId: "bl-c", verbrauchtVon: "bl-vol" }] })).catch(() => null);
  const nach = (await lesen(db, "state:fuelreq")).value;
  expect(nach.doppelFreigaben.find((f) => f.id === "fr2").verbrauchtVon).toBeNull();
});
