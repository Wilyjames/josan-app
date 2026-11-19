// 11.11.2026 · M1.ba-01 — deux fautes de maTeamB1/chatsZeilen.js reçues par le bus (cas inventés) :
//  BA09-F1 (M1.ba-09, Wortlaut l.141 P6 « le chat du MA est groupé par Schicht ») : deux fils de la même Baustelle, deux
//    semaines, s'affichaient « Karlsruhe Gbf / Mit Fabian » deux fois — le titre porte désormais la période (zeitraumLabel).
//  T7 (M2.audit-komm) : /\bLN\b/i — « \b » ne connaît que l'ASCII, « Köln » contient un « ln » isolé : une cloche sur
//    « Köln Hbf » envoyait le Mitarbeiter au LN.
import { describe, it, expect } from "vitest";
import { chatsZeilen, hinweisZiel, hinweisStelle } from "../chatsZeilen.js";

describe("BA09-F1 · deux fils de la même Baustelle se distinguent", () => {
  it("la période entre dans le titre", () => {
    const team = [{ name: "Arvid Brachfeld" }];
    const z = chatsZeilen({ baustellen: [{ id: "b_09-11-15-11-26_b1", baustelle: "Karlsruhe Gbf", zeitraumLabel: "09.11. – 10.11.", teamOhneMich: team },
      { id: "b_16-11-22-11-26_b1", baustelle: "Karlsruhe Gbf", zeitraumLabel: "16.11.", teamOhneMich: team }], jetzt: new Date("2026-11-11T20:00:00") }).filter((r) => r.art === "bau");
    expect(z).toHaveLength(2);
    expect(z[0].titel + "|" + z[0].vorschau).not.toBe(z[1].titel + "|" + z[1].vorschau);
    expect(z.map((r) => r.titel).sort()).toEqual(["Karlsruhe Gbf · 09.11. – 10.11.", "Karlsruhe Gbf · 16.11."]);
  });
  it("sans période : le nom seul, comme avant", () => {
    const z = chatsZeilen({ baustellen: [{ id: "b1", baustelle: "Karlsruhe Gbf", teamOhneMich: [] }], jetzt: new Date("2026-11-11T20:00:00") }).filter((r) => r.art === "bau");
    expect(z[0].titel).toBe("Karlsruhe Gbf");
  });
});

describe("T7 · « Köln » n'est pas « LN »", () => {
  const n = (ort) => ({ titel: "Dein Check-in wurde korrigiert", text: ort + " Hbf: +12′", ziel: { tab: "antr" } });
  it("Köln, Bonn ne vont pas au LN", () => {
    expect(hinweisZiel(n("Köln")).bereich).not.toBe("ln");
    expect(hinweisZiel(n("Bonn")).bereich).not.toBe("ln");
  });
  it("un vrai LN reste un LN", () => {
    expect(hinweisStelle({ titel: "LN fehlt", text: "" })).toBe("ln");
    expect(hinweisStelle({ titel: "Bitte LN hochladen", text: "" })).toBe("ln");
    expect(hinweisStelle({ titel: "Leistungsnachweis abgelehnt", text: "" })).toBe("ln");
  });
});
