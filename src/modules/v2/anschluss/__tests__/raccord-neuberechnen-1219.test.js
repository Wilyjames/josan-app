// RACCORD C1 n° 19 (compte 2, C2-RACCORDS-C1, lot I46) — concept 16.8 : `lauf` (anschluss/echt.js) appelle
// neuBewertungMerken après chaque calcul NEUF (clé concept:v2_neuberechnen_1219). AUS : rien gardé, `lauf` rend la même
// chose. AN : la comparaison avec la lecture d'avant est prête (letzteNeuBewertung). TZ=UTC et Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { lauf, _laufLeeren, _laufZaehler } from "../echt.js";
import { V2_NEUBERECHNEN, letzteNeuBewertung, _neuBewertungLeeren } from "../../zeit/neuBewertung168.js";
import { alsProfil } from "./_rechte.js";

alsProfil("chefin");
afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); _neuBewertungLeeren(); });
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const sicht = (l) => JSON.stringify({ a: l.a, r: l.r, g: l.g, woche: [...l.woche], buero: l.buero, v1: l.v1, von: l.von, bis: l.bis });
const zweiLaeufe = () => [lauf(echtStand()), lauf(MITTWOCH_NEIN())];

describe("raccord n° 19 · clé AUS = app identique", () => {
  it("absente, « aus », « AN » : rien n'est gardé ni calculé en plus (letzteNeuBewertung = null)", () => {
    for (const k of [{}, { [V2_NEUBERECHNEN]: "aus" }, { [V2_NEUBERECHNEN]: "AN" }]) {
      schalterLeserSetzen(() => k); _laufLeeren(); _neuBewertungLeeren();
      zweiLaeufe();
      expect(letzteNeuBewertung()).toBeNull();
    }
  });
  it("`lauf` rend exactement la même chose clé AUS et clé AN (le raccord ne touche pas le résultat), même nombre de calculs", () => {
    schalterLeserSetzen(() => ({}));
    const aus = zweiLaeufe().map(sicht); const nAus = _laufZaehler();
    _laufLeeren(); _neuBewertungLeeren();
    schalterLeserSetzen(() => ({ [V2_NEUBERECHNEN]: "an" }));
    const an = zweiLaeufe().map(sicht);
    expect(an).toEqual(aus);
    expect(_laufZaehler()).toBe(nAus);
  });
});

describe("raccord n° 19 · clé AN = effet : la comparaison 16.8 est prête après chaque lecture neuve", () => {
  it("1re lecture : tout est « à recalculer » (keine frühere Lesung) ; 2e lecture changée : recalcul nécessaire, changements objet par objet", () => {
    schalterLeserSetzen(() => ({ [V2_NEUBERECHNEN]: "an" }));
    lauf(echtStand());
    const erst = letzteNeuBewertung();
    expect(erst.grund).toBe("keine frühere Lesung");
    expect(erst.neuRechnen.length).toBeGreaterThan(0);
    lauf(MITTWOCH_NEIN());
    const zweit = letzteNeuBewertung();
    expect(zweit.noetig).toBe(true);
    expect(zweit.aenderungen.length).toBeGreaterThan(0);
  });
  it("le cache de `lauf` (même état, même jour) ne refait pas la comparaison", () => {
    schalterLeserSetzen(() => ({ [V2_NEUBERECHNEN]: "an" }));
    const s = MITTWOCH_NEIN();
    lauf(echtStand()); lauf(s);
    const avant = letzteNeuBewertung();
    lauf(s);
    expect(letzteNeuBewertung()).toBe(avant);
  });
});
