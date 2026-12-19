// ============================================================
//  C2-ECHT-13-19 (I158c) · §19.2 (glossaire de travail) sous echte_daten « an » — ansicht/glossar/V2Glossar.jsx.
//  Le glossaire n'a AUCUNE source de données : c'est une constante du code (zeit/glossar.js GLOSSAR, « PUR : aucun import »).
//  Il n'y a donc ni lecteur réel ni Kopie : ce banc prouve que, données réelles « an », l'écran montre les VRAIS termes du
//  code (pas une copie), sans [data-v2-kopie], identique à l'octet à données réelles AUS, et que la clé AUS ne monte rien.
//  Constat rendu au parent (BESOIN C1) : une liste vide n'affiche pas « nicht gelesen » (pas de source à lire) — à trancher
//  par C1 (exemption de la règle des vraies données pour une constante, ou clé nouvelle pour « Begriffe: nicht gelesen »).
//  Rejoué en UTC et Europe/Berlin.
//  Clé des vraies données : concept:v2_echte_daten_1217 = "an" (une chaîne), posée par ce banc.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { GLOSSAR } from "../../modules/v2/zeit/glossar.js";
import { V2Glossar, glossarDazu } from "../../modules/v2/ansicht/glossar/V2Glossar.jsx";
import { GLOSSAR_SCHALTER } from "../../modules/v2/ansicht/glossar/schalter.js";
import { ECHTE_DATEN, echtPruefen, kopieImHtml, htmlText } from "./_echt.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);
const bild = (el) => { const html = r(el); return { html, text: htmlText(html), kopie: kopieImHtml(html) }; };
const ECHT = GLOSSAR.flatMap((g) => [g.begriff, g.sinn]);

describe("§19.2 — echte_daten « an » : les vrais termes du code, aucune copie", () => {
  it("clé glossaire + echte_daten « an » (chaînes) : chaque terme et son sens, aucun pointeur de code, 0 [data-v2-kopie]", () => {
    karte({ [GLOSSAR_SCHALTER]: "an", [ECHTE_DATEN]: "an" });
    const b = bild(h("div", null, glossarDazu()));
    expect(GLOSSAR.length).toBeGreaterThan(10);
    expect(echtPruefen(b, { zeigt: ECHT, nie: ["erfunden", ...GLOSSAR.map((g) => g.code)] })).toEqual([]);
  });
  it("données réelles AN ou AUS : le glossaire est identique à l'octet (il ne lit rien)", () => {
    karte({ [GLOSSAR_SCHALTER]: "an", [ECHTE_DATEN]: "an" }); const an = r(h("div", null, glossarDazu()));
    karte({ [GLOSSAR_SCHALTER]: "an" }); const aus = r(h("div", null, glossarDazu()));
    expect(an).toBe(aus);
  });
  it("clé glossaire AUS (absente, « AN », « true », vide) : rien monté, même sous echte_daten « an »", () => {
    for (const w of [undefined, "AN", "true", ""]) {
      karte({ [ECHTE_DATEN]: "an", ...(w === undefined ? {} : { [GLOSSAR_SCHALTER]: w }) });
      expect(glossarDazu()).toBe(null);
    }
  });
});

describe("§19.2 — liste vide : rien d'inventé, 0 [data-v2-kopie] (« nicht gelesen » absent : BESOIN C1)", () => {
  it("begriffe = [] : aucun terme, aucune donnée brute, aucune copie", () => {
    karte({ [GLOSSAR_SCHALTER]: "an", [ECHTE_DATEN]: "an" });
    const b = bild(h(V2Glossar, { begriffe: [] }));
    expect(echtPruefen(b, { nie: ECHT })).toEqual([]);
    expect(b.html).not.toContain("<dt");
  });
});

describe("contre-épreuve — termes forcés sur une copie → le juge rougit", () => {
  it("une liste inventée à la place de GLOSSAR : les vrais termes manquent", () => {
    karte({ [GLOSSAR_SCHALTER]: "an", [ECHTE_DATEN]: "an" });
    const b = bild(h(V2Glossar, { begriffe: [{ begriff: "Kopie-Begriff", sinn: "erfunden" }] }));
    const f = echtPruefen(b, { zeigt: ECHT, nie: ["erfunden"] });
    expect(f.filter((x) => /valeur réelle absente/.test(x)).length).toBe(ECHT.length);
    expect(f).toContain("valeur de la Kopie affichée : « erfunden »");
  });
});
