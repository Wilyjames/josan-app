// ============================================================
//  mod-dokumentation 11 (11.11.2026) — DEUX MOTS DE MACHINE DANS LA PIÈCE.
//
//  ① Projektbuch : la ligne « Verbrauch » imprimait la clé interne de l'état
//     du budget — « 85 % (warnung) », « 120 % (ueber) ». L'écran Projekte dit
//     « 80 % des Budgets erreicht » / « Budget überschritten » ; la pièce dit
//     maintenant un mot allemand. Et un projet dont AUCUNE heure n'a de prix
//     (`ohne_preis`, R3.4 P1) imprimait « — » sans dire pourquoi.
//  ② Wirtschaftsbuch : la Marge sortait avec un point décimal (« 12.5 % »)
//     à côté de montants en « 1.234,56 € ». Une pièce allemande écrit
//     « 12,5 % ».
// ============================================================
import { describe, it, expect } from "vitest";
import { projektbuch } from "../../modules/dokumentation/buecher/projekte.js";
import { wirtschaftsbuch } from "../../modules/dokumentation/buecher/statistik.js";
import { kz } from "./_welt.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 8, 25, 12);

describe("① Projektbuch — l'état du budget en mots", () => {
  const verbrauch = (budget, nachtraege = []) => {
    const p = { id: "p1", name: "Projekt Muster", kunde: "Bahn Muster", status: "laufend", createdAt: "2026-09-02T08:00:00", budget: { gesamt: budget } };
    const { buch } = projektbuch({ projekte: [p], nachtraege, kataloge: {}, weeks: [] }, { spanne: SEP, jetzt: JETZT });
    const t = buch.objekte[0].bloecke.find((b) => b.titel === "Budget Projekt Muster");
    return { zeile: t.zeilen.find((z) => z[0] === "Verbrauch")[1], alles: JSON.stringify(buch) };
  };
  it("aucune clé interne (ok · warnung · ueber · ohne_preis · offen) dans la pièce", () => {
    const { zeile, alles } = verbrauch(1000);
    expect(zeile).toBe("0 % (im Rahmen)");
    expect(alles).not.toMatch(/\((ok|warnung|ueber|ohne_preis|offen)\)/);
  });
});

describe("② Wirtschaftsbuch — la Marge avec une virgule", () => {
  const rent = { zeilen: [{ baustelle: "Musterbahnhof", kunde: "Bahn Muster", erloes: 1000, kosten: 875, gewinn: 125 }], summe: { erloes: 1000, kosten: 875, gewinn: 125 } };
  const buch = () => wirtschaftsbuch({ rent, verlauf: [] }, { spanne: SEP, jetzt: JETZT }).buch;
  it("12,5 % dans la Kennzahl, le sous-titre et la ligne « Marge »", () => {
    const b = buch();
    expect(kz(b)["Marge"]).toBe("12,5 %");
    expect(b.objekte[0].untertitel).toContain("Marge 12,5 %");
    const t = b.objekte[0].bloecke.find((x) => x.titel === "Ergebnis Musterbahnhof");
    expect(t.zeilen.find((z) => z[0] === "Marge")[1]).toBe("12,5 %");
    expect(JSON.stringify(b)).not.toContain("12.5 %");
  });
  it("une marge ronde reste sans décimale ; une marge absente reste « — »", () => {
    const r = { zeilen: [{ baustelle: "A", erloes: 1000, kosten: 700, gewinn: 300 }, { baustelle: "B", erloes: 0, kosten: 50, gewinn: -50 }], summe: {} };
    const b = wirtschaftsbuch({ rent: r, verlauf: [] }, { spanne: SEP, jetzt: JETZT }).buch;
    expect(b.objekte.find((o) => o.titel === "A").untertitel).toContain("Marge 30 %");
    expect(b.objekte.find((o) => o.titel === "B").untertitel).toContain("Marge —");
  });
});
