// V2 · F-branchement (fenêtre V2, 18.12.2026) — F1 (mandat) et F3 (projektPruefen) dans gesamtPruefen, derrière
// concept:v2_modell_1218. ① Clé AUS = octet : sans `welt.modell`, gesamtPruefen rend exactement ce que rendait l'ancien code
// (témoin figé ./alt/gesamt-alt.js) ; le calcul réel (anschluss/echt.js lauf) est identique clé absente / « aus » / « ja ».
// ② Clé AN sans lecteur réel : « nicht gelesen », jamais une valeur inventée. ③ Avec des données : F1 et F3 agissent.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { gesamtPruefen, variante } from "../gesamt.js";
import { gesamtPruefen as altGesamt } from "./alt/gesamt-alt.js";
import { kriseWelt } from "../../ansicht/kriseWelt.js";
import { V2_MODELL, modellLesung } from "../../modell/schalter.js";
import { positionsSchluessel } from "../../modell/lv.js";
import { projekteLesen } from "../../dossier/lesen/projekte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { lauf, echteVerdikte, _laufLeeren } from "../../anschluss/echt.js";
import { _werkzeugeLeeren } from "../../anschluss/werkzeugTor.js";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";

beforeEach(() => { _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(null); });
afterAll(() => { schalterLeserSetzen(null); _laufLeeren(); _werkzeugeLeeren(); });

function zufall(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.teil = (l) => l.filter(() => f() < 0.4);
  return f;
}

describe("① clé AUS = octet", () => {
  it("200 mondes (crise, variantes tirées) : sans modell, la sortie est celle de l'ancien code", () => {
    const basis = kriseWelt();
    for (let k = 0; k < 200; k += 1) {
      const z = zufall(300 + k);
      const w = variante(basis, {
        ohneRessourcen: z.teil(basis.personal.ressourcen.map((r) => r.id)),
        ohneEngagements: z() < 0.3 ? ["C"] : [],
        ohneFahrzeuge: z.teil(basis.fahrzeug.fahrzeuge.map((f) => f.id)),
        aendern: (x) => { for (const e of x.engagements) if (z() < 0.3) e.geschuetzt = !e.geschuetzt; if (z() < 0.3) x.betten = null; },
      });
      for (const modell of [undefined, null, "an", 0]) expect(gesamtPruefen({ ...w, modell }), `Welt ${k}`).toEqual(altGesamt(w));
    }
  });
  it("calcul réel (lauf) : clé absente, « aus », « ja » → identiques et sans `modell` ; aucun lecteur appelé", () => {
    const S = echtStand();
    const ref = lauf(S, { heute: "2026-12-16" });
    expect(ref.g.modell).toBeUndefined();
    expect(ref.welt.modell).toBeUndefined();
    for (const w of ["aus", "ja", "AN", true]) {
      _laufLeeren();
      schalterLeserSetzen(() => ({ [V2_MODELL]: w }));
      const l = lauf(S, { heute: "2026-12-16" });
      expect(l.g, String(w)).toEqual(ref.g);
      expect(l.welt, String(w)).toEqual(ref.welt);
      expect(echteVerdikte(S, { heute: "2026-12-16" })).toEqual((() => { _laufLeeren(); schalterLeserSetzen(null); return echteVerdikte(S, { heute: "2026-12-16" }); })());
    }
  });
});

describe("② clé AN, aucun lecteur réel : « nicht gelesen », jamais une valeur inventée", () => {
  it("le domaine projekt est « zu bestätigen » partout ; la protection du plan ne bouge pas ; le personnel est inchangé", () => {
    const S = echtStand();
    const aus = lauf(S, { heute: "2026-12-16" });
    _laufLeeren();
    schalterLeserSetzen(() => ({ [V2_MODELL]: "an" }));
    const an = lauf(S, { heute: "2026-12-16" });
    expect(an.welt.modell).toEqual(modellLesung({ von: an.von }));
    expect(an.g.personal).toEqual(aus.g.personal);
    expect(an.g.modell.auftraegeGelesen).toBe(false);
    expect(an.g.modell.mandat.fragen).toEqual([{ feld: "art", text: "Art der Anfrage nicht gelesen", entscheidet: true }]);
    for (const e of an.g.jeEngagement) {
      expect(e.domaene.projekt.zustand).toBe("zu_bestaetigen");
      expect(e.domaene.projekt.gruende.map((g) => g.text)).toEqual(["Projektzuordnung nicht gelesen", "keine LV-Position angegeben"]);
      expect(e.zustand).not.toBe("bereit");
      const vor = aus.g.jeEngagement.find((x) => x.engagementId === e.engagementId);
      expect(e.geschuetzt).toBe(vor.geschuetzt);
    }
  });
});

describe("③ avec des données : F1 protège la commande ferme, F3 juge le projet", () => {
  const NACHT = kriseWelt().engagements[0].segment;
  const POS = { projektId: "P1", losId: "L1", positionId: "01", einheit: "Std.", menge: 40, bedingungenBestaetigt: true };
  const KEY = positionsSchluessel(POS);
  const los = { art: "los", projekt: { id: "P1" }, los: { id: "L1" } };
  const welt = () => {
    const w = kriseWelt();
    for (const e of w.engagements) e.lv = { positionKey: KEY, menge: 24, einheit: "Std." };
    w.modell = {
      auftraege: [{ engagementId: "A", art: "angefragt", prioritaet: 2 }, { engagementId: "C", art: "fest", prioritaet: 1 }],
      zuordnung: projekteLesen(["A", "B", "C"].map((engagementId) => ({ engagementId, segment: NACHT, ergebnis: los }))),
      positionen: [POS], abgerufen: { [KEY]: { menge: 0, einheit: "Std.", abrufe: [] } }, regeln: [], tag: "2026-12-14",
    };
    return w;
  };
  it("F1 : C (ferme) devient protégé, A (demandé) ne l'est plus, B sans Auftrag garde la protection du plan", () => {
    const g = gesamtPruefen(welt());
    const geschuetzt = Object.fromEntries(g.jeEngagement.map((e) => [e.engagementId, e.geschuetzt]));
    expect(geschuetzt).toEqual({ A: false, B: true, C: true });
    expect(g.modell.mandat.geschuetzt).toEqual(["C"]);
    expect(g.modell.mandat.ziel.neue).toEqual(["A"]);
  });
  it("F3 : 40 Std. autorisées, 24 par engagement, consommées par priorité (C puis A) ; B sans priorité dépasse", () => {
    const g = gesamtPruefen(welt());
    const p = Object.fromEntries(g.modell.projekt.map((v) => [v.engagementId, [v.zustand, v.frei]]));
    expect(p).toEqual({ C: ["bereit", 40], A: ["nicht_moeglich", 16], B: ["nicht_moeglich", 16] });
    const a = g.jeEngagement.find((e) => e.engagementId === "A");
    expect(a.zustand).toBe("nicht_moeglich");
    expect(a.blockiert).toContain("projekt");
  });
});
