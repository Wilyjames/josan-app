// mod-statistik 11 · 12 (11.11.2026) — LA SÉRIE ET LE BUDGET DE L'ÉCRAN « WIRTSCHAFT ». Monde inventé.
import { describe, it, expect } from "vitest";
import { reihen, budgetAbweichung } from "../../modules/statistik/wirtschaft.js";
import { periodenFenster } from "../../modules/statistik/logic.js";

describe("mod-statistik 11 · un mois hors de la période affichée n'a pas « 0,00 € de Kosten »", () => {
  // Vue d'octobre : les Kosten ne sont mesurées qu'en octobre ; le registre des factures, lui, est entier.
  const BEW = [{ datum: "2026-09-28", art: "erloes_fakturiert", betrag: 5000, id: "RE-9" },
    { datum: "2026-10-06", art: "kosten", betrag: 400, id: "kosten:2026-10-06" },
    { datum: "2026-10-20", art: "erloes_fakturiert", betrag: 900, id: "RE-10" }];
  const OKT = periodenFenster("monat", new Date(2026, 9, 15));
  it("septembre : facturé connu, Kosten NON mesurées, résultat non calculable", () => {
    const s = reihen({ bewegungen: BEW, achse: "monat", kostenFenster: OKT });
    const sep = s.punkte.find((p) => p.key === "2026-09");
    expect(sep.fakturiert.wert).toBe(5000);
    expect(sep.kostenGemessen).toBe(false);     // ROUGE avant : le champ n'existait pas, l'écran peignait 0,00 €
    expect(sep.ergebnis).toBeNull();            // ROUGE avant : 5000
    expect(sep.fest).toBe(false);
  });
  it("octobre, dans la fenêtre : mesuré et calculé comme avant", () => {
    const okt = reihen({ bewegungen: BEW, achse: "monat", kostenFenster: OKT }).punkte.find((p) => p.key === "2026-10");
    expect(okt.kostenGemessen).toBe(true);
    expect(okt.ergebnis).toBe(500);
  });
  it("un mois DANS la fenêtre avec une facture et aucun coût reste calculable (Jahr : novembre sans Kosten)", () => {
    const jahr = periodenFenster("jahr", new Date(2026, 9, 15));
    const nov = reihen({ bewegungen: [...BEW, { datum: "2026-11-05", art: "erloes_fakturiert", betrag: 100, id: "RE-11" }], achse: "monat", kostenFenster: jahr })
      .punkte.find((p) => p.key === "2026-11");
    expect(nov.kostenGemessen).toBe(true);
    expect(nov.ergebnis).toBe(100);
  });
  it("par KW : la semaine d'avant la fenêtre est hors mesure, celle de la fenêtre non", () => {
    const woche = periodenFenster("woche", new Date(2026, 9, 6));   // 05.10–11.10 = KW 41
    const s = reihen({ bewegungen: BEW, achse: "kw", kostenFenster: woche });
    expect(s.punkte.find((p) => p.key === "2026-KW40").kostenGemessen).toBe(false);
    expect(s.punkte.find((p) => p.key === "2026-KW41").kostenGemessen).toBe(true);
  });
  it("sans fenêtre (appelant ancien) : rien ne change", () => {
    const sep = reihen({ bewegungen: BEW, achse: "monat" }).punkte.find((p) => p.key === "2026-09");
    expect(sep.kostenGemessen).toBe(true);
    expect(sep.ergebnis).toBe(5000);
  });
});

describe("mod-statistik 12 · le budget d'un projet se compare à la somme de SES Baustellen", () => {
  const PROJEKT = { id: "p1", titel: "Umbau Nord", budget: { gesamt: 100000 }, baustellen: ["B1", "B2"] };
  const ZEILEN = [{ baustelle: "B1", kosten: 30000 }, { baustelle: "B2", kosten: 90000 }, { baustelle: "B3", kosten: 500 }];
  it("deux Baustellen à 30.000 et 90.000 pour 100.000 de budget : +20.000 (+20 %) sur les deux lignes", () => {
    const r = budgetAbweichung({ projekte: [PROJEKT], zeilen: ZEILEN });
    for (const name of ["B1", "B2"]) {
      const b = r.find((x) => x.baustelle === name);
      expect(b.ist).toBe(120000);                 // ROUGE avant : 30000 / 90000
      expect(b.abweichung).toBe(20000);           // ROUGE avant : −70000 / −10000 (vert)
      expect(b.abweichungProzent).toBe(20);
      expect(b.baustellenImBudget).toEqual(["B1", "B2"]);
    }
    expect(r.find((x) => x.baustelle === "B1").istBaustelle).toBe(30000);
    expect(r.find((x) => x.baustelle === "B3").zustand).toBe("kein_projekt");
  });
  it("une seule Baustelle par projet : exactement comme avant, sans champ en plus", () => {
    const r = budgetAbweichung({ projekte: [{ id: "p2", titel: "B3", budget: { gesamt: 1000 } }], zeilen: ZEILEN });
    const b = r.find((x) => x.baustelle === "B3");
    expect(b).toEqual({ baustelle: "B3", budget: 1000, ist: 500, abweichung: -500, abweichungProzent: -50,
      projekte: [{ id: "p2", titel: "B3", budget: 1000 }], zustand: "gemessen", grund: null });
  });
  it("une Baustelle du projet aux Kosten inconnues : pas de somme inventée", () => {
    const r = budgetAbweichung({ projekte: [PROJEKT], zeilen: [{ baustelle: "B1", kosten: 30000 }, { baustelle: "B2", kosten: null }] });
    expect(r[0].ist).toBeNull();
    expect(r[0].zustand).toBe("regel_fehlt");
  });
  it("l'appel à UNE ligne (ancien écran) rend toujours la ligne seule", () => {
    const r = budgetAbweichung({ projekte: [PROJEKT], zeilen: [ZEILEN[0]] });
    expect(r[0].ist).toBe(30000);
    expect(r[0].baustellenImBudget).toBeUndefined();
  });
});
