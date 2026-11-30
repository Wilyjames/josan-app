// ============================================================
//  MOBIL-B (30.11.2026) · P2-7 — LES MONTANTS D'App.jsx NE PERDENT PLUS LEUR VIRGULE SUR UN iPHONE.
//
//  `<input type="number">` : le clavier décimal allemand d'un iPhone tape « 12,5 », Safari le juge non numérique
//  et la valeur lue devient "" — le montant tombait. Cinq champs passent à `ZahlFeld` (texte, clavier décimal) :
//  AntragModal (Betrag €), BstManuell (Betrag € netto), FinanzenView (Betrag €, Marge-Ziel %), Kraftstoff
//  (Monats-Budget €). Couche MOBILB (docs/tagesbericht/MOBILB-APP-PATCH.md).
//
//  Un banc PAR CHAMP : l'élément d'App.jsx est EXÉCUTÉ tel quel ; son gestionnaire reçoit ce que ZahlFeld émet
//  (« 12,5 » → « 12.5 ») et pose EXACTEMENT ce qu'il posait pour un champ numérique tapé « 12.5 » (même type,
//  même valeur). Le vide garde sa règle. ROUGE sur ec1f65c688 : les éléments étaient des `<input type="number">`.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { jsxElement, jsxAusfuehren, zustand } from "../u-prep1-1111/_app.js";
import ZahlFeld from "../../components/ZahlFeld.jsx";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";

/** Ce que ZahlFeld émet pour une frappe (la même règle que le composant : `punkt(t)`). */
const zahlFeldGibt = (t, opt = {}) => { const r = zahlEingabeLesen(t, { nachkomma: 2, ...opt }); return r.wert === "" ? "" : r.wert == null ? null : String(r.wert); };
const ev = (v) => ({ target: { value: v } });

const FELDER = [
  { name: "AntragModal · Betrag €", merkmal: "value={betrag} onChange={e=>setBetrag(e.target.value)}", wert: "betrag",
    namen: (z) => ({ betrag: "", setBetrag: z.setzen }), lesen: (z) => z.wert, opt: { min: 0 } },
  { name: "BstManuell · Betrag € netto", merkmal: 'aria-label={tt("Betrag € netto")}', wert: "m",
    namen: (z) => ({ m: { betrag: "" }, setM: z.setzen }), lesen: (z) => z.wert.betrag },
  { name: "FinanzenView · Betrag €", merkmal: "value={nk.betrag}", wert: "nk",
    namen: (z) => ({ nk: { betrag: "" }, setNk: z.setzen }), lesen: (z) => z.wert.betrag },
  { name: "FinanzenView · Marge-Ziel %", merkmal: "value={F.margeZiel??20}", wert: "F",
    namen: (z) => ({ F: { margeZiel: 20 }, setFin: z.setzen }), lesen: (z) => z.wert.margeZiel },
  { name: "Kraftstoff · Monats-Budget €", merkmal: 'data-wert="budget"', wert: "sd",
    namen: (z) => ({ sd: { fuelBudget: 0 }, setStammdaten: z.setzen }), lesen: (z) => z.wert.fuelBudget },
];

describe("P2-7 · App.jsx : cinq montants en ZahlFeld, la valeur posée inchangée", () => {
  for (const f of FELDER) {
    it(f.name, async () => {
      const jsx = jsxElement("ZahlFeld", f.merkmal);
      const z = zustand(null);
      const el = await jsxAusfuehren(jsx, { ZahlFeld: "ZahlFeld", tt: (s) => s, ...f.namen(z) });
      expect(el.typ).toBe("ZahlFeld");
      expect(el.props.type, "plus de type=number").toBeUndefined();
      // Le champ rendu : texte, clavier décimal (jamais type=number).
      const html = renderToStaticMarkup(createElement(ZahlFeld, { ...el.props, onChange: () => {} }));
      expect(html).toMatch(/type="text"/); expect(html).toMatch(/inputMode="decimal"/); expect(html).not.toMatch(/type="number"/);
      // « 12,5 » (iPhone) → ZahlFeld émet « 12.5 » : la même chose qu'un champ numérique tapé « 12.5 ».
      const komma = zahlFeldGibt("12,5", f.opt);
      expect(komma).toBe("12.5");
      el.props.onChange(ev(komma)); const mitZahlFeld = f.lesen(z);
      el.props.onChange(ev("12.5")); const mitNumber = f.lesen(z);
      expect(mitZahlFeld).toStrictEqual(mitNumber);
      expect(typeof mitZahlFeld).toBe(typeof mitNumber);
      // Le vide : la même règle qu'hier (ZahlFeld émet "", comme un champ numérique vidé).
      el.props.onChange(ev(zahlFeldGibt("", f.opt))); const leerZ = f.lesen(z);
      el.props.onChange(ev("")); expect(leerZ).toStrictEqual(f.lesen(z));
      // Un entier : identique.
      el.props.onChange(ev(zahlFeldGibt("300", f.opt))); const ganzZ = f.lesen(z);
      el.props.onChange(ev("300")); expect(ganzZ).toStrictEqual(f.lesen(z));
    });
  }
});
