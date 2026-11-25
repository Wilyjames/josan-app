// DESIGN TB.2 lot 2 (25.11.2026) — décisions n° 1, 2, 3 sous la clé PROPRE `tagesbericht:design` (client seul).
//   ① Clé AUS (absente, « aus », sans le module) : Mein Tagesbericht = les octets rendus sans la clé, toutes vues.
//   ② Clé AN, vue « Tag », sa propre saisie : .tb-zwei (oben · arbeit · unten), le Leitsatz EN BAS, une seule fois.
//   ③ Clé AN en lecture d'un autre : l'écran d'hier (aucune .tb-zwei), le Leitsatz en bas. Hors vue « Tag » (sa propre
//      saisie) : la MÊME charpente que Tag, en une colonne (.tb-zwei sans data-tag) — R1 du k97p M3 (2cos).
//   ⑤ R1 (M3, 2cos) : sa propre saisie, clé AN — Tag, KW, Monat, Jahr rendent la MÊME charpente d'enfants (balise, classe,
//      rôle) dans div.tb-modul et dans .tb-zwei : React ne démonte plus la tablist ni l'Übergabe au changement de vue.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ bandAn: false, bericht: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: () => Promise.resolve(false) }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: () => Promise.resolve({}), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => {},
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useHinweis: () => ({ hinweis: null, laedt: false, fehler: null }),
  useVertretung: () => ({ vertretung: null, laedt: false, fehler: null }),
  useFensterSchreiben: () => ({ schreiben: () => Promise.resolve({}), laeuft: false, fehler: null }),
  useKannNicht: () => ({ kannNicht: () => Promise.resolve({}), laeuft: false, fehler: null }),
  vertretungNeuLaden: () => {},
}));
vi.mock("../auftragDienst.js", async (o) => ({ ...(await o()), auftraegeLaden: () => Promise.resolve([]), auftragQuittieren: () => Promise.resolve({}) }));
// NIT1 du k97p M3 lot 3 (prr6) : un témoin à la place des Aufträge du jour, pour garder leur place dans le contexte
vi.mock("../components/AuftraegeBlock.jsx", () => ({ default: () => <div className="tb-auftr-zeuge" /> }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import { LEITSATZ } from "../konstanten.js";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";

const MO = "2026-11-23";
const MODUL = { "tagesbericht:modul": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const mein = (p = {}) => renderToStaticMarkup(<MeinTagesbericht heute={MO} {...p} />);
const FAELLE = () => ({
  tag: mein({ ansicht: "tag" }),
  monat: mein({ ansicht: "monat" }),
  lesen: mein({ profil: "p-x", nurLesen: true, bandMelden: false, ansicht: "tag" }),
  band: (() => { D.bandAn = true; const h = mein({ ansicht: "tag" }); D.bandAn = false; return h; })(),
});
const vorkommen = (h, s) => h.split(s).length - 1;
// la charpente : les enfants directs de div.tb-modul et de .tb-zwei (balise · classe · rôle), dans l'ordre — ce que
// React compare pour garder ou remonter un sous-arbre. Les attributs d'état (aria-selected, data-tag…) n'y comptent pas.
function charpente(html) {
  const re = /<(\/?)([a-z0-9]+)([^>]*?)(\/?)>/g, VIDE = new Set(["input", "br", "img", "hr", "meta", "link"]);
  const pile = [], aus = [];
  let m, tiefeModul = -1, tiefeZwei = -1;
  while ((m = re.exec(html))) {
    const [, zu, tag, attr, selbst] = m;
    if (zu) { pile.pop(); if (pile.length === tiefeZwei) tiefeZwei = -1; continue; }
    const klasse = (attr.match(/class="([^"]*)"/) || [])[1] || "";
    const rolle = (attr.match(/role="([^"]*)"/) || [])[1] || "";
    const d = pile.length;
    if (tiefeModul < 0 && /(^| )tb-modul( |$)/.test(klasse)) tiefeModul = d;
    else if (d === tiefeModul + 1 && tiefeModul >= 0) aus.push(`${tag}.${klasse}@${rolle}`);
    else if (tiefeZwei >= 0 && d === tiefeZwei + 1) aus.push(`  ${tag}.${klasse}@${rolle}`);
    if (tiefeModul >= 0 && d === tiefeModul + 1 && klasse.split(" ").includes("tb-zwei")) tiefeZwei = d;
    if (!selbst && !VIDE.has(tag)) pile.push(tag);
  }
  return aus;
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-23T10:00:00Z")); D.bandAn = false; D.bericht = null; });
afterEach(() => { vi.useRealTimers(); karte(undefined); });

describe("Design TB.2 lot 2 · le jour au PC", () => {
  it.each([
    ["« aus »", { ...MODUL, "tagesbericht:design": "aus" }],
    ["autre valeur", { ...MODUL, "tagesbericht:design": "AN" }],
    ["sans le module", { "tagesbericht:design": "an" }],
  ])("① clé AUS (%s) : les octets rendus sans la clé", (_n, k) => {
    karte(k["tagesbericht:modul"] ? MODUL : undefined);
    const hier = FAELLE();
    karte(k);
    const jetzt = FAELLE();
    for (const n of Object.keys(hier)) {
      expect(jetzt[n], n).toBe(hier[n]);
      expect(jetzt[n], n).not.toContain("tb-zwei");
    }
  });
  it("② clé AN, vue Tag : deux zones, contexte en tête, le Leitsatz en bas une seule fois", () => {
    karte({ ...MODUL, "tagesbericht:design": "an" });
    for (const h of [FAELLE().tag, FAELLE().band]) {
      expect(h).toContain('data-design="ja"');
      expect(h).toContain('class="tb-zwei"');
      expect(h).toContain('class="tb-zwei-oben"');
      expect(h).toContain('class="tb-zwei-arbeit"');
      expect(vorkommen(h, LEITSATZ)).toBe(1);
      expect(h.indexOf("tb-leitsatz-fuss")).toBeGreaterThan(h.indexOf("tb-zwei-arbeit"));
      expect(h.indexOf("tb-zwei-oben")).toBeLessThan(h.indexOf("tb-zwei-arbeit"));
      expect(h).not.toMatch(/<select/);
    }
  });
  it("③ clé AN : la lecture d'un autre garde son écran ; la vue Monat, une colonne ; le Leitsatz en bas (décision n° 2)", () => {
    karte({ ...MODUL, "tagesbericht:design": "an" });
    const jetzt = FAELLE();
    expect(jetzt.lesen).not.toContain("tb-zwei");
    expect(jetzt.monat).toContain('class="tb-zwei"');
    expect(jetzt.monat).not.toContain('data-tag="ja"');
    expect(jetzt.tag).toContain('data-tag="ja"');
    for (const h of [jetzt.lesen, jetzt.monat]) {
      expect(vorkommen(h, LEITSATZ)).toBe(1);
      expect(h).toContain("tb-leitsatz-fuss");
    }
  });
  it("④ lot 3 : Meine Vertretung passe dans la colonne de contexte ; AUS : au-dessus du jour (les Aufträge suivent la même voie, sans liste en démo)", () => {
    D.bericht = { profil_id: "p-ich", standard: { von: "09:00", bis: "17:30" }, person: {}, funktionen: [], zuordnungen: [], themen: [], tage: [] };
    const k = { ...MODUL, "tagesbericht:vertretung": "an", "tagesbericht:auftrag": "an" };
    karte(k);
    const aus = mein({ ansicht: "tag" });
    expect(aus).toContain('class="tb-vertr"');
    expect(aus).not.toContain("tb-zwei");
    karte({ ...k, "tagesbericht:design": "an" });
    const an = mein({ ansicht: "tag" });
    const oben = an.slice(an.indexOf('class="tb-zwei-oben"'), an.indexOf('class="tb-zwei-arbeit"'));
    expect(oben).toContain('class="tb-vertr"');
    expect(oben).toContain('class="tb-auftr-zeuge"');
    expect(oben).toContain('aria-label="Kontext des Tages"');
    const arbeit = an.slice(an.indexOf('class="tb-zwei-arbeit"'));
    expect(arbeit).not.toContain('class="tb-vertr"');
    expect(arbeit).not.toContain('class="tb-auftr-zeuge"');
    // AUS : les Aufträge au-dessus du jour, comme hier
    expect(aus).toContain('class="tb-auftr-zeuge"');
    // l'ordre du contexte (lot 3) : Vertretung avant les Aufträge (l'Übergabe, entre les deux, ne rend rien sans note en SSR)
    expect(oben.indexOf('class="tb-auftr-zeuge"')).toBeGreaterThan(oben.indexOf('class="tb-vertr"'));
  });
  it("⑤ R1 (M3) : Tag, KW, Monat, Jahr — la même charpente d'enfants, donc ni focus ni saisie Übergabe perdus", () => {
    D.bericht = { profil_id: "p-ich", standard: { von: "09:00", bis: "17:30" }, person: {}, funktionen: [], zuordnungen: [], themen: [], tage: [] };
    karte({ ...MODUL, "tagesbericht:uebergabe": "an", "tagesbericht:vertretung": "an", "tagesbericht:design": "an" });
    for (const bandAn of [false, true]) {
      D.bandAn = bandAn;
      const [tag, ...rest] = ["tag", "kw", "monat", "jahr"].map((a) => charpente(mein({ ansicht: a })));
      expect(tag.length).toBeGreaterThan(3);
      for (const r of rest) expect(r).toEqual(tag);
    }
  });
  it("⑥ R2 / NIT2 du k97p M3 lot 3 (prr6) : MonatsMatrix — les chiffres (button) à droite aussi, et seulement sous data-design", () => {
    const regeln = TAGESBERICHT_CSS.replace(/\/\*[\s\S]*?\*\//g, "").split("}").map((x) => x.trim()).filter(Boolean);
    const rechts = regeln.filter((x) => /tb-matrix\[data-matrix\]/.test(x) && /text-align:\s*right/.test(x));
    expect(rechts.length).toBeGreaterThan(0);
    for (const regel of rechts) for (const sel of regel.slice(0, regel.indexOf("{")).split(/,(?![^(]*\))/))
      expect(sel.trim().startsWith(".tb-modul[data-design]"), sel).toBe(true);
    expect(rechts.some((x) => /button\.tb-matrix-zelle/.test(x.slice(0, x.indexOf("{"))))).toBe(true);
  });
});
