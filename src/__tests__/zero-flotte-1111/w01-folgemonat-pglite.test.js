// ============================================================
//  M2.chef-serveur-2 11.11.2026 — AUDIT-1111 Flotte W-01 (P053-1, partie serveur),
//  Migration 20261111429430 (sans Schalter). La Lohnbuchhaltung (drole lohn) confirme
//  une retenue proposée sur un mois clos en la portant sur le mois suivant, comme
//  kraftstoff/repository.js lohnabzugBestaetigen (:1921-1955) après abzugFolgeMonat.js.
//  PGlite, toutes les migrations. DATEN ERFUNDEN.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";
import { auswegAusMonatsRefus } from "../../modules/lohn/abzugFolgeMonat.js";

const K = "state:fuelreq";
let db;
const LZ = { id: "l1", maId: "anna-a", maName: "Anna Arndt", betrag: 12.4, monat: "2026-10", status: "vorgeschlagen", grund: "tankbeleg_differenz" };
const START = (lz = LZ) => ({ anfragen: [], transaktionen: [], belege: [], konten: {}, chats: [], rueckzahlungen: [], belegverluste: [],
  doppelVersuche: [], doppelFreigaben: [], lohnabzuege: [lz],
  bewegungen: [{ id: "bw-0", maId: "anna-a", betrag: -12.4, grund: "tankbeleg_differenz", refId: "bl-x" }] });
const zu = (...monate) => setzen(db, "state:monatsabschluss", Object.fromEntries(monate.map((m) => [m, { status: "geschlossen" }])));
/** L'écriture du client (lohnabzugBestaetigen) avec `ueber` sur la retenue. */
const bestaetigen = (ueber = {}) => aendern(db, "lohn", K, (s) => {
  const neu = { ...s.lohnabzuege[0], status: "bestaetigt", monat: "2026-11", bestaetigtVon: "Lea Lohn", bestaetigtAm: "2026-11-11T10:00:00Z", ausgleichId: "bw-l1", ...ueber };
  return { ...s, lohnabzuege: [neu], bewegungen: [...s.bewegungen, { id: "bw-l1", maId: neu.maId, betrag: neu.betrag, grund: "lohnabzug", refId: "l1" }] };
});

beforeAll(async () => {
  db = await baseAufbauen();
  U.lohn = "00000000-0000-4000-8000-0000000a7f92";
  await db.query("insert into auth.users (id, email) values ($1, 'lohn-w01@test')", [U.lohn]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'lohn-w01@test', 'disposition', 'lohn')", [U.lohn]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

it("« auf Folgemonat buchen » : 2026-10 clos → confirmée sur 2026-11 ouvert — acceptée (avant : refus « Monat 2026-11 »)", async () => {
  await setzen(db, K, START()); await zu("2026-10");
  expect(await bestaetigen()).toEqual({ ok: true });
  const l = (await lesen(db, K)).value.lohnabzuege[0];
  expect([l.status, l.monat, l.betrag]).toEqual(["bestaetigt", "2026-11", 12.4]);
});

it("plafonnée à la dette (gekuerzt) et reportée plus loin (2026-12, verschobenVon) — acceptées", async () => {
  await setzen(db, K, START()); await zu("2026-10");
  expect(await bestaetigen({ betrag: 8, gekuerzt: 12.4 })).toEqual({ ok: true });
  await setzen(db, K, START()); await zu("2026-10");
  expect(await bestaetigen({ monat: "2026-12", verschobenVon: "2026-11" })).toEqual({ ok: true });
});

it("le refus nomme le mois CLOS ; le client en tire le bon mois suivant", async () => {
  const faelle = [
    [{ betrag: 20 }, ["2026-10"], "2026-10"],                          // montant plus haut
    [{ status: "vorgeschlagen" }, ["2026-10"], "2026-10"],             // déplacée sans confirmer
    [{ maId: "bert-b" }, ["2026-10"], null],                           // autre MA (déjà refusé par la part lohn_abzuege)
    [{ monat: "2026-09" }, ["2026-10"], "2026-10"],                    // vers un mois plus ancien
    [{}, ["2026-10", "2026-11"], "2026-11"],                           // le mois suivant aussi clos
  ];
  for (const [ueber, monate, genannt] of faelle) {
    await setzen(db, K, START()); await zu(...monate);
    const r = await bestaetigen(ueber);
    expect(r.code).toBe("42501");
    if (genannt) expect(r.message).toContain(`Monat ${genannt} ist abgeschlossen`);
    expect((await lesen(db, K)).value.lohnabzuege[0].status).toBe("vorgeschlagen");
  }
  await setzen(db, K, START()); await zu("2026-10", "2026-11");
  expect(auswegAusMonatsRefus((await bestaetigen()).message)).toEqual({ zu: "2026-11", folge: "2026-12" });
});

it("témoins inchangés : confirmation dans un mois ouvert passe ; retenue déjà confirmée d'un mois clos ne bouge pas ; retenue NOUVELLE sur un mois clos refusée", async () => {
  await setzen(db, K, START({ ...LZ, monat: "2026-11" })); await zu("2026-10");
  expect(await bestaetigen()).toEqual({ ok: true });
  await setzen(db, K, START({ ...LZ, status: "bestaetigt" })); await zu("2026-10");
  const r = await bestaetigen({ status: "bestaetigt" });
  expect(r.message).toContain("Monat 2026-10 ist abgeschlossen");
  await setzen(db, K, START()); await zu("2026-10");
  const n = await aendern(db, "lohn", K, (s) => ({ ...s, lohnabzuege: [...s.lohnabzuege, { ...LZ, id: "l2" }] }));
  expect(n.ok).toBe(false);
  await zu();
});
