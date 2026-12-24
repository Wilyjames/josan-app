// A1 24.12 — un seul chiffre juste par sujet : Baustellen, Absagen, Ist-Zeiten, Schichten offen, Anträge.
import { describe, it, expect } from "vitest";
import { orteZahl } from "../../lib/smart/startTag.js";
import { absageKommt, istTeilen } from "../../lib/cockpitIst1224.js";
import { offeneSchichtenPlan, antraegeDerSeite } from "../../modules/v2/ansicht/heuteBuero/zaehlen.js";

describe("les chiffres de la première page", () => {
  it("trois Kästen du même lieu sont une Baustelle", () => {
    expect(orteZahl([{ name: "Halle A" }, { name: "halle a " }, { name: "Halle B" }])).toBe(2);
    expect(orteZahl([{ name: "" }, {}])).toBe(2); expect(orteZahl(null)).toBe(0);
  });
  it("une Absage passée sort, aujourd'hui et sans date restent", () => {
    const h = new Date(2026, 11, 24, 12);
    expect(absageKommt("✋ ABSAGE · Ort · Mittwoch 23.12.2026: krank", h)).toBe(false);
    expect(absageKommt("✋ ABSAGE · Ort · Donnerstag 24.12.2026: krank seit 01.12.2026", h)).toBe(true);
    expect(absageKommt("✋ ABSAGE · Ort · Mittwoch 23.12.2026: komme am 28.12.2026", h)).toBe(false);
    expect(absageKommt("✋ ABSAGE", h)).toBe(true);
  });
  it("Ist-Zeiten : égales au plan à part, le reste à regarder, rien ne se perd", () => {
    const plan = { a: { uhrzeit: "07:00-15:00" }, b: { uhrzeit: "07:00-15:00" }, c: { uhrzeit: "" } };
    const offen = [["a", { von: "7:00", bis: "15:00" }], ["b", { von: "07:00", bis: "16:00" }], ["c", { von: "07:00", bis: "15:00" }], ["d", { von: "07:00", bis: "15:00" }], ["a", {}]];
    const t = istTeilen(offen, (id) => plan[id]);
    expect(t.gleich).toEqual([offen[0]]);
    expect(t.abweichend).toEqual(offen.slice(1));
  });
  it("Schichten offen : sans personne, aussi sans Funktion ; finies et complètes ne comptent pas", () => {
    const sieben = (x) => [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 3 ? x : null));
    const b = (ort, name, funktion) => ({ titles: sieben(ort), days: sieben({ uhrzeit: "08:00-16:00", on: true }), pers: [{ name, perDay: sieben({ funktion, gemeldet: name }) }] });
    const w = [{ monday: "2026-12-21", blocks: [b("A", "", ""), b("B", "Muster", "SAKRA")] }];
    const n = offeneSchichtenPlan(w, "2026-12-24", 600);
    expect(n).toBe(1);
    expect(offeneSchichtenPlan(w, "2026-12-24", 1000)).toBe(0);
    expect(offeneSchichtenPlan([], "2026-12-24")).toBe(null);
  });
  it("les Anträge : le nombre de la ligne de la même page", () => {
    expect(antraegeDerSeite([{ id: "antr", zahl: 7 }])).toBe(7);
    expect(antraegeDerSeite([])).toBe(undefined);
  });
});
