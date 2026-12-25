// ============================================================
//  C2-NEU-UNTEN (21.12.2026, compte 2) — banc de css:neu_unten_1221.
//  ① AUS (absente, « aus », « AN », true, « an␠ », vide, lecteur qui lève) : neuUntenStil() → null (aucun nœud) ;
//  ② AN : une seule feuille <style data-neu-unten> ;
//  ③ la feuille : rien que `order` et `display:flex;flex-direction:column` ; aucun px, aucun overflow, aucune liste
//    déroulante ; le contenu d'origine relevé n'est jamais visé par un `order` positif (contre-liste du relevé) ;
//  ④ le montage : le fil d'Ariane (NavFaden.jsx, présent sur chaque page) pose neuUntenStil(), sur des lignes existantes
//    (aucune ligne ajoutée) ; App.jsx et les fichiers épinglés ne sont pas touchés.
//  La vraie app : scripts/c2-neu-unten/bank.mjs (docs/plan-1217/compte2/NEU-UNTEN-1221.md).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { NEU_UNTEN, neuUntenAn, neuUntenStil, neuUntenCss } from "../neuUnten1221.jsx";
import { vorParcours } from "../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses compléments nommés
import { seitenDazu } from "../../modules/v2/ansicht/seiten1221.js";
import { ohneReiterEmoji, reiterKomplementListe } from "../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

const WURZEL = join(new URL(".", import.meta.url).pathname, "../../..");
let karte = {};
schalterLeserSetzen(() => karte);
afterEach(() => { karte = {}; schalterLeserSetzen(() => karte); });

describe("① AUS", () => {
  for (const wert of [undefined, "aus", "AN", true, "an ", ""]) {
    it(`clé = ${JSON.stringify(wert)} → null`, () => {
      karte = wert === undefined ? {} : { [NEU_UNTEN]: wert };
      expect(neuUntenAn()).toBe(false);
      expect(neuUntenStil()).toBe(null);
    });
  }
  it("lecteur qui lève → null", () => {
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    expect(neuUntenStil()).toBe(null);
  });
});

describe("② AN", () => {
  it("une feuille <style data-neu-unten>", () => {
    karte = { [NEU_UNTEN]: "an" };
    expect(renderToStaticMarkup(neuUntenStil())).toBe(`<style data-neu-unten="">${neuUntenCss()}</style>`);
  });
});

const ORIGIN = ["zentrale.planung", "plan", "best-stand", "dispoteam.leiste", "df-volet", "fzliste", "material", "fuel", "antr",
  "qmcockpit.tor", "stammdaten.arbzg_regelung", "mein-zwilling", "start.aufgaben", "lage.kopf"];
describe("③ la feuille", () => {
  const css = neuUntenCss();
  it("Zwilling-Steuerung (25.12) : dans chaque onglet l'écran d'origine d'abord, les blocs V2 après ; « Zwei Szenarien nebeneinander » hors de « Alle Modelle »", () => {
    expect(css).toContain('.content .zrg-koerper>:is(.v2e,.v2hz,[data-anker^="v2."]){order:1}');
    const z = readFileSync(join(WURZEL, "src/modules/zwillingRegler/etape7/ReglerSeite.jsx"), "utf8"), oben = z.indexOf("{neuUntenAn() && ok && tab === \"vergleich\""), drin = z.indexOf("{!neuUntenAn() && ok && tab === \"vergleich\"");
    expect(oben).toBeGreaterThan(0); expect(z.indexOf("{vergleichRuhe(")).toBeGreaterThan(oben); expect(drin).toBeGreaterThan(z.indexOf("{vergleichRuhe("));
  });
  it("déclarations : order ou colonne flex seulement", () => {
    for (const m of css.matchAll(/\{([^{}]*)\}/g)) expect(m[1]).toMatch(/^(order:-?\d+|display:flex;flex-direction:column)$/);
  });
  it("aucun px, overflow, select", () => {
    expect(css).not.toMatch(/\d+px|overflow|select/);
  });
  it("aucune ancre d'origine relevée n'est poussée en bas", () => {
    for (const z of css.split("\n").filter((x) => /order:[1-9]/.test(x))) {
      const sel = z.slice(0, z.indexOf("{"));
      const ziel = sel.slice(sel.lastIndexOf(">") + 1);
      if (ziel.startsWith(":not(")) continue;
      for (const a of ORIGIN) expect(ziel).not.toContain(`[data-anker="${a}"]`);
    }
  });
  it("contre-épreuve : une ancre d'origine ajoutée se verrait", () => {
    const faux = `.content>:is([data-anker="plan"]){order:1}`;
    const ziel = faux.slice(faux.lastIndexOf(">") + 1, faux.indexOf("{"));
    expect(ORIGIN.some((a) => ziel.includes(`[data-anker="${a}"]`))).toBe(true);
  });
});

describe("④ le montage", () => {
  const git = (p) => execFileSync("git", ["show", `6edd50ba609:${p}`], { cwd: WURZEL, encoding: "utf8", maxBuffer: 1 << 26 });
  const lies = (p) => readFileSync(join(WURZEL, p), "utf8");
  it("NavFaden.jsx : neuUntenStil() dans le <nav>, même nombre de lignes, 2 lignes complétées", () => {
    const a = lies("src/modules/navigation/NavFaden.jsx").split("\n"), b = git("src/modules/navigation/NavFaden.jsx").split("\n");
    expect(a.length).toBe(b.length);
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([14, 22]);
    expect(a[21]).toMatch(/aria-label=\{tt\("Brotkrumen"\)\}>\{neuUntenStil\(\)\}$/);
  });
  it("App.jsx et les fichiers épinglés : non touchés", () => {
    for (const p of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx"]) expect(ohneReiterEmoji(vorParcours(p, lies(p)), p) === git(p) ? "" : p).toBe("");
  });
});

describe("⑤ la feuille V2 (Mein Zwilling n'a pas de fil d'Ariane)", () => {
  it("AUS : seitenDazu() inchangé ; AN : la feuille en plus, à la fin", () => {
    karte = {}; const aus = seitenDazu();
    karte = { [NEU_UNTEN]: "aus" }; expect(seitenDazu()).toBe(aus);
    karte = { [NEU_UNTEN]: "an" }; expect(seitenDazu()).toBe(aus + neuUntenCss());
  });
  it("Anträge (24.12.) : la carte du Tausch qui attend reste en haut, après la règle générale", () => {
    const css = neuUntenCss(), oben = css.indexOf('.content>:is([data-anker="zwilling.antr"],[data-anker="stammdaten.planung_nach_vertrag"]){order:0}'); expect(oben).toBeGreaterThan(css.indexOf("){order:1}"));
  });
});
