// ============================================================
//  M9 (01.12) · LOT g ④ — KwWahl (Verlauf › « Woche (KW) ») : effacer la KW, changer d'année sans KW.
//  Hier (MOBIL-B) : l'option vide disparaissait dès qu'une KW était choisie (plus moyen d'effacer), et changer
//  d'année sans KW posait la KW 1 (kwJahrWechseln("", j) = « j-W01 ») — le filtre se mettait sur une semaine
//  que personne n'avait choisie. AN (`ui:fuenf_maengel_1201`) : l'option vide reste ; l'année change seule.
//  Le composant est appelé tel quel, ses hooks servis par un faux React (pas de DOM dans ce dépôt).
//  ROUGE sans le correctif. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const H = vi.hoisted(() => ({ zustaende: [], i: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R,
    useState: (init) => { const k = H.i++; if (!(k in H.zustaende)) H.zustaende[k] = typeof init === "function" ? init() : init;
      return [H.zustaende[k], (v) => { H.zustaende[k] = typeof v === "function" ? v(H.zustaende[k]) : v; }]; } };
});
const { default: KwWahl } = await import("../../modules/verlauf/components/KwWahl.jsx");
const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");

/** Rend le composant (appel direct) ; rend { jahr, nummer } : les deux JosanWahl et leurs options. */
function rendern(value, gesendet) {
  H.i = 0;
  const el = KwWahl({ value, heuteJahr: 2026, onChange: (e) => gesendet.push(e.target.value) });
  const [jahr, nummer] = [].concat(el.props.children).filter((c) => c && c.props);
  const opts = (w) => [].concat(...[].concat(w.props.children)).filter((c) => c && c.type === "option").map((o) => o.props.value);
  return { jahr, nummer, jahrWert: jahr.props.value, nummerOptionen: opts(nummer), jahrOptionen: opts(jahr) };
}
const karte = (an) => schalterLeserSetzen(() => (an ? { "ui:fuenf_maengel_1201": "an" } : {}));
beforeEach(() => { H.zustaende = []; });
afterEach(() => schalterLeserSetzen(null));

describe("M9 ④ · KwWahl", () => {
  it("AUS : KW choisie → pas d'option vide ; année sans KW → KW 1 posée (le comportement d'hier)", () => {
    karte(false); const g = [];
    expect(rendern("2026-W48", g).nummerOptionen[0]).toBe("1");
    rendern("", g).jahr.props.onChange({ target: { value: "2025" } });
    expect(g).toEqual(["2025-W01"]);
  });
  it("AN : KW choisie → l'option vide est là, et la choisir efface la KW", () => {
    karte(true); const g = [];
    const v = rendern("2026-W48", g);
    expect(v.nummerOptionen[0]).toBe("");
    expect(v.nummerOptionen).toContain("48");
    v.nummer.props.onChange({ target: { value: "" } });
    expect(g).toEqual([""]);
  });
  it("AN : changer d'année SANS KW ne pose pas la KW 1 ; l'année choisie reste affichée", () => {
    karte(true); const g = [];
    rendern("", g).jahr.props.onChange({ target: { value: "2024" } });
    expect(g).toEqual([]);
    const v = rendern("", g);
    expect(v.jahrWert).toBe("2024");
    expect(v.nummerOptionen[0]).toBe("");
    v.nummer.props.onChange({ target: { value: "52" } });
    expect(g).toEqual(["2024-W52"]);
  });
  it("AN : avec une KW, changer d'année garde la KW (règle d'hier, bornée)", () => {
    karte(true); const g = [];
    rendern("2026-W53", g).jahr.props.onChange({ target: { value: "2027" } });
    expect(g).toEqual(["2027-W52"]);
  });
  it("AN : effacer la KW garde l'année de la KW effacée", () => {
    karte(true); const g = [];
    rendern("2023-W10", g).nummer.props.onChange({ target: { value: "" } });
    expect(rendern("", g).jahrWert).toBe("2023");
  });
  it("AN : le PARENT remet value à \"\" (filtre réinitialisé) → l'année gardée s'efface, retour à l'année courante (réserve M3 (4))", () => {   // M9 (01.12) : g-2
    karte(true); const g = [];
    rendern("", g).jahr.props.onChange({ target: { value: "2024" } });
    rendern("", g).nummer.props.onChange({ target: { value: "52" } });
    expect(g).toEqual(["2024-W52"]);
    expect(rendern("2024-W52", g).jahrWert).toBe("2024");
    expect(rendern("", g).jahrWert).toBe("2026");   // hier : 2024 — l'année sans KW survivait à la remise à zéro du parent
  });
  it("AN : l'effacement venu d'ici n'est pas pris pour une remise à zéro du parent", () => {   // M9 (01.12) : g-2
    karte(true); const g = [];
    rendern("2023-W10", g).nummer.props.onChange({ target: { value: "" } });
    expect(rendern("", g).jahrWert).toBe("2023");
    expect(rendern("", g).jahrWert).toBe("2023");
  });
});
