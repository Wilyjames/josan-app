// ============================================================
//  HOTFIX 13.11.2026 (Prod, Telefon, Inhaber) — « Josan warnt vor ».
//  ROUGE AVANT : la carte répétait la phrase « Arbeitszeitgesetz… », « Warum? »
//  et « Öffnen » à CHAQUE personne (cinq blocs d'affilée sur le téléphone), et la
//  carte, hors de .sx.start-seite, n'avait aucun polster.
//  VERT APRÈS : une phrase, un « Warum? », un « Öffnen » PAR NATURE ; une ligne
//  courte par personne ; au-delà de trois, repliées ; un style propre à la carte.
//  AUS : rien, au bit près.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanVorwarnung, { VORWARN_SICHTBAR } from "../modules/assistent/components/JosanVorwarnung.jsx";
import { setJosanSchalterLeser } from "../modules/assistent/josanSchalter.js";
import { REFONTE_ASSISTENZ_CSS } from "../styles/refonte/assistenz.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
function kasten(titel, tage, name) {
  const titles = Array(7).fill(""); const days = leer7();
  for (const [d, uhrzeit] of Object.entries(tage)) { titles[d] = titel; days[d] = { uhrzeit, kunde: "Musterbahn" }; }
  return { titles, days, pers: [{ perDay: leer7().map((x, d) => (tage[d] ? { gemeldet: name, funktion: "150 SA", abgerechnet: "", maId: "" } : x)) }] };
}
const NAMEN = ["Anna Muster", "Bert Muster", "Cem Muster", "Dora Muster", "Emil Muster"];
const WOCHE = { tag: "KW46", monday: new Date(2026, 10, 9),
  blocks: NAMEN.map((n, i) => kasten(`Baustelle ${i}`, { 0: "05:00-18:00" }, n)) };
const JETZT = "2026-11-13T10:00:00.000Z";
const malen = (on) => {
  setJosanSchalterLeser(() => (on ? { "josan.vorwarnen": "ein" } : {}));
  return renderToStaticMarkup(createElement(JosanVorwarnung, { drole: "chefin", week: WOCHE, jetzt: JETZT, onGehZu: () => {} }));
};
const zahl = (html, re) => (html.match(re) || []).length;

describe("hotfix 13.11 · Josan warnt vor, regroupé", () => {
  afterEach(() => setJosanSchalterLeser(null));
  it("cinq personnes en infraction : UNE phrase ArbZG, UN Warum?, UN Öffnen", () => {
    const html = malen(true);
    expect(zahl(html, /Arbeitszeitgesetz: diese Schicht verletzt eine Grenze/g)).toBe(1);
    expect(zahl(html, /data-anker="lage\.josan-vorwarnung\.oeffnen"/g)).toBe(1);
    expect(zahl(html, /data-anker="herkunft\.knopf"/g)).toBe(1);
    expect(zahl(html, /data-anker="lage\.josan-vorwarnung\.satz"/g)).toBe(5);
    for (const n of NAMEN) expect(html).toContain(n);
  });
  it("au-delà de trois, les autres sont repliées sous « Alle anzeigen »", () => {
    const html = malen(true);
    expect(VORWARN_SICHTBAR).toBe(3);
    const vor = html.split("<details")[0];
    expect(zahl(vor, /data-anker="lage\.josan-vorwarnung\.satz"/g)).toBe(3);
    expect(html).toContain('data-anker="lage.josan-vorwarnung.mehr"');
  });
  it("la carte a son polster et son bouton stylé (hors de .sx.start-seite)", () => {
    expect(REFONTE_ASSISTENZ_CSS).toMatch(/\.shell \.josan-vorwarnung\{[^}]*border-radius/);
    expect(REFONTE_ASSISTENZ_CSS).toMatch(/\.shell \.josan-vorwarnung \.jv-gruppe\{padding:14px 20px\}/);
    expect(REFONTE_ASSISTENZ_CSS).toMatch(/\.shell \.josan-vorwarnung \.jv-oeffnen\{[^}]*min-height:44px/);
  });
  it("AUS : rien du tout", () => {
    expect(malen(false)).toBe("");
  });
});
