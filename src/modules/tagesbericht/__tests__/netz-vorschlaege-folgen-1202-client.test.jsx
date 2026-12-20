// ============================================================
//  NETZ · Vorschläge folgen (M9, 02.12, lot netz-vorschlaege-stufe3-1202 ; clé netz:vorschlaege_folgen_1202, AUS).
//  Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES.
//   ① automatikZahl / automatikErledigt : seuls des entiers ≥ 0 comptent ; une erreur ou une forme inconnue = rien
//   ② cockpitSicht : AUS (automatik null) = la vue d'hier à l'octet ; AN : « erledigt » + gestes du jour, netzLaeuft
//   ③ rendu : « 🤖 Das Netz verfolgt gerade selbst … » dans « Läuft gerade » ; AUS : aucune lecture neuve, rendu d'hier
//   ④ schalter : netzVorschlaegeFolgenAn seulement avec tagesbericht:netz et la clé à « an »
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { NETZ_VORSCHLAEGE_FOLGEN_SCHALTER, netzVorschlaegeFolgenAn } from "../schalter.js";
import { cockpitSicht, automatikZahl, automatikErledigt } from "../netzCockpit.js";
import { M, F, LAUFEND, VORSCHLAEGE, LEITUNG, VERSIONEN, ECHT, KARTE_NETZ, JETZT } from "./_netz-cockpit-daten.js";

const LESEN = { tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const AN = { netz: true, leitung: true, steuerung: true, echt: true };
const AUTO = { motor_heute: 4, vorschlaege_heute: 31, laeuft: 6 };
function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (a && a.error) return { data: null, error: a.error };
    return { data: a === undefined ? {} : a, error: null }; } };
}
const NETZ_LAEUFT = (r) => r.finde((k) => k.props && k.props["data-cockpit-netz-laeuft"] !== undefined);

beforeEach(() => {
  zuruecksetzen();
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① automatikZahl / automatikErledigt", () => {
  it("seuls des entiers ≥ 0 ; erreur, null, forme inconnue : null / 0", () => {
    expect(automatikZahl(AUTO, "laeuft")).toBe(6);
    expect(automatikErledigt(AUTO)).toBe(35);
    for (const a of [null, undefined, "x", { fehler: "Nicht geladen" }, { motor_heute: -1, vorschlaege_heute: 1.5 }, { motor_heute: "3" }, { laeuft: null }]) {
      expect(automatikErledigt(a), J(a)).toBe(0);
      expect(automatikZahl(a, "laeuft"), J(a)).toBeNull();
    }
    expect(automatikErledigt({ motor_heute: 2 })).toBe(2);
  });
});
function J(x) { return JSON.stringify(x); }

describe("② cockpitSicht", () => {
  const basis = { laufend: LAUFEND, vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN, modelle: M, funktionen: F, heute: "2026-12-02" };
  it("AUS (automatik absent ou null) : la vue d'hier, à l'octet", () => {
    const hier = J(cockpitSicht(basis));
    expect(J(cockpitSicht({ ...basis, automatik: null }))).toBe(hier);
    expect(J(cockpitSicht({ ...basis, automatik: { fehler: "x" } }))).toBe(hier);
    expect(J(cockpitSicht(basis))).not.toContain("netzLaeuft");
  });
  it("AN : erledigt + motor_heute + vorschlaege_heute ; netzLaeuft = laeuft ; le reste inchangé", () => {
    const hier = cockpitSicht(basis);
    const jetzt = cockpitSicht({ ...basis, automatik: AUTO });
    expect(jetzt.zahlen.erledigt).toBe(hier.zahlen.erledigt + 35);
    expect(jetzt.zahlen.warten).toBe(hier.zahlen.warten);
    expect(jetzt.netzLaeuft).toBe(6);
    expect(cockpitSicht({ ...basis, automatik: { ...AUTO, laeuft: 0 } }).netzLaeuft).toBe(0);
  });
});

describe("③ rendu", () => {
  it("AN : une lecture netz_automatik_heute dans la lecture groupée ; la phrase du réseau ; le titre compte les étapes suivies", async () => {
    const c = client({ ...LESEN, netz_automatik_heute: AUTO }); _bancNetzClientSetzen(c);
    const an = { ...AN, automatik: true };
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an, jetzt: JETZT })); await ruhe();
    const r = zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: [], an, jetzt: JETZT }));
    expect(c.rufe.filter(([n]) => n === "netz_automatik_heute")).toEqual([["netz_automatik_heute", {}]]);
    expect(c.rufe.length).toBe(5);
    expect(NETZ_LAEUFT(r).length).toBe(1);
    expect(r.allesText()).toContain("Das Netz verfolgt gerade selbst 6 Schritte");
  });
  it("AUS (an.automatik absent) : aucune lecture neuve, pas de phrase ; même rendu que sans la clé", async () => {
    const c = client({ ...LESEN, netz_automatik_heute: AUTO }); _bancNetzClientSetzen(c);
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, jetzt: JETZT })); await ruhe();
    const r = zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: AN, jetzt: JETZT }));
    expect(c.rufe.map(([n]) => n)).not.toContain("netz_automatik_heute");
    expect(c.rufe.length).toBe(4);
    expect(NETZ_LAEUFT(r).length).toBe(0);
    expect(r.allesText()).not.toContain("Das Netz verfolgt");
  });
  it("AN sans Leitung : aucune lecture", async () => {
    const c = client({ ...LESEN, netz_automatik_heute: AUTO }); _bancNetzClientSetzen(c);
    zeichnen(createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: { ...AN, leitung: false, automatik: true }, jetzt: JETZT })); await ruhe();
    expect(c.rufe.map(([n]) => n)).not.toContain("netz_automatik_heute");
  });
});

describe("④ schalter", () => {
  it("netzVorschlaegeFolgenAn : « an » ET tagesbericht:netz ; sinon false", () => {
    expect(NETZ_VORSCHLAEGE_FOLGEN_SCHALTER).toBe("netz:vorschlaege_folgen_1202");
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [NETZ_VORSCHLAEGE_FOLGEN_SCHALTER]: "an" }));
    expect(netzVorschlaegeFolgenAn()).toBe(true);
    for (const karte of [null, { ...KARTE_NETZ }, { ...KARTE_NETZ, [NETZ_VORSCHLAEGE_FOLGEN_SCHALTER]: "aus" }, { ...KARTE_NETZ, [NETZ_VORSCHLAEGE_FOLGEN_SCHALTER]: true },
      { ...KARTE_NETZ, "tagesbericht:netz": "aus", [NETZ_VORSCHLAEGE_FOLGEN_SCHALTER]: "an" }]) {
      schalterLeserSetzen(karte === null ? null : () => karte);
      expect(netzVorschlaegeFolgenAn(), J(karte)).toBe(false);
    }
  });
});
