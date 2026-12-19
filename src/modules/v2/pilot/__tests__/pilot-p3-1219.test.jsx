// ============================================================
//  C2-PILOT-P3 (lot I21, 19.12.2026) — concept 17.3 (l. 1336, quatre motifs de suspension), concept 17.4 :
//  P3 branché sur des mesures RÉELLES qui existent déjà (verdicts de recette, recette/geprueft.gen.js), derrière
//  concept:v2_pilot_p3_1219 (AUS).
//  ① clé AUS (absente, "aus", autre valeur) : p3Messung = null ; modèle et balisage de la carte identiques à l'octet ;
//  ② clé AN, verdicts réels : idempotence, espions, visibilité mesurés (0 cas rouge) ; « geschützt verschoben » reste
//     « nicht gemessen » → urteil « unklar », jamais « weiter » ;
//  ③ cas rouge → compté, « aussetzen » ; cas sans verdict → « nicht gemessen » ; UTC/Berlin incomplet = rouge ;
//  ④ source toujours dite : « Recette (Testumgebung), im Betrieb nicht gemessen » ;
//  ⑤ aucun <select>, pas de px sauf 1px ; module pur (aucun réseau, aucune base, aucune paie).
// ============================================================
import { describe, it, expect, afterEach } from "vitest"; import "../../../../lib/rechte.js"; import "../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans la porte kern/appTor.js (hatRecht, meineProfile)
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Pilot } from "../../ansicht/pilot/V2Pilot.jsx";
import { PilotBrancheTor, PilotBrancheInhalt } from "../../ansicht/pilotbranche/PilotBranche.jsx";
import { brancheModell } from "../branche.js";
import { aussetzenPruefen, AUSSETZ_GRUENDE } from "../pilot1218.js";
import { p3Messung, p3AusRecette, P3_FAELLE, V2_PILOT_P3, UMGEBUNG, fallStand, quelleText } from "../p3Messung.js";
import { GEPRUEFT } from "../../recette/geprueft.gen.js";

afterEach(() => schalterLeserSetzen(null));

const PILOT = "concept:v2_pilot_1218";
const PROPS = { karte: {}, heute: "2026-12-22", ich: { drole: "chefin", id: "k" } };
const GRUEN = (id) => ({ rev: "abc1234567", datum: "2026-12-18 21:50 UTC (x)", utc: "2/2", berlin: "2/2", ergebnis: "vert", id });

describe("concept 17.3 — ① clé concept:v2_pilot_p3_1219 AUS : sortie P3 identique à l'octet", () => {
  for (const wert of [undefined, "aus", "AN", "ja", true]) {
    it(`valeur ${String(wert)} : p3Messung null ; modèle et carte identiques à l'appel d'avant`, () => {
      const karte = { [PILOT]: "an" };
      if (wert !== undefined) karte[V2_PILOT_P3] = wert;
      schalterLeserSetzen(() => karte);
      expect(p3Messung()).toBe(null);
      const vorher = brancheModell({ karte: PROPS.karte, heute: PROPS.heute, ich: PROPS.ich, vergleich: null });
      expect(vorher).not.toHaveProperty("p3Quellen");
      expect(vorher.p3.urteil).toBe("unklar");
      expect(vorher.p3.nichtGemessen).toHaveLength(5);   // C2-SENS-ESSAI-N : 4 motifs du 17.3 + le 5e de B (17.4 l. 1342)
      const html = renderToStaticMarkup(h(PilotBrancheTor, PROPS));
      expect(html).toBe(renderToStaticMarkup(h(PilotBrancheInhalt, { m: vorher })));
      expect(html).not.toContain("data-p3-quellen");
      expect(html).toContain('data-p3="unklar"');
    });
  }
  it("écran Pilot complet : même balisage avec ou sans la clé P3 à « aus »", () => {
    schalterLeserSetzen(() => ({ [PILOT]: "an" }));
    const a = renderToStaticMarkup(h(V2Pilot, { ich: { drole: "chefin" }, heute: "2026-12-22" }));
    schalterLeserSetzen(() => ({ [PILOT]: "an", [V2_PILOT_P3]: "aus" }));
    const b = renderToStaticMarkup(h(V2Pilot, { ich: { drole: "chefin" }, heute: "2026-12-22" }));
    expect(a.length).toBeGreaterThan(500);
    expect(b).toBe(a);
  });
});

