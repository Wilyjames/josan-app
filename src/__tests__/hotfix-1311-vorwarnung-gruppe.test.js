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
import { _readFromFuerBank } from "../data/backendFlag.js";
//  HOTFIX 13.11 : les phrases ArbZG ne vivent que Arbeitszeitregelung AN (planung:arbzg_streng) ;
//  ce banc les attend, il pose donc la clé. Le cas AUS : src/__tests__/hotfix-arbzg-regelung-1113.test.js.
_readFromFuerBank({ "planung:arbzg_streng": "an" });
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

//  2e PASSE (propriétaire, 11:28 locale) : plus de carte à part. Une ligne par nature DANS « Heute zuerst ».
import { vorwarnZeilen } from "../modules/assistent/components/JosanVorwarnung.jsx";
import LageSchirm from "../modules/smart/components/Lage.jsx";
import fs from "node:fs";
import path from "node:path";

const { lageFuer } = await import("../lib/smart/lage.js");
const LAGE = lageFuer("chefin", null, { jetzt: JETZT });
describe("hotfix 13.11 (2e passe) · Josan warnt vor dans « Heute zuerst »", () => {
  afterEach(() => setJosanSchalterLeser(null));
  it("vorwarnZeilen : UNE ligne ArbZG, 5 personnes, deux noms puis +3", () => {
    setJosanSchalterLeser(() => ({ "josan.vorwarnen": "ein" }));
    const z = vorwarnZeilen({ drole: "chefin", week: WOCHE, jetzt: JETZT });
    expect(z.length).toBe(1);
    expect(z[0]).toMatchObject({ art: "arbzg", text: "Arbeitszeitgesetz verletzt", anzahl: 5, mehr: 3 });
    expect(z[0].namen).toEqual(["Anna Muster", "Bert Muster"]);
  });
  it("AUS : vorwarnZeilen rend [] (rien)", () => {
    setJosanSchalterLeser(() => ({}));
    expect(vorwarnZeilen({ drole: "chefin", week: WOCHE, jetzt: JETZT })).toEqual([]);
  });
  it("la Lage pose la ligne DANS la carte « Heute zuerst », au dessin de ses lignes, une seule fois", () => {
    setJosanSchalterLeser(() => ({ "josan.vorwarnen": "ein" }));
    const warnungen = vorwarnZeilen({ drole: "chefin", week: WOCHE, jetzt: JETZT });
    const html = renderToStaticMarkup(createElement(LageSchirm, { lage: LAGE, drole: "chefin", jetzt: JETZT, warnungen,
      onGehZu: () => {}, radarLaden: () => [], relaisLaden: () => [] }));
    const karte = html.split('data-anker="lage.heute-zuerst"')[1] || "";
    expect(karte).toContain('data-anker="lage.heute-zuerst.warnung"');
    expect(karte).toContain("Arbeitszeitgesetz verletzt");
    expect(karte).toContain("Anna Muster, Bert Muster +3");
    expect(zahl(html, /lage\.heute-zuerst\.warnung/g)).toBe(1);
    expect(html).not.toContain("Arbeitszeitgesetz: diese Schicht verletzt eine Grenze");
    expect(html).not.toContain('class="sx-karte josan-vorwarnung"');
  });
  it("sans avertissement, la Lage est celle d'avant (aucune ligne ajoutée)", () => {
    const html = renderToStaticMarkup(createElement(LageSchirm, { lage: LAGE, drole: "chefin", jetzt: JETZT, warnungen: [],
      onGehZu: () => {}, radarLaden: () => [], relaisLaden: () => [] }));
    expect(html).not.toContain("lage.heute-zuerst.warnung");
  });
  it("App ne monte plus la grosse carte à part : elle passe les lignes à la Lage", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).not.toMatch(/<JosanVorwarnung\b/);
    expect(app).toMatch(/<LageSchirm ohneTag=\{lageNeu\} teil=\{teil\} drole=\{drole\} warnungen=\{vorwarnZeilen\(\{drole,week,/);
  });
});
