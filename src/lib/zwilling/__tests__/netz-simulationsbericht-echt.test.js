// ============================================================
//  ZWILLING · SIMULATIONSBERICHT « ECHTBETRIEB (SIMULIERT) » (M9, 01.12 ; netz-simulationsbericht (echt), accord M3) — banc PUR.
//   ① option `vorschlaege` ABSENTE (ou inconnue) : summe / aktionen / bericht identiques au jumeau d'avant (empreintes de 295f04cba2) ;
//   ② hypothèses : niveau 1 partout, en réel — « keine » : 4 Vorschläge restent, aucune cloche ; « alle » : chaque Vorschlag reçoit
//      « ja » une minute après le passage, l'échelle monte (16 cloches) ; un « ja » n'est pas plafonné (4 le même jour au même
//      rôle, comme netz_motor_ausfuehren) ;
//   ③ les « ja » de l'historique : rejoués sans option (comportement d'avant), REMPLACÉS par l'hypothèse sous « keine » / « alle » ;
//   ④ mode test : l'hypothèse ne joue pas (le serveur refuse tout « ja », 55000) ;
//   ⑤ simuliereEchtbetrieb : réel même sous testmodus=true et sans décision écrite (testmodus « aus ») ; keine = rejoue « aus »
//      (mêmes plafonds) ; alt / neu côte à côte ; Vorschläge ouverts ; aucun uuid ; stichtag obligatoire.
//  DONNÉES INVENTÉES.
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect } from "vitest";
import { rejoue, simuliereEinstellung, simuliereEchtbetrieb, STANDARD } from "../reglerSimulation.js";

const STICHTAG = "2026-11-30";
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const basis = (extra = {}) => ({ format: 1, stichtag: STICHTAG, von: "2026-11-02", tage: 28, einstellungen: { version: 1, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: [{ id: "arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", frist_werktage: 1 }] }],
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null }, feiertage: [],
  funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }], gf_anzahl: 2, vorschlaege: [], vorgaenge: [], aktionen: [], dossiers: [], ...extra });
const ue = (n) => Array.from({ length: n }, (_, i) => ({ id: uid(300 + i), ablauf_id: "arbeitsunfall", nr: 2, anlass: `u${i}`, signal: null, herkunft: "dossier", funktion_id: "verwaltung", traeger_da: true, frist: "2026-11-09", eroeffnet_am: "2026-11-05T08:00:00Z", stand: "offen", geschlossen_am: null, durch_motor: false, grund: null, vorschlag_id: null }));
const E = (w = {}, st = []) => ({ werte: { ...STANDARD, testmodus: false, ...w }, stufen: st });
const S = [{ art: "ablauf", element: "arbeitsunfall", aktion: "erinnern", stufe: 3 }];
const O = { stichtag: STICHTAG };
const h = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
const fall = (r) => h({ summe: r.summe, aktionen: r.aktionen });
const mitGlocken = (tage, k = "pro_empfaenger") => Object.fromEntries(tage.filter((t) => Object.keys(t[k]).length).map((t) => [t.tag, t[k]]));
const offen = (r) => r.aktionen.filter((a) => a.zustand === "vorgeschlagen").length;
/** un « ja » humain dans l'historique, sur le rappel 1 de la première étape, le 10.11 à midi */
const JA = [{ durch_mensch: true, aktion: "erinnern", schluessel: `erinnern:${uid(300)}:1`, vorgang_id: uid(300), zustand: "ausgefuehrt",
  erstellt_am: "2026-11-09T00:00:00Z", erledigt_am: "2026-11-10T12:00:00Z" }];
const ALLE = {   // niveau 1, « alle » : un palier par jour ouvré, 4 étapes au même rôle — le « ja » n'est pas plafonné (3)
  "2026-11-09": { "traeger:verwaltung": 4 }, "2026-11-10": { "vertretung:verwaltung": 4 }, "2026-11-11": { "traeger:einsatzleitung": 4 }, "2026-11-13": { gf: 4 } };