describe("concept 17.3 — ② clé AN, verdicts réels de la recette", () => {
  it("idempotence, espions, visibilité : chaque cas a un verdict réel dans geprueft.gen.js", () => {
    for (const k of ["doppelteWirkung", "vertraulichSichtbar", "simulationSchreibt"]) {
      expect(P3_FAELLE[k].length).toBeGreaterThan(0);
      for (const id of P3_FAELLE[k]) expect(GEPRUEFT[id], id).toBeTruthy();
    }
    expect(P3_FAELLE.geschuetztVerschoben).toEqual([]);
    expect(P3_FAELLE.pilotErzeugtAkt).toEqual([]);   // C2-SENS-ESSAI-N : aucun cas de recette ne mesure un acte du pilote
  });
  it("compteurs = cas rouges ; « geschützt verschoben » non mesuré → urteil « unklar », jamais « weiter »", () => {
    const r = p3Messung({ an: () => true });
    const erwartet = (k) => P3_FAELLE[k].filter((id) => fallStand(GEPRUEFT[id]) === "rot").length;
    for (const k of ["doppelteWirkung", "vertraulichSichtbar", "simulationSchreibt"]) expect(r.befunde[k]).toBe(erwartet(k));
    expect(r.befunde).not.toHaveProperty("geschuetztVerschoben");
    expect(r.befunde).not.toHaveProperty("pilotErzeugtAkt");
    const p3 = aussetzenPruefen(r.befunde);
    expect(p3.nichtGemessen).toEqual(["Eine Variante hat eine geschützte Zuteilung still verschoben: nicht gemessen",
      "Der Pilot hat eine Zuteilung, Buchung oder Nachricht erzeugt: nicht gemessen"]);   // C2-SENS-ESSAI-N : 5e motif (B)
    expect(p3.urteil).toBe(p3.aussetzen ? "aussetzen" : "unklar");
  });
  it("carte AN : P3 alimenté, sources affichées avec la révision testée et l'environnement", () => {
    schalterLeserSetzen(() => ({ [PILOT]: "an", [V2_PILOT_P3]: "an" }));
    const html = renderToStaticMarkup(h(PilotBrancheTor, PROPS));
    expect(html).toContain("data-p3-quellen");
    expect(html).toContain("Recette R16, R17, R18, R22, R25");
    expect(html).toContain("Recette R30, R31, R32");
    expect(html).toContain("Recette R33, R34");
    expect(html).toContain(`Stand ${GEPRUEFT.R18.rev}`);
    expect(html).toContain("keine Messung vorhanden");
    expect(html).toContain(UMGEBUNG);
    expect(html).not.toContain('data-p3="weiter"');
    const sektion = html.slice(html.indexOf('data-pilot="branche-aussetzen"'), html.indexOf('data-pilot="branche-passage"'));
    expect(sektion.match(/nicht gemessen<\/li>/g) || []).toHaveLength(2);   // C2-SENS-ESSAI-N : geschützt verschoben + Pilot erzeugt Akt
  });
});

describe("concept 17.3 — ③ rouge, absent, incomplet", () => {
  const welt = (sonder) => (id) => (id in sonder ? sonder[id] : GRUEN(id));
  it("tout vert → 0 partout (sauf le motif sans cas)", () => {
    const r = p3AusRecette(welt({}));
    expect(r.befunde).toEqual({ doppelteWirkung: 0, vertraulichSichtbar: 0, simulationSchreibt: 0 });
    expect(aussetzenPruefen(r.befunde).urteil).toBe("unklar");
  });
  it("un cas rouge (R18 : second effet) → 1, aussetzen", () => {
    const r = p3AusRecette(welt({ R18: { ...GRUEN("R18"), ergebnis: "rouge" } }));
    expect(r.befunde.doppelteWirkung).toBe(1);
    const p3 = aussetzenPruefen(r.befunde);
    expect(p3.urteil).toBe("aussetzen");
    expect(p3.gruende).toEqual(["Eine Anfrage hat zwei Wirkungen erzeugt (1×)"]);
    expect(quelleText(r.quellen.find((q) => q.key === "doppelteWirkung"))).toContain("1 rot (R18)");
  });
  it("UTC ou Berlin incomplet = rouge, même si « vert »", () => {
    expect(fallStand({ ...GRUEN("x"), berlin: "5/6" })).toBe("rot");
    expect(fallStand({ ...GRUEN("x"), utc: "0/0" })).toBe("rot");
    expect(p3AusRecette(welt({ R31: { ...GRUEN("R31"), utc: "0/1" } })).befunde.vertraulichSichtbar).toBe(1);
  });
  it("un cas sans verdict → « nicht gemessen », jamais 0 ; mais un rouge à côté compte", () => {
    const r = p3AusRecette(welt({ R34: null }));
    expect(r.befunde).not.toHaveProperty("simulationSchreibt");
    expect(quelleText(r.quellen.find((q) => q.key === "simulationSchreibt"))).toBe("Recette R33, R34: nicht gemessen (R34 ohne Ergebnis)");
    const r2 = p3AusRecette(welt({ R34: null, R33: { ...GRUEN("R33"), ergebnis: "rouge" } }));
    expect(r2.befunde.simulationSchreibt).toBe(1);
  });
  it("lecture qui échoue → tout « nicht gemessen »", () => {
    const r = p3AusRecette(() => { throw new Error("x"); });
    expect(r.befunde).toEqual({});
    expect(aussetzenPruefen(r.befunde).nichtGemessen).toHaveLength(5);   // C2-SENS-ESSAI-N : 5 motifs
  });
});

describe("concept 17.3 — ⑤ interface et pureté", () => {
  it("aucun <select>, pas de px sauf 1px (carte AN)", () => {
    schalterLeserSetzen(() => ({ [PILOT]: "an", [V2_PILOT_P3]: "an" }));
    const html = renderToStaticMarkup(h(PilotBrancheTor, PROPS));
    expect(html).not.toMatch(/<select/i);
    expect((html.match(/\d+(\.\d+)?px/g) || []).filter((x) => x !== "1px")).toEqual([]);
  });
  it("p3Messung.js : aucun réseau, aucune base, aucune écriture, aucune paie", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../p3Messung.js"), "utf8");
    const imports = [...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1]);
    expect(imports).toEqual(["../../../lib/schalterKarte.js", "../recette/katalog.js"]);
    expect(src).not.toMatch(/fetch\(|supabase|localStorage|Date\.now|new Date|lohn/i);
  });
});

describe("concept 17.3 · 17.4 — ⑥ cohérence avec le pilote du compte 1 (C2-SENS-ESSAI-N)", () => {
  it("P3_FAELLE a exactement les motifs de AUSSETZ_GRUENDE, dans le même ordre (un motif ajouté par B doit être mesuré ou dit « nicht gemessen »)", () => {
    expect(Object.keys(P3_FAELLE)).toEqual(AUSSETZ_GRUENDE.map((g) => g.key));
  });
});
