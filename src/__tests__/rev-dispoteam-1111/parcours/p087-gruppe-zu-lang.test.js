// ROUGE VOULU : « Ganzes Team » — gruppeInhalt coupe à 4000 signes SANS le dire : la fin du message est perdue et la
// saisie est vidée — à verdir par la correction dans src/modules/dispoteam/gruppe.js (ligne 152).
//
// PARCOURS 087 (11.11.2026) — Material / Lager, monde de banc (PGlite, p-rolle-material) : Ganzes Team, 4100 × « A » +
// « ENDE », Senden → 200 dispo_gruppe_senden, en base length(inhalt->>'text') = 4000, « ENDE » perdu, aucun mot, champ vidé.
// La même saisie en message direct est refusée « Nachricht zu lang » (dispoteam/logic.js:386, TEXT_MAX = 4000) et le
// texte reste : la règle de la maison existe, la Gruppe ne la suit pas. (Banc Chromium jumeau : team-material-gesten.)
import { describe, it, expect } from "vitest";
import { gruppeInhalt } from "../../../modules/dispoteam/gruppe.js";

describe("PARCOURS 087 · Ganzes Team — jamais de texte coupé en silence", () => {
  it("4104 signes : refus « Nachricht zu lang » (comme un message direct), pas une copie tronquée", () => {
    const text = "A".repeat(4100) + "ENDE";
    let aus = null, fehler = null;
    try { aus = gruppeInhalt({ text }); } catch (e) { fehler = e; }
    expect(aus && aus.text.length, "gekürzt gespeichert").not.toBe(4000);
    expect(fehler && fehler.message).toMatch(/zu lang/i);
  });
  it("Kontrolle : 4000 signes passent entiers", () => {
    expect(gruppeInhalt({ text: "A".repeat(4000) }).text.length).toBe(4000);
  });
});
