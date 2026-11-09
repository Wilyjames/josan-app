// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:35Z, audit de parité, « gêne ») — le panneau « Deine Lage » (LageMitarbeiter.jsx :
//  horizons Heute / 7 / 30 Tage, Schichten, offen, Nachweise ; comptes des dimensions, cliquables) n'était plus rendu
//  par Heute palette. Il revient (MaLage.jsx), replié, habit palette.
//   ① MaHeuteTor passe MaLage (lage, dimensionen, onDimension) ; bureau : carte repliée (colonne de droite) ; téléphone :
//      la page reste celle de la maquette (la carte en ligne y coûtait 4,33 → 4,99 % à la porte), le menu de l'en-tête
//      porte « Deine Lage » et l'ouvre en feuille ;
//   ② rendu : horizons, points (date allemande), dimensions cliquables, raisons des comptes manquants ; rien sans lage ;
//   ③ sonde (scripts/css-mobil/ma-heute-lage.mjs, MA-13/MA-2, 412/1440, clair/sombre) : 0 ; mutant (prop retirée) rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaHeuteTor from "../../ma-design/MaHeuteTor.jsx";
import MaLage from "../../ma-design/MaLage.jsx";
import { LAGE_STAND } from "../../../lib/smart/lageMitarbeiter.js";

const HEUTE = readFileSync(new URL("../../ma-design/MaHeute.jsx", import.meta.url), "utf8");
const KOPF = readFileSync(new URL("../../ma-design/MaKopfTor.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const H = (id, wort, stand, n) => ({ id, wort, stand, schichten: n, offen: n ? 1 : 0, unbestaetigt: 0,
  kompass: { gelesen: true, punkte: n ? [{ id: "k" + id, regel: "r", text: "LN fehlt", baustelle: "BS-014" }] : [] },
  nachweise: { gelesen: true, liste: n ? [{ id: "nw", stueck: { name: "Führerschein", gueltigBis: "2026-11-30" } }] : [] } });
const LAGE = { horizonte: [H("heute", "Heute", LAGE_STAND.OFFEN, 1), H("woche", "Nächste 7 Tage", LAGE_STAND.OFFEN, 5), H("monat", "Nächste 30 Tage", LAGE_STAND.LEER, 0)],
  dimensionen: [{ id: "ln", gemessen: true, anzahl: 2 }, { id: "vorschau", gemessen: false, grund: "nicht gelesen" }] };
const DIM = [{ id: "ln", wort: "Leistungsnachweise" }, { id: "vorschau", wort: "Unterlagen" }];
const LAGE_EL = (lage) => createElement("div", null, createElement("i", { lage, dimensionen: DIM, onDimension: () => {}, name: "MA-13" }));

describe("MA-DESIGN-2c · « Deine Lage » revient dans Heute", () => {
  it("① la porte la passe, MaHeute la place", () => {
    const el = MaHeuteTor({ lageEl: LAGE_EL(LAGE), sakraEl: null, alt: false });
    const k = el.props.children.props.lageKarte;
    expect(k && k.type).toBe(MaLage); expect(k.props.lage).toBe(LAGE); expect(k.props.dimensionen).toBe(DIM);
    expect(MaHeuteTor({ lageEl: LAGE_EL(null), sakraEl: null, alt: false }).props.children.props.lageKarte).toBe(null);
    expect(HEUTE).toContain("{zu}{alles}{weitere}{woche}{neu}{lageKarte}"); expect(HEUTE).toContain("{leise}{josan}</>)}");
    // téléphone : pas de carte en ligne (porte 4,33 → 4,99 %) ; le menu de l'en-tête l'ouvre en feuille
    expect(HEUTE).toContain("{abwBlatt}{lageBlatt}"); expect(HEUTE).toContain("cloneElement(lageKarte, { imBlatt: true })");
    expect(KOPF).toContain('<KopfGesten altEl={altEl} zu={zu} mitLage={tab === "heute"} />'); expect(KOPF).toContain('data-anker="ma-kopf-lage" onClick={() => { zu(); lageOeffnen(); }}');
  });
  it("② rendu", () => {
    const html = renderToStaticMarkup(createElement(MaLage, { lage: LAGE, dimensionen: DIM, onDimension: () => {} }));
    expect(html.startsWith('<details class="mx-card mx-q-lage" data-anker="start.ma.mehr">')).toBe(true);
    expect((html.match(/data-anker="lage-ma-horizont"/g) || []).length).toBe(3);
    expect(html).toContain("1 Schicht · 1 offen · 1 Nachweis läuft ab"); expect(html).toContain("gültig bis 30.11.2026"); expect(html).toContain("Nichts offen");
    expect(html).toContain('data-anker="lage-ma-dimension-oeffnen"'); expect(html).toContain("Unterlagen · nicht gelesen");
    expect(renderToStaticMarkup(createElement(MaLage, { lage: null }))).toBe("");
    const blatt = renderToStaticMarkup(createElement(MaLage, { lage: LAGE, dimensionen: DIM, imBlatt: true }));
    expect(blatt.startsWith('<div class="mx-q-lage mx-q-lage-blatt" data-anker="start.ma.mehr"><section data-anker="lage-ma">')).toBe(true);
  });
  it("③ sonde 0 ; mutant rouge", () => {
    const j = json("ma-heute-lage.json"); expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(8);
    const mu = json("ma-heute-lage-mutant.json"); expect(mu.mutant).toBe(true); expect(mu.rot).toBe(8);
    expect(HEUTE.replace("{woche}{neu}{lageKarte}", "{woche}{neu}")).not.toContain("{zu}{alles}{weitere}{woche}{neu}{lageKarte}");
  });
});
