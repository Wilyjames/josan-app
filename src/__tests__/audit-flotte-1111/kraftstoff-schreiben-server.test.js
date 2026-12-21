// AUDIT-1111 Flotte — FAUTES W-01 à W-04 (écritures Kraftstoff, côté serveur, pglite, toutes migrations).
// Cas et personnes inventés. Rouge sur la prod 32i @c15b37dde7.
// M2.chef-serveur-2 (11.11, wagon m2/zero-flotte-1111) : W-04 (20261111429400, read_from["kraftstoff.beleg_geldfelder_fest"])
//      et W-03 (20261111429410, read_from["kraftstoff.ma_doppel_lesen"]) se jouent Schalter EIN (AUS = le rouge, bancs
//      zero-flotte-1111/w04-*, w03-*) ; W-01 (20261111429430) sous read_from["lohn.abzug_folgemonat"] (EIN ; AUS =
//      refus d'aujourd'hui, cas « W-01 AUS ») ; W-02 (20261111429440) sans Schalter.
// W-01 (chef-serveur-2) : P053-1 « Abzug auf Folgemonat buchen » — le client (kraftstoff/repository.js
//      lohnabzugBestaetigen + lohn/abzugFolgeMonat.js) porte la retenue du mois clos vers le mois suivant ;
//      le trigger 20261107152900 (d6) refuse et nomme le MAUVAIS mois (« Monat 2026-11 ist abgeschlossen »).
// W-02 (chef-serveur-2 / M2) : Postfach, profil du seul domaine `dateien` (ex. fuhrpark) : la trace du
//      refus Doppelbeleg (doppelVersuche, repository.js doppelVersuchMerken) est refusée → aucune cloche,
//      le Leitstand ne voit rien ; la libération (doppelFreigaben) ne peut pas être consommée.
// W-03 (chef-serveur-2) : la vue du Mitarbeiter sur state:fuelreq n'a pas doppelFreigaben : une libération
//      du Leitstand n'arrive jamais au MA (doppelTor la cherche dans S.doppelFreigaben).
// W-04 (chef-serveur-2) : le MA réécrit verbuchtDifferenz / betragAusgezahlt de son propre Beleg ; la Prüfung
//      (repository.js belegPruefen : delta = neu - b.verbuchtDifferenz) efface alors sa dette.
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, eigenLesen, eigenAendern, U } from "../w4/_ma-schreiben.js";

let db;
const LEER = () => ({ anfragen: [], transaktionen: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], belegverluste: [], lohnabzuege: [], belege: [], doppelVersuche: [], doppelFreigaben: [] });

