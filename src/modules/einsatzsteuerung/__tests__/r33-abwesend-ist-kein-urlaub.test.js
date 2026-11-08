// ============================================================
//  R3.3 Einsatzsteuerung — « ABWESEND » IST KEIN « URLAUB GENEHMIGT ».
//
//  Inhaber-Entscheid: Krank eines anderen liest sich ohne Gesundheitsrecht
//  als `typ: "abwesend"` (W4 RLS-Lesen 040770). Die Plan-Tuer und
//  « Meine Angaben » kannten nur krank/urlaub: alles, was nicht « krank »
//  war, hiess « Urlaub genehmigt ». Der Disponent las bei einem kranken
//  Kollegen also einen Urlaub, der nie beantragt wurde.
//
//  Fixtures erfunden, keine personenbezogenen Daten.
// ============================================================
import { describe, it, expect } from "vitest";
import { darfEingeplantWerden, meineAngaben, planungsKontext, sperrText } from "../logic.js";

const ma = { id: "m1", name: "Max Beispiel" };
const roh = (typ) => ({
  stammdaten: { mitarbeiter: [ma] }, qualis: [],
  antraege: [{ typ, status: "genehmigt", mitarbeiterId: "m1", name: ma.name,
    von: "2026-10-27", bis: "2026-10-28" }],
});

describe("R3.3 · abwesend bleibt abwesend", () => {
  it("die Tuer sagt « Abwesend », nicht « Urlaub genehmigt »", () => {
    for (const k of [roh("abwesend"), planungsKontext(roh("abwesend"))]) {
      const r = darfEingeplantWerden(ma, { datum: "2026-10-27", name: ma.name }, k);
      expect(r.erlaubt).toBe(false);
      const t = sperrText(r.gruende);
      expect(t).toBe("Abwesend");
      expect(t).not.toMatch(/Urlaub|Krank/);
    }
  });

  it("Urlaub und Krank (mit Recht gelesen) bleiben, wie sie waren", () => {
    const u = darfEingeplantWerden(ma, { datum: "2026-10-27", name: ma.name }, roh("urlaub"));
    expect(sperrText(u.gruende)).toBe("Urlaub genehmigt");
    const k = darfEingeplantWerden(ma, { datum: "2026-10-27", name: ma.name }, roh("krank"));
    expect(sperrText(k.gruende)).toBe("Krank");
  });

  it("Meine Angaben nennen eine Abwesenheit nicht Urlaub", () => {
    const r = meineAngaben(roh("abwesend"), ma, { heute: "2026-10-27" });
    expect(r.abwesenheiten.map((a) => a.art)).toEqual(["Abwesend"]);
  });
});
