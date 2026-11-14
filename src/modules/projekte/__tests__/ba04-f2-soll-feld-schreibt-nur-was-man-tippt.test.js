// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F1/F2 (majeures, collisions).
//  F2 : Projekte › Projekt › SOLL — « Zeitraum von/bis » écrivaient TOUJOURS au blur ; et la garde PR-gf-c-06
//  (`value !== defaultValue`) tombe dès que l'écran se relit : B enregistre « 3 Personen », React remet
//  defaultValue = « 3 Personen » dans le champ de A, A n'a rien tapé (il voit encore « 2 Personen ») — au
//  Tab, value ≠ defaultValue et l'ancien texte de A écrase celui de B.
//  Attendu : la référence est la valeur au FOCUS ; un champ non touché n'écrit rien, une saisie écrit.
//  F1 : ouvrir un autre projet par la recherche gardait les champs SOLL du projet précédent (defaultValue
//  ne se relit pas) → la section SOLL porte la clé du projet (remontée, champs du bon projet).
//  Banc de COMPORTEMENT : les onFocus/onBlur sont pris tels qu'écrits dans la source et exécutés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sollMaterialAusText } from "../eingabe.js";
import { fokusMerken, feldGeaendert } from "../feldWert.js";

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

function klammer(src, ab) {   // le texte entre l'accolade ouvrante à `ab` et sa fermante
  let t = 0;
  for (let i = ab; i < src.length; i++) { if (src[i] === "{") t++; else if (src[i] === "}") { t--; if (t === 0) return src.slice(ab + 1, i); } }
  return null;
}
function feld(label) {
  const i = ECRAN.indexOf(`{tt("${label}")}`, ECRAN.indexOf("LE SOLL, einstellbar en détail"));
  expect(i, `champ « ${label} » introuvable`).toBeGreaterThan(0);
  const j = ECRAN.indexOf("</label>", i);
  const stueck = ECRAN.slice(i, j);
  const handler = (name) => { const k = stueck.indexOf(`${name}={`); return k < 0 ? null : klammer(stueck, k + name.length + 1); };
  const bau = (code) => code && new Function("sollSetzen", "sollMaterialAusText", "fokusMerken", "feldGeaendert", `return (${code});`);
  return { focus: bau(handler("onFocus")), blur: bau(handler("onBlur")) };
}
// A entre dans le champ (valeur « alt »), B écrit « neu » ailleurs, l'écran se relit (defaultValue = « neu »),
// A sort du champ sans avoir tapé : value = « alt ».
function tabDurch(label, alt, neu) {
  const f = feld(label); const rufe = []; const setz = (p) => rufe.push(p);
  if (f.focus) f.focus(setz, sollMaterialAusText, fokusMerken, feldGeaendert)({ target: { value: alt, defaultValue: alt } });
  f.blur(setz, sollMaterialAusText, fokusMerken, feldGeaendert)({ target: { value: alt, defaultValue: neu } });
  return rufe;
}
function tippt(label, alt, neu) {
  const f = feld(label); const rufe = []; const setz = (p) => rufe.push(p);
  if (f.focus) f.focus(setz, sollMaterialAusText, fokusMerken, feldGeaendert)({ target: { value: alt, defaultValue: alt } });
  f.blur(setz, sollMaterialAusText, fokusMerken, feldGeaendert)({ target: { value: neu, defaultValue: alt } });
  return rufe;
}

describe("F2 · un champ SOLL traversé sans saisie n'écrase pas le collègue (relecture comprise)", () => {
  for (const [label, alt, neu] of [
    ["Personal (Soll, frei)", "2 Personen", "3 Personen"],
    ["Anforderungen der Maßnahme (frei)", "alt", "neu"],
    ["Zeitraum von", "2026-11-02", "2026-11-09"],
    ["bis", "2026-11-30", "2026-12-15"],
    ["Budget (€, vom Kunden)", "1000", "1500"],
  ]) {
    it(`${label} : Tab après relecture → aucune écriture`, () => { expect(tabDurch(label, alt, neu)).toEqual([]); });
    it(`${label} : témoin — une vraie saisie est écrite une fois`, () => { expect(tippt(label, alt, neu)).toHaveLength(1); });
  }
});

describe("F1 · la section SOLL suit le projet ouvert", () => {
  it("la section SOLL porte la clé du projet (les champs non contrôlés se relisent au changement de projet)", () => {
    const i = ECRAN.indexOf("LE SOLL, einstellbar en détail");
    const sec = ECRAN.slice(i, i + 200);
    expect(sec).toMatch(/<section className="sec" key=\{"soll:" \+ projekt\.id\}>/);
  });
});
