// ============================================================
//  BA-07 F9 (12.11.2026, décision M1 23:27Z : « la GF doit voir l'Ist ») —
//  « MONAT & STATISTIK » NE MONTRAIT QUE LES HEURES DU PLAN.
//
//  Joué au banc local : le MA lit novembre 18:57 h (Ist 10:57 le 09.11 + plan
//  8:00 le 10.11) ; la Geschäftsführung lisait 15:30 h « aus dem Plan ».
//  Affichage seul : ni taux, ni porte de la paie. L'Ist d'une Schicht se lit
//  comme la paie le lit (`lib/lohn.js#istEinsatz`, Zeitbefund ou state:ist) ;
//  sans Ist confirmé, la Schicht garde son plan (« bis dahin zählt der Plan »,
//  le même mot que la vue MA) et elle est COMPTÉE à part (ohneIst).
// ============================================================
import { describe, it, expect } from "vitest";
import { istStundenJeMitarbeiter, istVonQuelle } from "../istStunden.js";

const tag = (iso) => new Date(iso + "T00:00:00");
const e = (id, name, iso, von, bis, net) => ({ id, name, date: tag(iso), von, bis, net, wirk: { zaehlt: true, lohn: true } });
const einsaetze = [
  e("a", "Erfundener Eins", "2026-11-09", "07:00", "15:00", 450),   // plan 7:30
  e("b", "Erfundener Eins", "2026-11-10", "20:00", "04:30", 480),   // plan 8:00, sans Ist
  e("c", "Erfundene Zwei", "2026-11-09", "07:00", "15:00", 450),
];
const istMap = { a: { st: "ok", von: "07:05", bis: "19:02" } };   // 11:57 brut, 60 min de pause → 10:57

describe("BA-07 F9 — l'Ist à côté du plan, par Mitarbeiter", () => {
  it("le mois du MA : plan 15:30, Ist 18:57 (Ist confirmé, sinon le plan), une Schicht sans Ist", () => {
    const r = istStundenJeMitarbeiter(einsaetze, istVonQuelle(null, istMap));
    const A = r.perMA["erfundener eins"];
    expect(A.plan).toBe(930);
    expect(A.ist).toBe(657 + 480);
    expect(A.ohneIst).toBe(1);
    expect(A.mitIst).toBe(1);
    expect(r.perMA["erfundene zwei"]).toEqual({ plan: 450, ist: 450, mitIst: 0, ohneIst: 1 });
    expect(r.plan).toBe(1380); expect(r.ist).toBe(1587); expect(r.ohneIst).toBe(2);
  });
  it("le Zeitbefund passe devant state:ist, comme la paie", () => {
    const befund = { istFuer: (x) => (x.id === "b" ? { st: "ok", von: "19:30", bis: "05:00" } : null) };
    const r = istStundenJeMitarbeiter(einsaetze, istVonQuelle(befund, istMap));
    expect(r.perMA["erfundener eins"].ist).toBe(450 + 525);   // 9:30 brut − 45 min → 8:45
  });
  it("rien à lire : l'Ist vaut le plan, rien ne casse", () => {
    expect(istStundenJeMitarbeiter([], null)).toEqual({ perMA: {}, plan: 0, ist: 0, ohneIst: 0 });
  });
});
