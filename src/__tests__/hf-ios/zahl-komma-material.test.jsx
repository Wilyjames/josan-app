// HF-IOS 30.11.2026 — CHAMPS NUMÉRIQUES ET VIRGULE DÉCIMALE (clavier iOS allemand).
// Un `<input type="number">` reçoit « 2,5 » du clavier décimal de-DE d'un iPhone : Safari le juge non numérique et la valeur
// lue devient "" — la Teilannahme d'un article en m / kg / l restait grisée (« Angenommene Menge … angeben ») sans qu'on voie
// pourquoi. MaterialBlattUebergabe (chemin Material, Teilannahme) passe en champ TEXTE + clavier décimal, lu par
// materialUebergabe.teilMenge (virgule ET point). Côté Tank, le Beleg (Betrag, km-Stand) passe déjà par ZahlFeld (texte,
// inputMode decimal, lib/zahlEingabe.js) : gardé ici aussi. Rouge sur la base : le champ était `type="number"`.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import MaterialBlattUebergabe from "../../modules/maB3/MaterialBlattUebergabe.jsx";
import { teilMenge, uebGrund, teilRest } from "../../modules/maB3/materialUebergabe.js";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";

const lies = (rel) => fs.readFileSync(fileURLToPath(new URL("../../" + rel, import.meta.url)), "utf8");
const B = { id: "u1", artikelId: "art-1", menge: 5, baustelle: "BS-014" };
const html = (einheit) => renderToStaticMarkup(<MaterialBlattUebergabe art="teil" b={B} artikel={{ name: "Kabel", einheit }} draussen={5} maName="MA-13" onBestaetigen={() => {}} onClose={() => {}} />);
const feld = (h) => (h.match(/<input[^>]*data-a="teilMenge"[^>]*>/) || [""])[0];

describe("Material · Teilannahme : la quantité se tape avec une virgule sur un iPhone", () => {
  it("champ texte, clavier décimal (m) ou chiffré (Stück) — jamais type=number", () => {
    const m = feld(html("m")), stk = feld(html("Stück"));
    expect(m).toMatch(/type="text"/); expect(m).toMatch(/inputMode="decimal"/); expect(m).not.toMatch(/type="number"/);
    expect(stk).toMatch(/type="text"/); expect(stk).toMatch(/inputMode="numeric"/);
    expect(lies("modules/maB3/MaterialBlattUebergabe.jsx")).not.toMatch(/type="number"/);
  });
  it("« 2,5 » et « 2.5 » se lisent 2,5 ; l'envoi est prêt ; le reste est juste", () => {
    for (const s of ["2,5", "2.5", " 2,5 "]) {
      expect(teilMenge(s)).toBe(2.5);
      expect(uebGrund({ art: "teil", menge: 5, draussen: 5, erhalten: s, grund: "fehlt", zustand: "einsatzbereit", maengel: "", einheit: "m" })).toBe("");
      expect(teilRest(s, 5, 5, "m")).toBe(2.5);
    }
    expect(uebGrund({ art: "teil", menge: 5, draussen: 5, erhalten: "3", grund: "fehlt", zustand: "einsatzbereit", maengel: "", einheit: "Stück" })).toBe("");
    expect(uebGrund({ art: "teil", menge: 5, draussen: 5, erhalten: "2,5", grund: "fehlt", zustand: "einsatzbereit", maengel: "", einheit: "Stück" })).not.toBe("");
  });
});

describe("Tank · Beleg (Betrag, km-Stand) : ZahlFeld, champ texte lu avec virgule", () => {
  it("TankBlattBeleg n'a aucun type=number ; ZahlFeld force type=text + inputMode=decimal", () => {
    expect(lies("modules/maB3/TankBlattBeleg.jsx")).not.toMatch(/type="number"/);
    expect(lies("components/ZahlFeld.jsx")).toMatch(/type="text" inputMode="decimal"/);
  });
  it("lecture tolérante : virgule, point, milliers", () => {
    expect(zahlEingabeLesen("61,23").wert).toBe(61.23);
    expect(zahlEingabeLesen("61.23").wert).toBe(61.23);
    expect(zahlEingabeLesen("1.234,56").wert).toBe(1234.56);
    expect(zahlEingabeLesen("84 210", { nachkomma: 0 }).wert).toBe(84210);
  });
});
