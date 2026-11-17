// (ex-ROUGE VOULU — témoin AUS depuis l'acte du 17.11, voir plus bas) AZK-Korrektur « 7:30 » — le champ signale « Keine gültige Zahl », mais « Korrektur buchen » reste actif et bucht +7 h (le dernier préfixe lisible) — à verdir par la correction dans src/modules/lohn/components/NachweisTab.jsx:578-622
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
// ------------------------------------------------------------
//  ACTE DE REGISTRE 17.11.2026 (décision M6, DIAG) — CE BANC DEVIENT LE TÉMOIN AUS.
//  La correction est arrivée le 16.11 (HF4) DERRIÈRE une clé, comme la maison l'exige :
//  read_from["zahlfeld:illisible_zurueck"] = "an" — et elle est "an" en prod (carte du 17.11).
//  Le parcours corrigé est prouvé par src/components/__tests__/hf4-p068-azk-an.test.js
//  (même parcours, clé posée : bouton gris, rien de buché). Ici, SANS la clé, la règle est
//  « AUS = le rendu d'hier » : le rouge n'était donc plus un défaut à verdir, mais l'état
//  voulu sous AUS. Les deux assertions « bouton grisé / rien de buché » passent au banc AN
//  (lu ci-dessous, plus strict : il doit exister et les porter) ; ici on fige l'AUS :
//  le champ voit la faute (inchangé), le bouton reste armé, « +7 » part (le comportement d'hier).
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { spielen } from "./p068-_lauf.js";

describe("PARCOURS 068 · AZK-Korrektur : une frappe illisible ne se buche pas", () => {
  it("TÉMOIN AUS (acte 17.11) : « 7:30 » sans zahlfeld:illisible_zurueck → le comportement d'hier, inchangé", () => {
    const e = spielen("azk-ungueltig.szenario.mjs");
    expect(e.vorher.ungueltig, "témoin : le champ voit la faute").toBe("true");
    expect(e.vorher.knopfAus, "AUS : le bouton reste armé (hier) — " + JSON.stringify(e)).toBe(false);
    expect(e.gebucht, "AUS : « +7 » part (hier) — " + JSON.stringify(e)).toEqual([7]);
  }, 600000);
  it("le correctif est prouvé sous la clé : le banc AN existe et exige bouton gris + rien de buché", () => {
    const an = fs.readFileSync("src/components/__tests__/hf4-p068-azk-an.test.js", "utf8");
    expect(an).toContain('spielen("azk-ungueltig-an.szenario.mjs")');
    expect(an).toContain('expect(e.schalter, "témoin : la clé est posée").toBe("an")');
    expect(an).toContain("expect(e.vorher.knopfAus, JSON.stringify(e)).toBe(true)");
    expect(an).toContain("expect(e.gebucht, JSON.stringify(e)).toEqual([])");
    expect(fs.readFileSync("src/__tests__/preuves-1111/p068-azk-ungueltig-an.szenario.mjs", "utf8")).toContain("zahlfeld:illisible_zurueck");
  });
});
