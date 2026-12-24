// ============================================================
//  Z1 · V394 (13.12.2026) ③ — la colonne « Prognose » du Wirtschafts-Cockpit (statistik/wirtschaft.js pilotUebersicht)
//  projette le rythme couru ; sous la clé zwilling:verlauf_ehrlich_1213, moins de 14 jours courus = pas de Prognose, dit.
//  Cas : aucun temps connu, peu (3 jours), assez (20) ; clé AUS = hier. Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { pilotUebersicht, wirtschaftsAlarme } from "../../modules/statistik/wirtschaft.js";
import { VERLAUF_EHRLICH_SCHALTER } from "../../lib/zwilling/verlaufEhrlich.js";

const an = () => _readFromFuerBank({ [VERLAUF_EHRLICH_SCHALTER]: "an" });
const aus = () => _readFromFuerBank({});
afterEach(() => _readFromFuerBank(null));
const zeile = (baustelle) => ({ baustelle, anr: "", erloes: 1000, kosten: 900, gewinn: 100, marge: 10, anzahl: 2, tage: 2 });
const lauf = (tageGelaufen) => pilotUebersicht({ zeilen: [zeile("BAU-A"), zeile("BAU-B")], zeitraumBy: { "bau-a": { tageGelaufen, tageRest: 60, projekte: 1 } } });
const A = (r) => r.rows.find((x) => x.baustelle === "BAU-A");

describe("V394 ③ · Wirtschaft · clé AUS = hier", () => {
  it("3 jours courus : la Prognose d'hier, projetée sur 60 jours", () => {
    _readFromFuerBank(null); const ref = JSON.stringify(lauf(3));
    aus(); const r = lauf(3);
    expect(JSON.stringify(r)).toBe(ref);
    expect(A(r).prognose.art).toBe("geschaetzt"); expect(A(r).prognoseVerlauf).toBeUndefined();
  });
});

describe("V394 ③ · Wirtschaft · clé AN", () => {
  it("dès le premier jour : la Prognose d'hier et sa base (ordre du Chef, 24.12.2026) ; ni couleur ni cloche avant 14 jours", () => {
    const schlecht = (t) => pilotUebersicht({ zeilen: [zeile("BAU-A")], restKostenBy: { "bau-a": 50000 }, zeitraumBy: { "bau-a": { tageGelaufen: t, tageRest: 60, projekte: 1 } } });
    for (const [t, text] of [[1, "aus 1 gelaufenem Tag"], [3, "aus 3 gelaufenen Tagen"]]) {
      aus(); const ref = A(schlecht(t)).prognose; an(); const r = schlecht(t), a = A(r);
      expect(a.prognose).toEqual(ref); expect(a.prognoseBasis).toEqual({ tage: t, text, ohneSignal: true }); expect(a.prognoseVerlauf).toBeUndefined();
      expect(a.status.gruende.join(" ")).not.toMatch(/Prognose/); expect(wirtschaftsAlarme({ rows: r.rows }).map((x) => x.typ)).not.toContain("prognose_rot");
    }
    const lang = schlecht(20); expect(A(lang).status.gruende.join(" ")).toMatch(/Prognose/); expect(wirtschaftsAlarme({ rows: lang.rows }).map((x) => x.typ)).toContain("prognose_rot"); expect(A(lang).prognoseBasis).toEqual({ tage: 20, text: "aus 20 gelaufenen Tagen" });
  });
  it("aucun jour couru : pas de Prognose, dit", () => { an(); const a = A(lauf(0)); expect(a.prognose).toBe(null); expect(a.prognoseVerlauf).toEqual({ tage: 0, text: "Noch kein Verlauf: noch kein Tag gelaufen – keine Prognose." }); });
  it("aucun temps connu : rien de projeté, rien à dire (la ligne d'hier)", () => {
    aus(); const ref = JSON.stringify(A(lauf(3)) && pilotUebersicht({ zeilen: [zeile("BAU-B")] }));
    an(); expect(JSON.stringify(pilotUebersicht({ zeilen: [zeile("BAU-B")] }))).toBe(ref);
  });
});
