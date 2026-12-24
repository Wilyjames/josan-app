// ============================================================
//  Z1 · V394 (13.12.2026) — Projekte : Reichweite, « Erschöpft voraussichtlich », NT-Bedarf (tracker.js, nachtragModell.js,
//  alarmZentrale.js) sous la clé zwilling:verlauf_ehrlich_1213. Monde inventé de T51 (_welt.js). Cas : aucun LN payé, peu
//  (2), assez (3) ; clé AUS = hier.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { projektTracker } from "../../modules/projekte/tracker.js";
import { modellLos } from "../../modules/projekte/nachtragModell.js";
import { handlungsbedarf } from "../../modules/projekte/alarmZentrale.js";
import { VERLAUF_EHRLICH_SCHALTER } from "../../lib/zwilling/verlaufEhrlich.js";
import { PARAM, projekt, REGISTER, LOS, pos } from "../t51-w2calc-1112/_welt.js";

const an = () => _readFromFuerBank({ [VERLAUF_EHRLICH_SCHALTER]: "an" });
const aus = () => _readFromFuerBank({});
afterEach(() => _readFromFuerBank(null));
const m = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [{ P1: "01.01.0010.", P2: "01.02.0010.", P3: "03.01.0010.", P4: "03.02.0020." }[k], v]));
// Los 010 + un troisième LN payé : assez d'historique
const DREI = { "010": { ...LOS["010"], abrufe: [...LOS["010"].abrufe, { ln: "010-9", datum: "2026-08-31", rechnungNr: "RE-010-9", rechnungBrutto: 1190, bezahltAm: "2026-09-10", mengen: m({ P1: 10 }) }] } };
const welt = (lose = LOS) => projektTracker(projekt({ ...LOS, ...lose }), { register: REGISTER, param: PARAM, heute: "2026-12-31" });
const L = (T, k) => T.lose.find((x) => x.losId === "los_" + k);

describe("V394 · Projekte · clé AUS = hier", () => {
  it("le tracker entier est identique à la carte illisible, aucun « prognoseVerlauf »", () => {
    _readFromFuerBank(null); const ref = JSON.stringify(welt());
    aus(); const T = welt();
    expect(JSON.stringify(T)).toBe(ref);
    expect(T.lose.every((l) => l.kpi.prognoseVerlauf === undefined)).toBe(true);
    expect(pos(L(T, "010"), "P4").erschoepftAm).toBeTruthy();   // hier : une date d'épuisement tirée de 2 LN
  });
  it("le Nachtrag-Modell aussi", () => {
    _readFromFuerBank(null); const ref = JSON.stringify(modellLos(LOS["010"], { param: PARAM, heute: "2026-12-31" }));
    aus(); expect(JSON.stringify(modellLos(LOS["010"], { param: PARAM, heute: "2026-12-31" }))).toBe(ref);
  });
});

describe("V394 · Projekte · clé AN", () => {
  it("dès le premier LN payé : la prévision d'hier et sa base (ordre du Chef, 24.12.2026)", () => {
    const EINS = { "010": { ...LOS["010"], abrufe: LOS["010"].abrufe.slice(0, 1) } };
    for (const [w, n, text] of [[EINS, 1, "Prognose für Reichweite und Nachtrag-Bedarf aus 1 bezahltem LN."], [{}, 2, "Prognose für Reichweite und Nachtrag-Bedarf aus 2 bezahlten LN."], [DREI, 3, "Prognose für Reichweite und Nachtrag-Bedarf aus 3 bezahlten LN."]]) {
      aus(); const ref = L(welt(w), "010"); an(); const l = L(welt(w), "010");
      expect(l.positionen).toEqual(ref.positionen); expect(l.kpi.prognoseVerlauf).toBeUndefined(); expect(l.kpi.prognoseBasis).toEqual({ ln: n, text });
    }
    expect(pos(L(welt(), "010"), "P4").erschoepftAm).toBeTruthy();
  });
  it("le NT-Vorschlag du seuil d'alarme (sans historique) reste", () => {
    aus(); const v = pos(L(welt(), "010"), "P1").ntVorschlag;
    an(); expect(pos(L(welt(), "010"), "P1").ntVorschlag).toBe(v);
  });
  it("aucun LN payé : « Noch kein Verlauf »", () => {
    an(); expect(L(welt(), "012").kpi.prognoseVerlauf.text).toBe("Noch kein Verlauf: kein bezahlter LN mit Datum – keine Prognose für Reichweite und Nachtrag-Bedarf.");
  });
  it("Nachtrag-Modell : même règle, le bloc d'alarme porte la base ; sans aucun LN payé, jamais « Prognose gedeckt »", () => {
    an(); const r = modellLos(LOS["010"], { param: PARAM, heute: "2026-12-31" });
    expect(r.kpi.prognoseBasis.ln).toBe(2); expect(r.alarm.prognoseBasis.ln).toBe(2); expect(r.positionen.some((p) => p.erschoepftAm)).toBe(true);
    const o = modellLos({ ...LOS["010"], abrufe: [] }, { param: PARAM, heute: "2026-12-31" }); expect(o.kpi.prognoseVerlauf.ln).toBe(0); expect(o.positionen.every((p) => p.erschoepftAm === null && p.ntBedarf === 0)).toBe(true);
    const leer = handlungsbedarf({ zeilen: [], ln: [], parameter: { firma: "AG" }, prognoseVerlauf: o.kpi.prognoseVerlauf });
    expect(leer.positionen[0].zeile2).not.toMatch(/Prognose gedeckt/);
    aus(); expect(handlungsbedarf({ zeilen: [], ln: [], parameter: { firma: "AG" } }).positionen[0].zeile2).toBe("Alle Positionen über der Warn-Schwelle, Prognose gedeckt");
  });
});
