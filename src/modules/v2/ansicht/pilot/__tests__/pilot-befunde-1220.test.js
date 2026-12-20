// Lot 24 (concept 17.3) · concept:v2_pilot_befunde_1220 — compteurs réels du pilote, livrée AUS.
//  ① AUS (défaut, valeur fausse) : pilotDaten rend exactement la forme d'af681c95c5 (toEqual, mêmes clés, befunde absent).
//  ② AN : les compteurs viennent des verdicts de recette (p3AusRecette) ; un cas sans verdict = « nicht gemessen », jamais 0 ;
//     « geschützt verschoben » et « Pilot erzeugt Akt » restent non mesurés ; le verdict du plan n'est jamais « weiter ».
//  ③ le plan : une ligne de clé, une fiche ; aucun montant, aucun nom.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { pilotDaten, V2_PILOT_BEFUNDE, befundeAn } from "../pilotDaten.js";
import { aussetzenPruefen } from "../../../pilot/pilot1218.js";
import { SCHLUESSEL } from "../../../pilot/plan.js";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const GEMESSEN = { stand: "gemessen", register: [{ id: "x", motiv: null }], kriterium: { erfuellt: false } };
const stub = { vergleichen: () => GEMESSEN, verdikte: () => [{ zustand: "bereit" }] };
const gruen = () => ({ ergebnis: "vert", utc: "3/3", berlin: "3/3", rev: "abc1234", datum: "2026-12-20" });

describe("① clé AUS : sortie d'hier à l'octet", () => {
  const HIER = { vergleich: GEMESSEN, v2: [{ zustand: "bereit" }], abweichungen: GEMESSEN.register, uebergang: { kritische_erklaert: false }, befunde: undefined };
  it.each([[() => false], [() => undefined], [() => "an"], [() => 1]])("an=%#", (an) => {
    const d = pilotDaten({}, "2026-12-22", { ...stub, an, lesen: gruen });
    expect(d).toEqual(HIER);
    expect(Object.keys(d)).toEqual(Object.keys(HIER));
    expect(d.befunde).toBeUndefined();
    expect("befundeQuellen" in d).toBe(false);
  });
  it("sans option : la clé absente de la carte = AUS", () => {
    schalterLeserSetzen(() => ({}));
    expect(befundeAn()).toBe(false);
    expect(pilotDaten({}, "2026-12-22", stub).befunde).toBeUndefined();
    schalterLeserSetzen(() => ({ [V2_PILOT_BEFUNDE]: "AN" }));
    expect(befundeAn()).toBe(false);
    schalterLeserSetzen(null);
  });
  it("vergleich non mesuré : AUS identique à l'ancien code", () => {
    const d = pilotDaten({}, "x", { vergleichen: () => null, verdikte: () => { throw new Error("jamais"); }, an: () => false });
    expect(d).toEqual({ vergleich: null, v2: null, abweichungen: undefined, uebergang: { kritische_erklaert: null }, befunde: undefined });
  });
});

describe("② clé AN : compteurs réels", () => {
  const an = () => true;
  it("tous les verdicts verts : trois groupes à 0, deux non mesurés", () => {
    const d = pilotDaten({}, "2026-12-22", { ...stub, an, lesen: gruen });
    expect(d.befunde).toEqual({ doppelteWirkung: 0, vertraulichSichtbar: 0, simulationSchreibt: 0 });
    expect(d.befundeQuellen.map((q) => q.key)).toEqual(["geschuetztVerschoben", "doppelteWirkung", "vertraulichSichtbar", "simulationSchreibt", "pilotErzeugtAkt"]);
    const a = aussetzenPruefen(d.befunde);
    expect(a.urteil).toBe("unklar");
    expect(a.nichtGemessen).toHaveLength(2);
  });
  it("un cas rouge est compté ; Berlin incomplet = rouge", () => {
    const lesen = (id) => (id === "R30" ? { ergebnis: "rot", utc: "3/3", berlin: "3/3" } : id === "R16" ? { ergebnis: "vert", utc: "3/3", berlin: "2/3" } : gruen());
    const d = pilotDaten({}, "2026-12-22", { ...stub, an, lesen });
    expect(d.befunde).toEqual({ doppelteWirkung: 1, vertraulichSichtbar: 1, simulationSchreibt: 0 });
    expect(aussetzenPruefen(d.befunde).urteil).toBe("aussetzen");
  });
  it("sans verdict : « nicht gemessen », jamais 0 ; lecture qui échoue idem", () => {
    for (const lesen of [() => null, () => { throw new Error("x"); }]) {
      const d = pilotDaten({}, "2026-12-22", { ...stub, an, lesen });
      expect(d.befunde).toEqual({});
      expect(aussetzenPruefen(d.befunde).urteil).toBe("unklar");
    }
  });
  it("un groupe sans verdict à côté d'un rouge : le rouge compte, l'autre reste non mesuré", () => {
    const lesen = (id) => (id === "R33" ? { ergebnis: "rot", utc: "1/1", berlin: "1/1" } : null);
    expect(pilotDaten({}, "2026-12-22", { ...stub, an, lesen }).befunde).toEqual({ simulationSchreibt: 1 });
  });
});

describe("③ plan, fiche, garde", () => {
  it("une ligne dans plan.js, une fiche", () => {
    expect(SCHLUESSEL.filter((s) => s.key === V2_PILOT_BEFUNDE)).toHaveLength(1);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/concept-v2-pilot-befunde-1220.md"), "utf8");
    expect(f).toContain(V2_PILOT_BEFUNDE);
    expect(f).toMatch(/AUS/);
  });
  it("source : ni écriture, ni réseau, ni paie", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/v2/ansicht/pilot/pilotDaten.js"), "utf8");
    expect(s).not.toMatch(/supabase|fetch\(|localStorage|\.insert\(|\.update\(|lohn/i);
  });
});
