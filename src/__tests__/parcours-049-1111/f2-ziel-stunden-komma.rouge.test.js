// ROUGE VOULU : Stammdaten › Parameter « Ziel-Stunden/Woche » avale « 37,5 » (champ type=number : la virgule allemande est perdue, la valeur revient en silence) — à verdir par la correction dans src/legacy/App.jsx:18973 (type="text", inputMode="decimal" gardé)
// ============================================================
//  PARCOURS 049 (Verwaltung · Stammdaten), 11.11.2026, Chromium de-DE 1366×768.
//  Gestes : champ « Ziel-Stunden/Woche (Auslastung) » = 40 ; taper « 37,5 »
//  → pendant la frappe le champ montre « 375 » (la virgule est mangée par
//  <input type=number>) ; à la sortie `zielStundenNormal` refuse 375 (> 168)
//  et remet 40 : AUCUN mot, la saisie est perdue. « 37.5 » (point) passe.
//  La normalisation, elle, sait lire la virgule (stammSchirm.js:45) : c'est le
//  type du champ qui la jette avant. Même famille que AUD-D10-301 (ZahlFeld).
//  Le composant StammTextFeld n'est pas exporté : le banc lit donc la ligne
//  du champ (type) ET applique la règle de nettoyage du HTML (WHATWG, « value
//  sanitization » de type=number : une valeur qui n'est pas un « valid
//  floating-point number » devient vide) — « 37,5 » n'en est pas un.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zielStundenNormal } from "../../modules/stammdaten/stammSchirm.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8").split("\n");
const zeile = APP.find((l) => l.includes('tt("Ziel-Stunden/Woche (Auslastung)")')) || "";
const typ = (/StammTextFeld[^>]*?\btype="([a-z]+)"/.exec(zeile) || [])[1] || "text";
/** Ce que le navigateur garde de la saisie selon le type (HTML, value sanitization). */
const FLOTTANT = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/;
const nachBrowser = (t, roh) => (t === "number" ? (FLOTTANT.test(roh) ? roh : "") : roh);

describe("P049-F2 · « 37,5 » Ziel-Stunden ne se perd pas", () => {
  it("la normalisation accepte la virgule (déjà vrai)", () => {
    expect(zielStundenNormal(40)("37,5")).toBe(37.5);
  });

  it("le champ tel que l'écran le rend garde « 37,5 » jusqu'à la normalisation", () => {
    expect(zeile, "ligne du champ introuvable dans App.jsx").not.toBe("");
    const gelesen = nachBrowser(typ, "37,5");
    expect(zielStundenNormal(40)(gelesen), `type="${typ}" : la saisie « 37,5 » arrive comme « ${gelesen} »`).toBe(37.5);
  });
});
