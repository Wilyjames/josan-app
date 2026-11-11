// ROUGE VOULU (A.u-prep2) jusqu'à la pose de PATCHS-APPJSX/P049-F2.md par le porteur d'App.jsx.
// P049-F2 — Stammdaten › Parameter « Ziel-Stunden/Woche (Auslastung) » : « 37,5 » se perdait
// (<input type=number> jette la virgule allemande avant `zielStundenNormal`, qui sait pourtant la lire).
// Repris du banc du parcours 049 ; lit la vraie ligne d'App.jsx (UPREP2_APP = la version jugée).
import { describe, it, expect } from "vitest";
import { zeile } from "./_app.js";
import { zielStundenNormal } from "../../modules/stammdaten/stammSchirm.js";

const feld = zeile('tt("Ziel-Stunden/Woche (Auslastung)")');
const typ = (/StammTextFeld[^>]*?\btype="([a-z]+)"/.exec(feld) || [])[1] || "text";
// HTML (WHATWG, « value sanitization » de type=number) : ce qui n'est pas un flottant valide devient vide.
const FLOTTANT = /^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/;
const nachBrowser = (t, roh) => (t === "number" ? (FLOTTANT.test(roh) ? roh : "") : roh);

describe("u-prep2 · P049-F2 — « 37,5 » Ziel-Stunden ne se perd pas", () => {
  it("le champ tel que l'écran le rend garde « 37,5 » jusqu'à la normalisation", () => {
    expect(zielStundenNormal(40)(nachBrowser(typ, "37,5")), `type="${typ}"`).toBe(37.5);
  });
  it("le clavier décimal du téléphone reste demandé", () => {
    expect(feld).toContain('inputMode="decimal"');
    expect(feld).toContain("normalisieren={zielStundenNormal(sd.zielStunden)}");
  });
  it("témoin : « 37.5 » et « 40 » passent, une saisie illisible rend la valeur d'avant", () => {
    expect(zielStundenNormal(40)(nachBrowser(typ, "37.5"))).toBe(37.5);
    expect(zielStundenNormal(40)(nachBrowser(typ, "40"))).toBe(40);
    expect(zielStundenNormal(40)(nachBrowser(typ, "abc"))).toBe(40);
  });
});
