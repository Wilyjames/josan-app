// u-app1-d (11.11) — P049-F2, repris de l'ancienne a/u-app1-1111 @2d45e51239 (non fondu) : « Ziel-Stunden/Woche »
// perdait « 37,5 » (type=number jette la virgule avant zielStundenNormal). Attendu : champ texte décimal.
// Rouge sur la prod c074bf6fbd. (F-080-6, même commit : déjà couvert en prod par P060-F5.)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zielStundenNormal } from "../../modules/stammdaten/stammSchirm.js";
import { quelle } from "../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle().split("\n");
const z = APP.filter((l) => l.includes('{tt("Ziel-Stunden/Woche (Auslastung)")}<StammTextFeld'));

describe("u-app1-d · P049-F2 — Ziel-Stunden lit la virgule", () => {
  it("le champ n'est plus type=number ; « 37,5 » arrive entier au normaliseur", () => {
    expect(z).toHaveLength(1);
    const feld = z[0].slice(z[0].indexOf("<StammTextFeld"));
    expect(feld).not.toMatch(/type="number"/);
    expect(feld).toMatch(/type="text" inputMode="decimal"/);
    expect(feld).toContain("normalisieren={zielStundenNormal(sd.zielStunden)}");
    expect(zielStundenNormal(40)("37,5")).toBe(zielStundenNormal(40)("37.5"));
  });
});
