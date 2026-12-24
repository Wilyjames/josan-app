// ============================================================
//  F-PLAN-11 (M2.audit-plan, 11.11.2026 ; pris par M1.ba-02) — L'AVIS
//  D'AFFECTATION POINTE SUR LE PREMIER JOUR DE LA SEMAINE, PAS SUR LE
//  PREMIER KASTEN.
//
//  `zuweisungAvise` prenait `alle[0]` comme « le premier Einsatz de la
//  semaine ». Or `weekEinsaetze` suit les Kästen, pas les dates : un homme
//  planifié vendredi dans le Kasten 0 et lundi dans le Kasten 1 recevait un
//  avis qui l'envoyait vendredi, sur la mauvaise Baustelle. Le geste du
//  terrain (« la personne voit son Einsatz et le confirme ») partait faux.
//  Cas du banc de M2 (src/__tests__/audit-plan-1111/woche-ics-avis-fingerprint
//  .rouge.test.js, partie F-PLAN-11), repris ici avec deux témoins. Cas inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { zuweisungAvise } from "../planStille.js";

const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const mk = (titel, tage, maId = "ma1", name = "Max Fiktiv") => {
  const b = emptyBlock();
  const pd = Array(7).fill(0).map(() => ({ ...leer }));
  for (const d of tage) { b.titles[d] = titel; b.days[d].uhrzeit = "07:00-15:00";
    pd[d] = { funktion: "150 SA", gemeldet: name, abgerechnet: "", auto: "", maId }; }
  b.pers = [{ perDay: pd }]; return b;
};
const woche = (blocks) => ({ tag: "KW46", monday: new Date(2026, 10, 9).toISOString(), blocks });

describe("F-PLAN-11 · zuweisungAvise : der erste Einsatz ist der erste Tag", () => {
  it("Montag (Kasten 1) vor Freitag (Kasten 0) → das Avis zeigt auf Montag", () => {
    const [avis] = zuweisungAvise(weekEinsaetze(woche([mk("BAU-FREITAG", [4]), mk("BAU-MONTAG", [0])])));
    expect(JSON.stringify(avis)).toContain("BAU-MONTAG");
    expect(JSON.stringify(avis)).not.toContain("BAU-FREITAG — ");
  });

  it("die Schichten der Glocke stehen in Tagesreihenfolge", () => {
    const [avis] = zuweisungAvise(weekEinsaetze(woche([mk("BAU-FREITAG", [4]), mk("BAU-MONTAG", [0, 2])])));
    const s = JSON.stringify(avis);
    const tage = [...s.matchAll(/"tag":(\d)/g)].map((m) => Number(m[1]));
    const schichtTage = tage.slice(-3);
    expect(schichtTage).toEqual([0, 2, 4]);
  });

  it("Zeuge: gleicher Tag in zwei Kästen → der vordere Kasten bleibt vorne", () => {
    const [avis] = zuweisungAvise(weekEinsaetze(woche([mk("BAU-A", [1]), mk("BAU-B", [1])])));
    expect(JSON.stringify(avis)).toContain("BAU-A");
  });

  it("Zeuge: zwei Männer → zwei Avise, jeder mit seinem ersten Tag", () => {
    const avise = zuweisungAvise(weekEinsaetze(woche([mk("BAU-FREITAG", [4], "ma2", "Ole Fiktiv"), mk("BAU-MONTAG", [0])])));
    expect(avise).toHaveLength(2);
    const s = JSON.stringify(avise);
    expect(s).toContain("BAU-FREITAG");
    expect(s).toContain("BAU-MONTAG");
  });

  // repris de a/l-audit-mix-1111 (d2c7aba6e78), 23.12.2026
  it("gleicher Tag, zwei Schichten: die frühere zuerst, auch wenn ihr Kasten hinten steht; ohne Uhrzeit zuletzt", () => {
    const spaet = mk("BAU-SPAET", [1]), frueh = mk("BAU-FRUEH", [1]), ohne = mk("BAU-OHNE", [1]);
    ohne.days[1].uhrzeit = ""; spaet.days[1].uhrzeit = "14:00-22:00"; frueh.days[1].uhrzeit = "6:00-10:00";
    const [avis] = zuweisungAvise(weekEinsaetze(woche([ohne, spaet, frueh])));
    expect(avis.text).toBe("BAU-FRUEH — 3 Schichten, bitte bestätigen."); expect(avis.ziel.schichten.map((x) => x.block)).toEqual([2, 1, 0]);
  });
});
