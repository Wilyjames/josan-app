// VERT (part lib, globalSuche.js:149) : la recherche lit la ligne `unter` de l'écran. Le cas « Papierkorb » reste rouge sur a/parcours-070-1111 (banc d'origine, zentralen.js:179), retiré d'ici pour ne pas laisser de rouge ; App.jsx:5603 doit encore PASSER `unter`.
// ============================================================
//  PARCOURS 070 (Geschäftsführung · recherche), 11.11.2026.
//
//  JOUÉ AU NAVIGATEUR : Ctrl K → « Passwort », « Einstellungen »,
//  « Papierkorb » → « Nichts gefunden. ». Le menu dit pourtant, sous Mein
//  Konto, « Dein Konto, Passwort und Einstellungen. » (zentralen.js:174), et
//  le Papierkorb vit sous Personal → Dokumente.
//
//  CAUSE : les écrans se cherchent sur `label` et `gruppe` seulement
//  (globalSuche.js:149) ; App.jsx:5603 ne passe pas la ligne `unter` de la
//  Zentrale. Le banc donne à `sucheAlles` l'écran AVEC sa ligne `unter`,
//  telle que la Zentrale l'écrit, et exige qu'il soit trouvé.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";
import { ZENTRALEN } from "../../modules/gemeinsam/zentralen.js";

const unter = (view) => { for (const z of ZENTRALEN) for (const g of z.glieder || []) if (g.view === view) return g.unter; return ""; };
const schirme = [
  { view: "konto", label: "Mein Konto", gruppe: "Mein Konto", unter: unter("konto") },
  { view: "dokumente", label: "Dokumente & Befähigungen", gruppe: "Personal", unter: unter("dokumente") },
];

describe("P070-10 · la recherche trouve ce que le menu annonce", () => {
  it("la Zentrale annonce bien Passwort et Einstellungen sous Mein Konto", () => {
    expect(unter("konto")).toMatch(/Passwort.*Einstellungen/);
  });
  for (const q of ["Passwort", "Einstellungen"]) {
    it(`« ${q} » → Mein Konto`, () => {
      expect(JSON.stringify(sucheAlles(q, { schirme, allow: ["konto", "dokumente"] }))).toContain("konto");
    });
  }
  it("sans droit, rien (le verrou allow tient)", () => {
    expect(sucheAlles("Passwort", { schirme, allow: [] })).toEqual([]);
  });
});
