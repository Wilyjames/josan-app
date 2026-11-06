// ============================================================
//  K3/fn-datencenter tour 4 — les mineurs de la relecture K3-t3.
//
//  MD4 : le bouton « Ziel zuordnen » de la FICHE (DatencenterView) n'est
//        donné qu'avec le droit `dateien` — prouvé en évaluant l'expression
//        réelle passée à DokumentFiche, pas par une recherche de texte.
//  zielWahl : une Baustelle d'un MOIS CLOS est proposée AVEC sa mention (le
//        Zeiger va au registre, aucun chiffre du mois n'est écrit, mais la
//        couverture d'un mois clos change : l'humain doit le voir).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { zielKandidaten, kastenMonate } from "../zielWahl.js";
import ZielWahl from "../components/ZielWahl.jsx";

const VIEW = readFileSync("src/modules/datencenter/components/DatencenterView.jsx", "utf8");

describe("MD4 · la fiche ne reçoit « Ziel zuordnen » qu'avec le droit dateien", () => {
  const m = /<DokumentFiche fiche=\{fiche\}[\s\S]*?onZuordnen=\{([\s\S]*?)\} \/>\}/.exec(VIEW);
  const onZuordnen = (darfDateien) => {
    const gesetzt = [];
    const f = new Function("darfDateien", "setFicheZuordnen", `return (${m[1]});`)(darfDateien, (x) => gesetzt.push(x));
    return { f, gesetzt };
  };
  it("l'expression se lit dans la vue", () => { expect(m, "onZuordnen de DokumentFiche").toBeTruthy(); });
  it("sans le droit : rien (le bouton de la fiche ne peint pas)", () => {
    expect(onZuordnen(false).f).toBeNull();
  });
  it("avec le droit : une fonction qui ouvre le sélecteur sur la pièce", () => {
    const { f, gesetzt } = onZuordnen(true);
    expect(typeof f).toBe("function");
    f({ wurzel: "dr:q:z1", name: "Muster.pdf" });
    expect(gesetzt).toEqual([{ wurzel: "dr:q:z1", name: "Muster.pdf" }]);
  });
});

const WEEKS = [
  { tag: "28.09-04.10.26", monday: "2026-09-28T00:00:00.000Z",
    blocks: [{ titles: ["Baustelle Muster", "", "", "", "", "", ""], days: [{ anr: "A-1" }] }] },
  { tag: "12.10-18.10.26", monday: "2026-10-12T00:00:00.000Z",
    blocks: [{ titles: ["Baustelle Oktober", "", "", "", "", "", ""], days: [{ anr: "B-2" }] }] },
];
const ZU = (m) => m === "2026-09";

describe("zielWahl · une Baustelle d'un mois clos est proposée AVEC sa mention", () => {
  it("les mois d'une semaine : lundi et dimanche (une semaine à cheval en a deux)", () => {
    expect(kastenMonate(WEEKS[0])).toEqual(["2026-09", "2026-10"]);
    expect(kastenMonate(WEEKS[1])).toEqual(["2026-10"]);
    expect(kastenMonate({ tag: "x" })).toEqual([]);
  });
  it("un mois clos marque la Baustelle et le dit dans son libellé ; un mois ouvert, non", () => {
    const k = zielKandidaten({ weeks: WEEKS, monatZu: ZU });
    const sept = k.find((x) => x.label.startsWith("Baustelle Muster"));
    const okt = k.find((x) => x.label.startsWith("Baustelle Oktober"));
    expect(sept.monatZu).toBe(true);
    expect(sept.label).toContain("Monat abgeschlossen");
    expect(okt.monatZu).toBe(false);
    expect(okt.label).not.toContain("abgeschlossen");
  });
  it("sans l'état des mois : aucune mention inventée (ni clos, ni ouvert affirmé)", () => {
    for (const x of zielKandidaten({ weeks: WEEKS })) { expect(x.monatZu).toBeNull(); expect(x.label).not.toContain("abgeschlossen"); }
  });
  it("le sélecteur peint la mention dans l'option", () => {
    const html = renderToStaticMarkup(createElement(ZielWahl, { stueck: { wurzel: "dr:q:z1", name: "Muster.pdf" },
      kandidaten: zielKandidaten({ weeks: WEEKS, monatZu: ZU }), onPlan: () => {}, onSchliessen: () => {} }));
    expect(html).toMatch(/Baustelle Muster[^<]*Monat abgeschlossen/);
  });
  it("la vue lit l'état des mois (lecture seule) et le passe au sélecteur", () => {
    expect(VIEW).toMatch(/abschlussRepository\.list\(\)/);
    expect(VIEW).toMatch(/zielKandidaten\(\{[\s\S]*?monatZu[\s\S]*?\}\)/);
  });
});
