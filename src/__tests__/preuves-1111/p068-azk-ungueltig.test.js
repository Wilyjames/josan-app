// ROUGE VOULU : AZK-Korrektur « 7:30 » — le champ signale « Keine gültige Zahl », mais « Korrektur buchen » reste actif et bucht +7 h (le dernier préfixe lisible) — à verdir par la correction dans src/modules/lohn/components/NachweisTab.jsx:578-622
// ============================================================
//  PARCOURS 068 (11.11.2026) — Geschäftsführung (chefin), zone Lohn.
//  Geste réel (build local, monde de banc) : Lohn (automatisch) › Nachweis ›
//  Bertil Bornemann › AZK-Korrektur (Hand) › Stunden « 7:30 », Grund, buchen.
//  Obtenu : le champ montre « 7 » + « Keine gültige Zahl … — Wert unverändert »,
//  le bouton reste armé, la ligne « +7 » part au compte, au Verlauf et à la
//  cloche du Mitarbeiter. Attendu : rien n'est buché tant que la frappe est
//  illisible (le bouton est grisé AVEC son motif, comme AUD-D11-406 le veut
//  pour ZahlFeld : `onGueltig`).
//  Cause : AzkKorrekturPanel garde `stunden` = dernier préfixe lisible émis par
//  ZahlFeld (« 7 » de « 7:30 ») et n'écoute pas `onGueltig`.
// ============================================================
import { describe, it, expect } from "vitest";
import { spielen } from "./p068-_lauf.js";

describe("PARCOURS 068 · AZK-Korrektur : une frappe illisible ne se buche pas", () => {
  it("« 7:30 » → bouton grisé, aucune ligne au compte", () => {
    const e = spielen("azk-ungueltig.szenario.mjs");
    expect(e.vorher.ungueltig, "témoin : le champ voit la faute").toBe("true");
    expect(e.vorher.knopfAus, JSON.stringify(e)).toBe(true);
    expect(e.gebucht, JSON.stringify(e)).toEqual([]);
  }, 600000);
});
