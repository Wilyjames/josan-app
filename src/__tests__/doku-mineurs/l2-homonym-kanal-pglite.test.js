// doku-mineurs · réserve L-2 (C.aud-doku, « FIN audit dokumente ») — LAUF 4, 07.11.2026.
// Les vues MA de ln-l123 (20261107192600 : state:sakrakanal, state:lnanfragen) reconnaissent
// la MA par l'id OU par le nom (app_state_ma_ich). Un message adressé NOMMÉMENT par id à une
// HOMONYME (autre id, même nom) était donc servi aussi à Anna. Règle : une cible qui porte
// une id se juge par l'id seule ; le nom ne sert que si la cible n'a pas d'id.
// Données inventées. PGlite + toutes les migrations (helper w4/_ma-schreiben.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, eigenLesen } from "../w4/_ma-schreiben.js";

let db;
const msg = (id, extra) => ({ id, text: id, vonName: "Rita LNB", vonRolle: "lnb", ts: "2026-10-20T08:00:00Z", gelesenVon: [], ...extra });

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "state:sakrakanal", { messages: [
    msg("k-alle"),
    msg("k-anna", { an: { id: "anna-a", name: "Anna Arndt" } }),
    msg("k-anna-name", { anListe: [{ name: "anna  arndt" }] }),
    msg("k-homonym", { an: { id: "anna-z", name: "Anna Arndt" } }),
    msg("k-homonym-liste", { anListe: [{ id: "anna-z", name: "Anna Arndt" }, { id: "carl-c", name: "Carl" }] }),
    msg("k-von-homonym", { vonName: "Anna Arndt", vonId: "anna-z", vonRolle: "sakra", an: { id: "rita", name: "Rita LNB" } }),
    msg("k-von-anna", { vonName: "Anna Arndt", vonId: "anna-a", vonRolle: "sakra", an: { id: "rita", name: "Rita LNB" } }),
    msg("k-von-anna-name", { vonName: "Anna Arndt", vonRolle: "sakra", an: { id: "rita", name: "Rita LNB" } }),
  ] });
  await setzen(db, "state:lnanfragen", [
    { id: "a-anna", key: "KW43|0|box", titel: "A-ANNA", empfaenger: [{ id: "anna-a", name: "Anna Arndt" }], status: "offen" },
    { id: "a-anna-name", key: "KW43|0|box2", titel: "A-ANNA-NAME", empfaenger: [{ name: "Anna Arndt" }], status: "offen" },
    { id: "a-homonym", key: "KW43|2|box", titel: "A-HOMONYM", empfaenger: [{ id: "anna-z", name: "Anna Arndt" }], status: "offen" },
  ]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("L-2 (réserve) · l'homonyme ne lit pas ce qui est adressé par id à l'autre", () => {
  it("canal : Anna ne reçoit ni le message à l'id de l'homonyme, ni celui qu'elle a envoyé", async () => {
    const ids = (await eigenLesen(db, "anna", "state:sakrakanal")).value.messages.map((m) => m.id);
    expect(ids).toEqual(["k-alle", "k-anna", "k-anna-name", "k-von-anna", "k-von-anna-name"]);
  });
  it("Anfragen : Anna ne reçoit pas la réclamation adressée à l'id de l'homonyme", async () => {
    const ids = (await eigenLesen(db, "anna", "state:lnanfragen")).value.map((a) => a.id);
    expect(ids).toEqual(["a-anna", "a-anna-name"]);
  });
  it("témoin : Bert, sans lien, ne lit que le message à tous", async () => {
    const ids = (await eigenLesen(db, "bert", "state:sakrakanal")).value.messages.map((m) => m.id);
    expect(ids).toEqual(["k-alle"]);
  });
});
