// ============================================================
//  SMART · CIBLES ≥ 44 px DE LA LAGE ET DU JOSAN ASSISTANT (repris de M3 W5c).
//
//  Banc SANS navigateur (règle M2 08:11Z : la mesure en pixels se fait chez
//  chef-preuves, sous le piège). Il tient :
//   ① AUS : rien n'est posé — les deux écrans sont ceux d'aujourd'hui ;
//   ② EIN : la feuille est posée UNE fois, en tactile seulement, 44 px ;
//   ③ les sélecteurs visent des classes que les deux écrans RENDENT vraiment
//     (une règle sur une classe absente ne toucherait rien) ;
//   ④ les deux écrans appellent la pose au premier rendu.
//  Rouge avant : le module n'existe pas. Aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Lage from "../components/Lage.jsx";
import AssistentFrage from "../../assistent/components/AssistentFrage.jsx";
import { lageFuer } from "../../../lib/smart/lage.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { setSmartSchalterLeser } from "../schalter.js";
import { WELT, JETZT, QUELLEN } from "../../../__tests__/smart-mass/_welt.js";

const MOD = import.meta.glob("../zieleStil.js", { eager: true });
const m = () => Object.values(MOD)[0] || {};

/** Un document minimal : head, getElementById, createElement. */
function fauxDoc() {
  const kinder = [];
  return {
    kinder,
    head: { appendChild: (e) => kinder.push(e) },
    createElement: (t) => ({ tag: t, id: "", textContent: "" }),
    getElementById: (id) => kinder.find((k) => k.id === id) || null,
  };
}
/** La classe `k` est-elle portée par un élément rendu ? (mot entier dans un attribut class) */
const hatKlasse = (html, k) => [...html.matchAll(/class="([^"]*)"/g)].some((m) => m[1].split(/\s+/).includes(k));
const EIN = () => setSmartSchalterLeser(() => ({ "smart.ziele_44": "ein" }));
afterEach(() => setSmartSchalterLeser(null));

describe("SMART · cibles tactiles ≥ 44 px (Lage, Josan Assistant)", () => {
  it("le module existe", () => {
    expect(typeof m().zieleStilEinsetzen, "src/modules/smart/zieleStil.js manque").toBe("function");
  });

  it("① AUS : rien n'est posé", () => {
    setSmartSchalterLeser(() => ({}));
    const d = fauxDoc();
    expect(m().zieleStilEinsetzen(d)).toBe(false);
    expect(d.kinder).toHaveLength(0);
  });

  it("② EIN : posée une fois, en tactile, à 44 px", () => {
    EIN();
    const d = fauxDoc();
    expect(m().zieleStilEinsetzen(d)).toBe(true);
    expect(m().zieleStilEinsetzen(d)).toBe(false);
    expect(d.kinder).toHaveLength(1);
    const css = d.kinder[0].textContent;
    expect(css.trim().startsWith("@media (pointer:coarse){")).toBe(true);
    expect(css).toContain("var(--tap,44px)");
    expect(css).not.toMatch(/(^|[^-])width:/);   // la taille visible ne change pas
  });

  it("③ les classes visées existent dans les deux écrans rendus", () => {
    const p = "einsatzleiter";
    const lage = lageFuer(p, WELT, { jetzt: JETZT, erlaubt: ansichtenVon(p), quellen: QUELLEN });
    const heute = { plan: true, schichten: 1, leute: 1, baustellen: [{ id: "b1", name: "B (erfunden)", namen: ["x"], leute: 1, unbestaetigt: 0 }] };
    const lageHtml = renderToStaticMarkup(createElement(Lage, { lage, drole: p, jetzt: JETZT, heute, onGehZu: () => {},
      radarLaden: () => null, relaisLaden: () => null }));
    for (const k of ["sx", "start-seite", "sx-link"]) expect(hatKlasse(lageHtml, k), k).toBe(true);
    const jaHtml = renderToStaticMarkup(createElement(AssistentFrage, { gross: true, kontext: { drole: p }, speicher: null, jetzt: new Date(JETZT) }));
    for (const k of ["ja", "ja-gross", "ja-chip", "ja-reiter"]) expect(hatKlasse(jaHtml, k), k).toBe(true);
  });

  it("④ les deux écrans posent la feuille au premier rendu", () => {
    const wurzel = path.resolve(__dirname, "../..");
    for (const f of ["smart/components/Lage.jsx", "assistent/components/AssistentFrage.jsx"]) {
      const t = fs.readFileSync(path.join(wurzel, f), "utf8");
      expect(t, f).toMatch(/useInsertionEffect\(\(\) => \{ zieleStilEinsetzen\(\); \}, \[\]\)/);
    }
  });
});
