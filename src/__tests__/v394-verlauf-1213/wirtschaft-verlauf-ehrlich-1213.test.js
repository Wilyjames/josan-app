// ============================================================
//  Z1 · V394 (13.12.2026) ③ — la colonne « Prognose » du Wirtschafts-Cockpit (statistik/wirtschaft.js pilotUebersicht)
//  projette le rythme couru ; sous la clé zwilling:verlauf_ehrlich_1213, moins de 14 jours courus = pas de Prognose, dit.
//  Cas : aucun temps connu, peu (3 jours), assez (20) ; clé AUS = hier. Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { pilotUebersicht } from "../../modules/statistik/wirtschaft.js";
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
  // 24.12.2026, ordre du Chef : plus de minimum (hier : quatorze jours). Sans aucun jour couru il n'y a pas de rythme, et c'est dit.
  it("aucun jour couru : pas de Prognose, ni de signal tiré d'elle ; la base est dite", () => {
    an(); const a = A(lauf(0));
    expect(a.prognose).toBe(null);
    expect(a.prognoseVerlauf).toEqual({ tage: 0, mindest: 1, text: "Noch zu wenig Verlauf: 0 Tage gelaufen – Prognose ab 1 Tag." });
    expect(a.status.gruende.join(" ")).not.toMatch(/Prognose/);
  });
  for (const n of [1, 3, 20]) it(`${n} jour(s) couru(s) : la Prognose, comme clé AUS`, () => {
    aus(); const ref = JSON.stringify(lauf(n));
    an(); const r = lauf(n); expect(JSON.stringify(r)).toBe(ref); expect(A(r).prognose.art).toBe("geschaetzt");
  });
  it("aucun temps connu : rien de projeté, rien à dire (la ligne d'hier)", () => {
    aus(); const ref = JSON.stringify(A(lauf(3)) && pilotUebersicht({ zeilen: [zeile("BAU-B")] }));
    an(); expect(JSON.stringify(pilotUebersicht({ zeilen: [zeile("BAU-B")] }))).toBe(ref);
  });
});