describe("ZWILLING · Echtbetrieb (simuliert) — option vorschlaege et simuliereEchtbetrieb", () => {
  it("① sans option (ou valeur inconnue) : empreintes d'avant, bericht identique", () => {
    for (const v of [undefined, null, "ja", "verlauf"]) {
      expect(fall(rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), { ...O, vorschlaege: v }))).toBe("24cf783463c359ef");
      expect(fall(rejoue(basis({ vorgaenge: ue(4) }), E({ testmodus: true, max_glocken_pro_lauf: 25 }, S), { ...O, vorschlaege: v }))).toBe("2a5e010d6448c216");
      expect(fall(rejoue(basis({ vorgaenge: ue(1) }), E({}, S), { ...O, vorschlaege: v }))).toBe("20f107b20d55955c");
      expect(rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), { ...O, vorschlaege: v }).bericht)
        .toEqual(rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), O).bericht);
    }
    const { bericht, ...rest } = simuliereEinstellung(basis({ vorgaenge: ue(4) }), E(), E({ max_glocken_pro_lauf: 25 }, S), O);
    expect(bericht).toBeTruthy();
    expect(h(rest)).toBe("38531d90b5459d49");
  });

  it("② niveau 1 en réel : « keine » — 4 Vorschläge, 0 cloche ; « alle » — chaque « ja » sonne, l'échelle monte, pas de plafond sur un « ja »", () => {
    const keine = rejoue(basis({ vorgaenge: ue(4) }), E(), { ...O, vorschlaege: "keine" });
    expect(keine.bericht).toMatchObject({ modus: "echt", gesamt: 0, empfaenger: [] });
    expect(offen(keine)).toBe(4);
    const alle = rejoue(basis({ vorgaenge: ue(4) }), E(), { ...O, vorschlaege: "alle" });
    expect(alle.bericht).toMatchObject({ modus: "echt", gesamt: 16, limit: 3 });
    expect(mitGlocken(alle.bericht.glockenProTag)).toEqual(ALLE);
    expect(offen(alle)).toBe(0);
    expect(alle.aktionen.filter((a) => a.zustand === "ausgefuehrt").every((a) => Date.parse(a.erledigt_am) % 900_000 === 60_000)).toBe(true);   // une minute après un passage
    // les gestes du moteur restent plafonnés : niveau 3, même fenêtre, le plafond 3 étale (le rapport d'avant)
    expect(rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), { ...O, vorschlaege: "alle" }).bericht)
      .toEqual(rejoue(basis({ vorgaenge: ue(4) }), E({ max_glocken_pro_lauf: 25 }, S), O).bericht);
  });

  it("③ « ja » de l'historique : rejoué sans option, remplacé par l'hypothèse", () => {
    const v = basis({ vorgaenge: ue(4), aktionen: JA });
    expect(mitGlocken(rejoue(v, E(), O).bericht.glockenProTag)).toEqual({ "2026-11-10": { "traeger:verwaltung": 1 } });
    expect(rejoue(v, E(), { ...O, vorschlaege: "keine" }).bericht.gesamt).toBe(0);
    expect(mitGlocken(rejoue(v, E(), { ...O, vorschlaege: "alle" }).bericht.glockenProTag)).toEqual(ALLE);
  });

  it("④ mode test : l'hypothèse ne joue pas", () => {
    for (const w of [E({ testmodus: true }), E({ testmodus: true }, S)]) {
      const ohne = rejoue(basis({ vorgaenge: ue(4) }), w, O);
      for (const v of ["keine", "alle"]) expect(fall(rejoue(basis({ vorgaenge: ue(4) }), w, { ...O, vorschlaege: v }))).toBe(fall(ohne));
    }
  });

  it("⑤ simuliereEchtbetrieb : réel quel que soit le mode, keine = rejoue « aus », alt / neu, Vorschläge ouverts, aucun uuid", () => {
    const v = basis({ vorgaenge: ue(4), einstellungen: { version: 1, werte: { ...STANDARD } }, schalter: { echtbetrieb_freigabe: false } });
    const alt = E({ testmodus: true }); const neu = E({ testmodus: true, max_glocken_pro_lauf: 25 }, S);
    expect(rejoue(v, neu, O).bericht.modus).toBe("test");   // le rapport d'avant : Testmodus
    const s = simuliereEchtbetrieb(v, alt, neu, O);
    expect(s.annahmen).toEqual({ testmodus: "aus", stufenSchalter: true, takt: 15 });
    expect([s.keine.alt.modus, s.keine.neu.modus, s.alle.alt.modus, s.alle.neu.modus]).toEqual(["echt", "echt", "echt", "echt"]);
    expect(s.keine.gesamt).toEqual({ alt: 0, neu: 16, diff: 16 });
    expect(s.alle.gesamt).toEqual({ alt: 16, neu: 16, diff: 0 });
    expect(s.keine.offen_vorschlaege).toEqual({ alt: 4, neu: 0 });
    expect(s.alle.offen_vorschlaege).toEqual({ alt: 0, neu: 0 });
    expect(mitGlocken(s.keine.glockenProTag, "neu")).toEqual(mitGlocken(rejoue(v, neu, { ...O, testmodus: "aus" }).bericht.glockenProTag));
    expect(mitGlocken(s.alle.glockenProTag, "alt")).toEqual(ALLE);
    expect(s.keine.glockenProTag).toHaveLength(29);
    expect(JSON.stringify(s)).not.toMatch(UUID);
    expect(() => simuliereEchtbetrieb(v, alt, neu, {})).toThrow(TypeError);
  });
});
