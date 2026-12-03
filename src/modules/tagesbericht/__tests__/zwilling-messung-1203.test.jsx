// ============================================================
//  ZWILLING · Mesures dans le Cockpit (M9, 03.12, lot M ; clé zwilling:messung_1203, AUS). Mini-rendu ; DONNÉES INVENTÉES.
//   ① messungSicht : la phrase, les goulots, les signaux fermés seuls ; forme inconnue ou erreur → null
//   ② rendu : AUS = aucune lecture, aucune carte ; AN (Leitung) : UNE lecture de plus dans la lecture groupée, la carte ;
//      erreur → « nicht gelesen »
//   ③ schalter
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { MESSUNG_SCHALTER, messungAn } from "../schalter.js";
import { messungSicht, anteil } from "../netzMessung.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const MESS = { tage: 30, von: "2026-11-04", bis: "2026-12-03", gesamt: { n: 42, median_wt: 2, mit_frist: 40, im_soll: 30 },
  schritte: [], funktionen: [], engpaesse: [{ funktion_id: "personal_buero", ueberfaellig: 3, median_wt: 4 }, { funktion_id: "disposition_el", ueberfaellig: 0, median_wt: 1 },
    { funktion_id: "x", ueberfaellig: 0, median_wt: null }], auto_geschlossen: 12, auto_gruende: { fakt_da: 12 } };

describe("① messungSicht", () => {
  it("la phrase, les goulots (fonctions nommées par leur nom), les signaux fermés seuls", () => {
    const s = messungSicht(MESS, F);
    expect(s.satz).toBe("Letzte 30 Tage: 42 Schritte erledigt, 75 % in der Frist, meist nach 2 Werktagen.");
    expect(s.zeilen.map((z) => z.text)).toEqual(["Engpass: Personalbüro — 3 Schritte überfällig, meist 4 Werktagen",
      "Engpass: Disposition — meist 1 Werktag", "Das Netz hat 12 Schritte selbst abgeschlossen."]);
  });
  it("M-2 : médiane 0 sans retard = pas un goulot ; étapes et propositions fermées par le réseau, à part", () => {
    const s = messungSicht({ ...MESS, engpaesse: [{ funktion_id: "personal_buero", ueberfaellig: 0, median_wt: 0 }], auto_geschlossen: 1, auto_vorschlaege: 2 }, F);
    expect(s.zeilen.map((z) => z.text)).toEqual(["Das Netz hat 1 Schritt selbst abgeschlossen.", "Das Netz hat 2 Vorschläge selbst erledigt."]);
  });
  it("rien de mesuré ; sans Frist : pas de pourcentage ; forme inconnue ou erreur : null", () => {
    expect(messungSicht({ ...MESS, gesamt: { n: 0, median_wt: null, mit_frist: 0, im_soll: 0 }, engpaesse: [], auto_geschlossen: 0 }, F).satz)
      .toBe("Letzte 30 Tage: noch keine erledigten Schritte gemessen.");
    expect(messungSicht({ ...MESS, gesamt: { n: 1, median_wt: 1, mit_frist: 0, im_soll: 0 } }, F).satz).toBe("Letzte 30 Tage: 1 Schritt erledigt, meist nach 1 Werktag.");
    expect(anteil(1, 0)).toBeNull();
    for (const x of [null, {}, { fehler: "x" }, { tage: 30, gesamt: { n: "3" } }, "x"]) expect(messungSicht(x, F), JSON.stringify(x)).toBeNull();
  });
});

function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (a && a.error) return { data: null, error: a.error };
    return { data: a === undefined ? {} : a, error: null }; } };
}
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true };
const KARTE = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "messung");
beforeEach(() => { zuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("② rendu", () => {
  const zwei = async (an, antworten) => {
    const c = client({ ...LESEN, ...antworten }); _bancNetzClientSetzen(c);
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an, jetzt: JETZT })); await ruhe();
    return { c, r: zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an, jetzt: JETZT })) };
  };
  it("AUS : 4 lectures comme hier, aucune carte", async () => {
    const { c, r } = await zwei(AN, { netz_messung: MESS });
    expect(c.rufe.map(([n]) => n)).not.toContain("netz_messung");
    expect(c.rufe.length).toBe(4);
    expect(KARTE(r).length).toBe(0);
  });
  it("M-2 (5) : la mesure est lue APRÈS la lecture groupée, à part ; tant qu'elle n'est pas là, le Cockpit est là sans la carte", async () => {
    let los; const spaet = new Promise((r) => { los = r; });
    const rufe = [];
    _bancNetzClientSetzen({ rpc: async (name) => { rufe.push(name);
      if (name === "netz_messung") { await spaet; return { data: MESS, error: null }; }
      return { data: LESEN[name] === undefined ? {} : LESEN[name], error: null }; } });
    const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: { ...AN, messung: true }, jetzt: JETZT });
    zeichnen(el); await ruhe(); let r = zeichnen(el);
    expect(rufe.indexOf("netz_messung")).toBe(4);   // après les 4 lectures du Cockpit
    expect(r.finde((k) => k.props && k.props["data-cockpit"] === "zustand").length + r.allesText().length).toBeGreaterThan(0);
    expect(KARTE(r).length).toBe(0);                 // la mesure lente ne retient rien
    los(); await ruhe(); r = zeichnen(el);
    expect(KARTE(r).length).toBe(1);
  });
  it("AN (Leitung) : netz_messung(30), lue à part après le reste ; la carte ; sans Leitung : rien", async () => {
    const { c, r } = await zwei({ ...AN, messung: true }, { netz_messung: MESS });
    expect(c.rufe.filter(([n]) => n === "netz_messung")).toEqual([["netz_messung", { p_tage: 30 }]]);
    expect(c.rufe.length).toBe(5);
    expect(KARTE(r).length).toBe(1);
    expect(r.allesText()).toContain("Letzte 30 Tage: 42 Schritte erledigt, 75 % in der Frist");
    zuruecksetzen();
    const b = await zwei({ ...AN, leitung: false, messung: true }, { netz_messung: MESS });
    expect(b.c.rufe.map(([n]) => n)).not.toContain("netz_messung");
    expect(KARTE(b.r).length).toBe(0);
  });
  it("erreur de lecture : la carte dit « nicht gelesen », jamais une mesure", async () => {
    const { r } = await zwei({ ...AN, messung: true }, { netz_messung: { error: { code: "42501", message: "x" } } });
    expect(r.finde((k) => k.props && k.props["data-messung-nicht-gelesen"] !== undefined).length).toBe(1);
  });
});

describe("③ schalter", () => {
  it("messungAn : « an » ET tagesbericht:netz", () => {
    expect(MESSUNG_SCHALTER).toBe("zwilling:messung_1203");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [MESSUNG_SCHALTER]: "an" }));
    expect(messungAn()).toBe(true);
    for (const k of [null, { ...KARTE_NETZ }, { ...KARTE_NETZ, "tagesbericht:netz": "aus", [MESSUNG_SCHALTER]: "an" }]) {
      schalterLeserSetzen(k === null ? null : () => k);
      expect(messungAn()).toBe(false);
    }
  });
});
