// ============================================================
//  V2-MZ · LOT C · D (concept 16.8, E1-398) — « Seit der Simulation » : ce qui a changé depuis l'état vu, ce qui reste valable.
//  État réel INVENTÉ (_echtWelt.js). Clé concept:v2_warum_1218 ; AUS : rien. Profil sans droit Plan : rien.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { seitSimulation } from "../seitSimulation.js";
import SeitSimulation from "../SeitSimulation.jsx";
import { leserAus, LAUF_LESER, AUSGAENGE } from "../sicht.js";
import { echtStand, echtWoche } from "./_echtWelt.js";

const KEY = "concept:v2_warum_1218";
const HEUTE = "2026-12-16";
afterEach(() => schalterLeserSetzen(null));
const L_PLAN = Object.freeze({ profil: "einsatzleiter", gelesen: true, darf: Object.freeze({ plan: true }) });
const L_OHNE = Object.freeze({ profil: "mitarbeiter", gelesen: true, darf: Object.freeze({ plan: false }) });

/** Le même état, la Schicht « West » (jeudi) déplacée d'une heure : un changement d'horaire (16.8 zeit_quali). */
function verschoben() {
  const w = echtWoche();
  w.blocks[3].days[3] = { uhrzeit: "09:00-17:30" };
  return echtStand({ weeks: [w], week: w });
}

describe("① le modèle (pur)", () => {
  it("même objet, ou un côté absent : rien à dire", () => {
    const s = echtStand();
    expect(seitSimulation(s, s, { heute: HEUTE })).toBe(null);
    expect(seitSimulation(null, s)).toBe(null);
  });
  it("un état neuf au même contenu : « gleich » (16.4 : même version, on réutilise le calcul)", () => {
    expect(seitSimulation(echtStand(), echtStand(), { heute: HEUTE })).toEqual({ gleich: true });
  });
  it("un horaire changé : la ligne 16.8 « Uhrzeit oder Qualifikation », des engagements à recalculer ET des engagements restés valables", () => {
    const d = seitSimulation(echtStand(), verschoben(), { heute: HEUTE });
    expect(d.gleich).toBe(false);
    expect(d.zeilen.map((z) => z.zeile)).toContain("zeit_quali");
    expect(d.zeilen[0].aenderung).toBe("Uhrzeit oder Qualifikation geändert");
    expect(d.neuRechnen).toBeGreaterThan(0);
    expect(d.stabil).toBeGreaterThan(0);
    expect(d.quellen.length).toBeGreaterThan(0);
    expect(d.gesten).toBe("weiter");
    expect(JSON.stringify(d)).not.toMatch(/Person MA-|e0\d|Nord|Süd|Ost|West/);   // aucun nom, aucun id, aucun lieu
  });
});

describe("② le bandeau", () => {
  it("AUS (absente, « aus », « AN ») : rien, même avec un état changé", () => {
    for (const w of [undefined, "aus", "AN"]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [KEY]: w }));
      expect(r(h(SeitSimulation, { stand: verschoben(), start: echtStand(), L: L_PLAN, heute: HEUTE }))).toBe("");
    }
  });
  it("AN, rien n'a changé : rien", () => {
    schalterLeserSetzen(() => ({ [KEY]: "an" }));
    const s = echtStand();
    expect(r(h(SeitSimulation, { stand: s, L: L_PLAN, heute: HEUTE }))).toBe("");
    expect(r(h(SeitSimulation, { stand: echtStand(), start: echtStand(), L: L_PLAN, heute: HEUTE }))).toBe("");
  });
  it("AN, un horaire changé : ce qui a changé, à recalculer, resté valable, et le geste « Neuen Stand übernehmen »", () => {
    schalterLeserSetzen(() => ({ [KEY]: "an" }));
    const html = r(h(SeitSimulation, { stand: verschoben(), start: echtStand(), L: L_PLAN, heute: HEUTE }));
    expect(html).toContain('data-anker="v2.seit-simulation"');
    expect(html).toContain("Seit der Simulation geändert");
    expect(html).toContain("Uhrzeit oder Qualifikation geändert");
    expect(html).toContain("Neu zu rechnen");
    expect(html).toContain("gültig geblieben");
    expect(html).toContain('data-geste="v2-seit-uebernehmen"');
    expect(html).not.toMatch(/Person MA-|West|Nord/);
    expect(html).not.toMatch(/<select|\d+px/);
  });
  it("AN, profil sans droit Plan, ou table des droits non lue : rien", () => {
    schalterLeserSetzen(() => ({ [KEY]: "an" }));
    expect(r(h(SeitSimulation, { stand: verschoben(), start: echtStand(), L: L_OHNE, heute: HEUTE }))).toBe("");
    expect(r(h(SeitSimulation, { stand: verschoben(), start: echtStand(), L: leserAus({ profil: "einsatzleiter", rollen: () => null }), heute: HEUTE }))).toBe("");
  });
});

describe("③ la porte unique : la lecture et la sortie sont inscrites", () => {
  it("seitSimulation.js est un lecteur nommé (LAUF_LESER) ; SeitSimulation.jsx une sortie nommée (AUSGAENGE)", () => {
    expect(LAUF_LESER).toContain("seitSimulation.js");
    expect(AUSGAENGE).toContain("SeitSimulation.jsx");
  });
});
