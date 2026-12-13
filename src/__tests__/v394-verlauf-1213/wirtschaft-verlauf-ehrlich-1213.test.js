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
  it("3 jours courus : pas de Prognose, ni de signal tiré d'elle ; la base est dite", () => {
    an(); const a = A(lauf(3));
    expect(a.prognose).toBe(null);
    expect(a.prognoseVerlauf).toEqual({ tage: 3, mindest: 14, text: "Noch zu wenig Verlauf: 3 Tage gelaufen – Prognose ab 14 Tagen." });
    expect(a.status.gruende.join(" ")).not.toMatch(/Prognose/);
  });
  it("20 jours courus : la ligne d'hier", () => {
    aus(); const ref = JSON.stringify(lauf(20));
    an(); expect(JSON.stringify(lauf(20))).toBe(ref);
  });
  it("aucun temps connu : rien de projeté, rien à dire (la ligne d'hier)", () => {
    aus(); const ref = JSON.stringify(A(lauf(3)) && pilotUebersicht({ zeilen: [zeile("BAU-B")] }));
    an(); expect(JSON.stringify(pilotUebersicht({ zeilen: [zeile("BAU-B")] }))).toBe(ref);
  });
});
