// DESIGN TB.2 lot 2 (25.11.2026) — décisions n° 1, 2, 3 sous la clé PROPRE `tagesbericht:design` (client seul).
//   ① Clé AUS (absente, « aus », sans le module) : Mein Tagesbericht = les octets rendus sans la clé, toutes vues.
//   ② Clé AN, vue « Tag », sa propre saisie : .tb-zwei (oben · arbeit · unten), le Leitsatz EN BAS, une seule fois.
//   ③ Clé AN en lecture d'un autre, ou hors vue « Tag » : l'écran d'hier (aucune .tb-zwei).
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
vi.mock("../../gemeinsam/enteteModell.js", () => ({ useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import { LEITSATZ } from "../konstanten.js";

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
  it("③ clé AN : la vue Monat et la lecture d'un autre gardent leur écran, le Leitsatz passe en bas (décision n° 2)", () => {
    karte({ ...MODUL, "tagesbericht:design": "an" });
    const jetzt = FAELLE();
    for (const h of [jetzt.lesen, jetzt.monat]) {
      expect(h).not.toContain("tb-zwei");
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
    const arbeit = an.slice(an.indexOf('class="tb-zwei-arbeit"'));
    expect(arbeit).not.toContain('class="tb-vertr"');
  });
});
