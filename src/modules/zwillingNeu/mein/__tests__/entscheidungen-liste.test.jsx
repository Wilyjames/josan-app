// Z3 · 23.12.2026 — « Entscheidungen » dans « Mein digitaler Zwilling » : la liste neuve, jamais le formulaire « Dossier mit Optionen speichern ».
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { ZNE_CSS } from "../../entscheidung/stil.js";
import { Fall } from "../../entscheidung/Entscheidungen.jsx";

const TOR = fs.readFileSync("src/modules/zwillingNeu/mein/MeinZwillingTor.jsx", "utf8");
describe("Entscheidungen dans Mein digitaler Zwilling", () => {
  it("monte la même liste que l'écran « Entscheidungen », avec le droit d'aujourd'hui, sans l'ancien formulaire", () => {
    expect(TOR).toContain('hatRecht("ansicht.entscheidungen", profil) ? <EntscheidungenNeu profil={profil} /> : null'); expect(TOR).not.toMatch(/EntscheidungAnlegen|entscheidungDazu/);
  });
  it("une ligne fermée dit jusqu'à quand, quoi et ce qui se passe sinon", () => {
    const e = { id: "x", titel: "Musterstadt Gbf: 1 Schicht ohne Person", bis: { text: "bis morgen, 07:00 Uhr" }, frist: "bis morgen, 07:00 Uhr", antworten: { kurz: "8 Std. in Gefahr" }, profilName: "Einsatzleitung", wege: [], sucht: true, ziele: [], folge: { text: "Im Wochenplan steht keine Person." } };
    const html = r(h(Fall, { e, auf: false, onAuf: () => {}, onNehmen: () => null, onZiel: () => {} }));
    expect(html).toContain("Sonst: Im Wochenplan steht keine Person."); expect(html).toContain("Musterstadt Gbf: 1 Schicht ohne Person"); expect(ZNE_CSS).toContain("flex:0 1 auto;min-width:0");
  });
});
