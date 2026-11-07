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
import { describe, it, expect, vi } from "vitest";
// LAUF 4 · t24 (B.stat) — Wortlaut 459 : ZielWahl passe du <select> natif à JosanWahl
// (lot rouges-toleres 0f7f3e2bc). Une JosanWahl FERMÉE ne peint pas ses options : le
// banc lit donc les <option> que ZielWahl lui donne, par un double qui les rend telles
// quelles. L'assertion (« la mention est dans l'option ») ne change pas.
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: ({ children, value, onChange, className }) => ce("select", { className, value, onChange, "data-josanwahl": "" }, children) };
});
import { readFileSync } from "node:fs";
import process from "node:process";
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

// t5 (relecture K3-t4, MAJEUR) : les semaines construites COMME addWeek (App.jsx:2598) —
// minuit LOCAL du lundi, puis toISOString — sous le fuseau de l'app (Europe/Berlin).
// Le mois se lit en jour de Berlin, jamais en UTC.
function wieAddWeek(y, m, d) {
  const alt = process.env.TZ;
  process.env.TZ = "Europe/Berlin";
  try { const mo = new Date(y, m - 1, d); mo.setHours(0, 0, 0, 0); return { tag: `KW-${y}-${m}-${d}`, monday: mo.toISOString(),
    blocks: [{ titles: ["Baustelle Grenze", "", "", "", "", "", ""], days: [{ anr: "G-1" }] }] }; }
  finally { if (alt === undefined) delete process.env.TZ; else process.env.TZ = alt; }
}
describe("zielWahl t5 · le mois d'une semaine se lit en jour de Berlin (MAJEUR K3-t4)", () => {
  it("témoin : addWeek écrit bien le lundi 01.06 la veille en UTC (sinon le banc ne prouverait rien)", () => {
    expect(wieAddWeek(2026, 6, 1).monday).toBe("2026-05-31T22:00:00.000Z");
    expect(wieAddWeek(2026, 10, 26).monday).toBe("2026-10-25T23:00:00.000Z");
  });
  it("le lundi 01.06 n'ajoute pas mai", () => {
    expect(kastenMonate(wieAddWeek(2026, 6, 1))).toEqual(["2026-06"]);
  });
  it("la semaine du 26.10 au 01.11 touche octobre ET novembre", () => {
    expect(kastenMonate(wieAddWeek(2026, 10, 26))).toEqual(["2026-10", "2026-11"]);
  });
  it("novembre clos : la semaine 26.10–01.11 est signalée ; mai clos ne marque pas la semaine du 01.06", () => {
    const nov = zielKandidaten({ weeks: [wieAddWeek(2026, 10, 26)], monatZu: (m) => m === "2026-11" });
    expect(nov[0].monatZu).toBe(true);
    const mai = zielKandidaten({ weeks: [wieAddWeek(2026, 6, 1)], monatZu: (m) => m === "2026-05" });
    expect(mai[0].monatZu).toBe(false);
  });
});

describe("zielWahl t5 · le câblage de la vue (MD6, MD7)", () => {
  // L'expression RÉELLE passée sous la clé `monatZu:` à zielKandidaten, évaluée.
  const m = /zielKandidaten\(\{\s*\n?\s*monatZu: ([^\n]*?),\n/.exec(VIEW);
  const wert = (abschluesse) => new Function("abschluesse", `return (${m[1]});`)(abschluesse);
  it("la vue passe `monatZu` à zielKandidaten (la clé exacte)", () => { expect(m, "monatZu: … dans zielKandidaten({").toBeTruthy(); });
  it("état lu : un mois « geschlossen » est clos, un mois ouvert ou absent ne l'est pas", () => {
    const f = wert({ "2026-09": { status: "geschlossen" }, "2026-10": { status: "offen" } });
    expect(f("2026-09")).toBe(true);
    expect(f("2026-10")).toBe(false);
    expect(f("2026-11")).toBe(false);
  });
  it("état non lu : null (aucune mention inventée)", () => { expect(wert(null)).toBeNull(); });
});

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
