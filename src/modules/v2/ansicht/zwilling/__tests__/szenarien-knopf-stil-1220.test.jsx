// ============================================================
//  fix:v2_szenarien_knopf_stil_1220 (C3, ordre n°116) — V2Szenarien en copie verrouillée pose aussi V2Z_CSS.
//   ① AUS (absente, « aus », « AN », « true », « », « ein ») : HTML identique à l'octet, sans la feuille V2Z_CSS ;
//      et AN moins la feuille (retirée exactement une fois) = ce même HTML (rien d'autre ne bouge).
//   ② AN : la feuille posée une fois, les deux questions réelles (.v2z-fragen button) sont dans la même section.
//   ③ hors copie verrouillée (echte_daten AUS) : la clé ne change rien (la suite pose déjà la feuille).
//   ④ source : 4 compléments nommés dans V2Zwilling.jsx (2 du fix, 2 de fix:knopf_grund_rest_1220 en prod) ; sans eux, l'octet de 90dcb61c36 ; nombre de lignes = prod.
//  Monde : lecteurs du banc c2-seul-zwilling-echt-zugang-1219 (rechte standard, appStand inventé), compte chefin.
// ============================================================
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d ? [d] : []) }));   // jamais ouvert (même coupure que le banc echt-zugang)
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../../../../lib/rechteSpeicher.js";
import { standardRollen } from "../../../../../lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "../../../anschluss/sicht.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { V2Szenarien } from "../V2Zwilling.jsx";
import { V2Z_CSS } from "../stil.js";
import { FIX_SZENARIEN_KNOPF_STIL_1220 as K } from "../szenarienKnopfStil1220.js";

const standardZeilen = () => { const z = []; for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], perm_key: recht, allowed: true }); return z; };
const BASIS = { "concept:v2_ecran_szenarien_1218": "an", "fix:v2_sans_kopie_1219": "an", "concept:v2_zwilling_echt_1218": "an", "fix:v2_zwilling_echt_zugang_1219": "an" };
const welt = (k, echt = true) => {
  const karte = { ...BASIS, "concept:v2_echte_daten_1217": echt ? "an" : "aus", ...k };
  schalterLeserSetzen(() => karte); akteurLeserSetzen(() => ({ name: "", rolle: "chefin", drole: "chefin" })); setRechteZeilen(standardZeilen()); _appStandLeeren(); appStandMelden(echtStand());
};
const rendern = () => { const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } }); return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(V2Szenarien, { zuTab: () => {} }))); };
const FEUILLE = renderToStaticMarkup(h("style", null, V2Z_CSS));
const zahl = (t, s) => t.split(s).length - 1;
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

describe("fix:v2_szenarien_knopf_stil_1220", () => {
  it("① AUS : octet identique pour toute valeur ≠ « an », sans V2Z_CSS ; AN moins la feuille = ce même HTML", () => {
    welt({}); const ohne = rendern();
    expect(zahl(ohne, FEUILLE)).toBe(0);
    expect(ohne).toContain("v2z-fragen");   // les deux questions réelles sont bien là (le défaut)
    for (const v of ["aus", "AN", "true", "", "ein"]) { welt({ [K]: v }); expect(rendern(), v).toBe(ohne); }
    welt({ [K]: "an" }); const mit = rendern();
    expect(zahl(mit, FEUILLE)).toBe(1);
    expect(mit.replace(FEUILLE, "")).toBe(ohne);
  });
  it("② AN : la feuille et les boutons dans la même section de Szenarien, la règle .v2z-fragen button présente", () => {
    welt({ [K]: "an" }); const mit = rendern();
    expect(V2Z_CSS).toContain(".v2z-fragen button{");
    const i = mit.indexOf(FEUILLE), j = mit.indexOf('class="v2z-fragen"');
    expect(i).toBeGreaterThanOrEqual(0); expect(j).toBeGreaterThan(i);
    expect(zahl(mit, "Wer fehlt im Büro?")).toBe(1); expect(zahl(mit, "Einstellen oder schulen: was bringt es?")).toBe(1);
  });
  it("③ hors copie verrouillée (echte_daten AUS) : la clé ne change rien", () => {
    welt({}, false); const ohne = rendern();
    welt({ [K]: "an" }, false); expect(rendern()).toBe(ohne);
  });
  it("④ source : V2Zwilling.jsx garde le nombre de lignes de la prod ; 7 compléments NOMMÉS (2 du fix, 2 de fix:knopf_grund_rest_1220, 3 de zwilling:buero_frage_1224), sans eux l'octet de 90dcb61c36", () => {
    const f = "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
    const alt = execFileSync("git", ["show", `90dcb61c36:${f}`], { encoding: "utf8", maxBuffer: 1 << 26 });
    const jetzt = fs.readFileSync(path.join(process.cwd(), f), "utf8").replace("Jeder öffnet die passende Seite.", "Jeder öffnet die Reiter, die es heute schon gibt.");   // 24.12 (MA-3, mots de la ronde) : la phrase seule
    // [complément, ligne (1-based) où il est posé, lot] — chacun trouvé EXACTEMENT une fois, sur sa ligne
    const KOMPLEMENTE = [
      [' import { szenarienKnopfStilAn } from "./szenarienKnopfStil1220.js";   /* fix:v2_szenarien_knopf_stil_1220 (AUS : à l\'octet) */', 38, "fix:v2_szenarien_knopf_stil_1220"],
      ["{szenarienKnopfStilAn() ? <style>{V2Z_CSS}</style> : null}", 315, "fix:v2_szenarien_knopf_stil_1220"],
      ['   import { knopfGrundRest } from "../../../../lib/fixKnopfGrundRest1220.js";   // fix:knopf_grund_rest_1220 (AUS : à l\'octet)', 43, "fix:knopf_grund_rest_1220 (c03e1d33bb, en prod)"],
      ['title={knopfGrundRest(typeof zuTab !== "function", "Reiter hier nicht verfügbar")} ', 98, "fix:knopf_grund_rest_1220 (c03e1d33bb, en prod)"],
      // JUMEAU-3 24.12 (zwilling:buero_frage_1224, clé éteinte : l'élément lui-même) : « Wer fehlt im Büro? » de nouveau atteignable sous la semaine réelle
      [' import { bueroFrageDazu } from "./bueroFrage1224.jsx";', 26, "zwilling:buero_frage_1224"],
      ["bueroFrageDazu(", 314, "zwilling:buero_frage_1224"],
      [", BueroEcht)", 314, "zwilling:buero_frage_1224"],
    ];
    const zeilen = jetzt.split("\n");
    expect(zeilen.length).toBe(alt.split("\n").length);
    for (const [k, z, lot] of KOMPLEMENTE) { expect(jetzt.split(k).length - 1, lot).toBe(1); expect(zeilen[z - 1].includes(k), `${lot} : ligne ${z}`).toBe(true); }
    const ohne = KOMPLEMENTE.reduce((t, [k]) => t.replace(k, ""), jetzt);
    expect(ohne).toBe(alt);   // rien d'autre n'a changé : l'octet de 90dcb61c36
    expect(jetzt.split("\n").filter((l, i) => l !== alt.split("\n")[i]).length).toBe(6);   // 4 + les lignes 26 et 314 (zwilling:buero_frage_1224)
  });
});