beforeAll(async () => {
  db = await baseAufbauen();
  let i = 70;
  for (const d of ["fuhrpark", "lohn"]) {
    const id = `00000000-0000-4000-8000-0000000a7f${i++}`; U[d] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}-audit@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${d}-audit@test`, d]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });
const schalterEin = async (k) => {
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.query(`update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'`, [k]);
};

it("W-01 : retenue proposée en 2026-10 (clos) → confirmée sur 2026-11 (ouvert) est acceptée", async () => {
  const lz = { id: "l1", maId: "anna-a", betrag: 12.4, monat: "2026-10", status: "vorgeschlagen", grund: "tankbeleg_differenz" };
  await setzen(db, "state:fuelreq", { ...LEER(), lohnabzuege: [lz] });
  await setzen(db, "state:monatsabschluss", { "2026-10": { status: "geschlossen" } });
  await schalterEin("lohn.abzug_folgemonat");
  const r = await aendern(db, "lohn", "state:fuelreq", (s) => ({ ...s,
    lohnabzuege: [{ ...lz, status: "bestaetigt", monat: "2026-11", bestaetigtAm: "2026-11-11T10:00:00Z", ausgleichId: "bw-l1" }],
    bewegungen: [{ id: "bw-l1", maId: "anna-a", betrag: 12.4, grund: "lohnabzug", refId: "l1" }] }));
  await db.query(`update public.app_config set value = value - 'lohn.abzug_folgemonat' where key = 'read_from'`);
  await setzen(db, "state:monatsabschluss", {});
  expect(r.message || "ok").toBe("ok");
});

it("W-01 AUS (Schalter lohn.abzug_folgemonat absent) : le report reste refusé comme aujourd'hui — aucune retenue automatique", async () => {
  const lz = { id: "l1", maId: "anna-a", betrag: 12.4, monat: "2026-10", status: "vorgeschlagen", grund: "tankbeleg_differenz" };
  await setzen(db, "state:fuelreq", { ...LEER(), lohnabzuege: [lz] });
  await setzen(db, "state:monatsabschluss", { "2026-10": { status: "geschlossen" } });
  const r = await aendern(db, "lohn", "state:fuelreq", (s) => ({ ...s,
    lohnabzuege: [{ ...lz, status: "bestaetigt", monat: "2026-11", bestaetigtAm: "2026-11-11T10:00:00Z", ausgleichId: "bw-l1" }],
    bewegungen: [{ id: "bw-l1", maId: "anna-a", betrag: 12.4, grund: "lohnabzug", refId: "l1" }] }));
  await setzen(db, "state:monatsabschluss", {});
  expect(r.code).toBe("42501");
  expect(r.message).toContain("Monat 2026-10 ist abgeschlossen");
  expect((await lesen(db, "state:fuelreq")).value.lohnabzuege[0].status).toBe("vorgeschlagen");
});

it("W-02 : profil `dateien` (fuhrpark) — la trace du Doppelbeleg refusé s'écrit", async () => {
  await setzen(db, "state:fuelreq", { ...LEER(), belege: [{ id: "bl-d", direkt: true, quelle: "postfach", dateiId: "f2", dateienSha256: ["abc"], belegBetrag: 50, status: "eingereicht" }] });
  const r = await aendern(db, "fuhrpark", "state:fuelreq", (s) => ({ ...s,
    doppelVersuche: [{ id: "dv:sha:abc:bl-d", schluessel: "sha:abc", gegenBelegId: "bl-d", status: "offen", transaktionId: null, weg: "postfach" }] }));
  expect(r.message || "ok").toBe("ok");
});

it("W-03 : la vue du Mitarbeiter porte doppelFreigaben (libération du Leitstand)", async () => {
  await schalterEin("kraftstoff.ma_doppel_lesen");
  await setzen(db, "state:fuelreq", { ...LEER(),
    anfragen: [{ id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "angenommen", betragFreigegeben: 50 }],
    transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }],
    doppelFreigaben: [{ id: "fr1", schluessel: "tx:tx-a", transaktionId: "tx-a", gegenBelegId: "bl-b", verbrauchtVon: null }] });
  const v = await eigenLesen(db, "anna", "state:fuelreq");
  expect(Object.keys(v.value)).toContain("doppelFreigaben");
});

it("W-04 : le Mitarbeiter ne peut pas réécrire verbuchtDifferenz / betragAusgezahlt de son Beleg", async () => {
  await schalterEin("kraftstoff.beleg_geldfelder_fest");
  await setzen(db, "state:fuelreq", { ...LEER(),
    anfragen: [{ id: "an-a", maId: "anna-a", name: "Anna Arndt", status: "beleg_erhalten", betragFreigegeben: 50 }],
    transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }],
    belege: [{ id: "bl-a", transaktionId: "tx-a", status: "eingereicht", dateiId: "f1", dateien: ["f1"], belegBetrag: 30, betragGesendet: 50, betragAusgezahlt: 50, verbuchtDifferenz: -20 }],
    bewegungen: [{ id: "bw-1", maId: "anna-a", betrag: -20, grund: "tankbeleg_differenz", refId: "bl-a" }] });
  await eigenAendern(db, "anna", "state:fuelreq", (s) => ({ ...s,
    belege: s.belege.map((b) => (b.id === "bl-a" ? { ...b, verbuchtDifferenz: -40, betragAusgezahlt: 70 } : b)) }));
  const nach = (await lesen(db, "state:fuelreq")).value.belege.find((b) => b.id === "bl-a");
  expect([nach.verbuchtDifferenz, nach.betragAusgezahlt]).toEqual([-20, 50]);
});
