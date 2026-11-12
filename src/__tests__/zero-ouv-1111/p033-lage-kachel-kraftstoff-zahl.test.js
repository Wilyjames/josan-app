// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Lage › « Deine Aufgaben » du compte Kraftstoff — la tuile « Kraftstoff-Anfrage offen »
// montre 1 alors que 3 Anfragen attendent (menu « Kraftstoff 4 », onglet « ⛽ Anfragen 3 », en-tête
// « 3 offen ») — à verdir par la correction dans src/lib/smart/startseite.js:46-47 (`startKacheln`).
//
// PARCOURS 033 (Disposition · Kraftstoff) : vu au build local, compte drole « kraftstoff », trois
// Anfragen « eingereicht ». Cause : une source qui n'est qu'un COMPTE (`kraftstoffOffen`,
// `belegeFehlen`, App.jsx:4563) devient UNE Aufgabe « …:gesamt » qui porte `anzahl: 3`
// (entscheidungen.js:1226-1230, kompass.js:360) ; `startKacheln` compte les Aufgaben (+1 chacune)
// et jette `anzahl`. Le Kompass, lui, sait qu'il y en a trois. Monde INVENTÉ.
import { describe, it, expect } from "vitest";
import { kompassFuerProfil } from "../../lib/kompass.js";
import { startKacheln } from "../../lib/smart/startseite.js";

const kachel = (welt, regel) => startKacheln(kompassFuerProfil("kraftstoff", { gelesen: true, ...welt }), 9).find((g) => g.regel === regel);

describe("PARCOURS 033 · Lage — la tuile Kraftstoff dit le vrai nombre", () => {
  it("témoin : le Kompass sait qu'il y a 3 Anfragen offen", () => {
    const k = kompassFuerProfil("kraftstoff", { gelesen: true, kraftstoffOffen: 3 });
    expect(k.aufgaben.find((a) => a.regel === "kraftstoff_offen").anzahl).toBe(3);
  });
  it("ROUGE : 3 Anfragen offen → la tuile « Kraftstoff-Anfrage offen » dit 3", () => {
    expect(kachel({ kraftstoffOffen: 3 }, "kraftstoff_offen").zahl).toBe(3);
  });
  it("ROUGE : 2 Tankbelege fehlen → la tuile « Tankbeleg fehlt » dit 2", () => {
    expect(kachel({ belegeFehlen: 2 }, "beleg_fehlt").zahl).toBe(2);
  });
  it("témoin : 1 Anfrage → 1", () => {
    expect(kachel({ kraftstoffOffen: 1 }, "kraftstoff_offen").zahl).toBe(1);
  });
});
