// HOTFIX-FLOTTE (r28, 11.11.2026) — Buchhaltung Unterkunft et besoin semaine/suivante.
// Données fictives (pas de personne réelle, pas de paie).
import { describe, it, expect } from "vitest";
import { unterkunftSuche, radiusSuchLink } from "../buchhaltung.js";
import UnterkunftBuchhaltung, { WochenBedarfTafel } from "../components/UnterkunftBuchhaltung.jsx";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { unterkunftNaechte, gruppieren, prognoseGegenIst, wochenBedarf, buchhaltungCsv, prognoseCsv, freiePlaetze, tageZwischen } from "../buchhaltung.js";

const HAUS_A = { id: "hA", name: "Haus A", plaetze: 3, kostenMonat: 900, baustelle: "BS Nord",
  belegungen: [
    { id: "b1", name: "MA Eins", von: "2026-11-02", bis: "2026-11-06", baustelle: "BS Nord" },   // 5 nuits
    { id: "b2", name: "MA Zwei", von: "2026-11-02", bis: "2026-11-11", baustelle: "BS Nord" },   // 10 nuits
  ] };
const HAUS_LEER = { id: "hL", name: "Haus Leer", plaetze: 2, kostenMonat: 600, belegungen: [] };

describe("HOTFIX-FLOTTE · Buchhaltung Unterkunft", () => {
  const r = unterkunftNaechte({ von: "2026-11-01", bis: "2026-11-30", unterkuenfte: [HAUS_A, HAUS_LEER],
    vertraege: [], zahlungen: [{ unterkunftId: "hA", monat: "2026-11", betragIst: 900 }] });

  it("① le coût du mois se répartit sur les nuits-personnes ; la maison vide est du Leerstand", () => {
    expect(r.naechte).toHaveLength(15);
    expect(r.naechte.reduce((s, n) => s + n.kosten, 0)).toBeCloseTo(900, 6);
    expect(r.leerstand).toEqual([{ hausId: "hL", haus: "Haus Leer", monat: "2026-11", kosten: 600 }]);
    expect(r.ist["hA|2026-11"]).toBe(900);
    expect(r.soll["hA|2026-11"]).toBe(900);
  });

  it("② récap par personne, maison, semaine : nuits, lits, coût par nuit et par personne", () => {
    const p = gruppieren(r.naechte, "person");
    expect(p.map((x) => [x.schluessel, x.naechte, x.kosten])).toEqual([["MA Eins", 5, 300], ["MA Zwei", 10, 600]]);
    const h = gruppieren(r.naechte, "haus")[0];
    expect(h).toMatchObject({ schluessel: "Haus A", naechte: 15, personen: 2, betten: 2, kosten: 900, kostenProNacht: 60, kostenProPerson: 450 });
    const w = gruppieren(r.naechte, "woche");
    expect(w.map((x) => x.schluessel)).toEqual(["2026-W45", "2026-W46"]);
    expect(w[0].naechte + w[1].naechte).toBe(15);
    expect(gruppieren(r.naechte, "baustelle")[0].schluessel).toBe("BS Nord");
  });

  it("③ une période partielle prend le Soll au prorata et seulement ses nuits", () => {
    const t = unterkunftNaechte({ von: "2026-11-01", bis: "2026-11-15", unterkuenfte: [HAUS_A] });
    expect(t.soll["hA|2026-11"]).toBe(450);
    expect(t.naechte).toHaveLength(15);
  });

  it("④ export CSV : point-virgule, virgule décimale, une ligne par groupe", () => {
    const csv = buchhaltungCsv(gruppieren(r.naechte, "person"), "person");
    expect(csv.split("\n")[0]).toBe("Person;Nächte;Personen;Betten;Kosten €;€ pro Nacht;€ pro Person");
    expect(csv).toContain("MA Eins;5;1;1;300;60;300");
  });
});

const montag = "2026-11-09";   // KW 46
const woche = (namen, titel = "BS Süd") => ({ monday: montag + "T00:00:00", blocks: [{ addr: "Hauptstr. 1, 12345 Musterstadt",
  titles: Array.from({ length: 7 }, (_, d) => (d < 4 ? titel : "")), days: Array.from({ length: 7 }, () => ({})),
  pers: namen.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 4 ? { gemeldet: n } : null)) })) }] });
const MA = [{ id: "m1", name: "MA Eins", start: "Weitweg 5, 99999 Fernstadt" }, { id: "m2", name: "MA Zwei", start: "Weitweg 6, 99999 Fernstadt" }];

describe("HOTFIX-FLOTTE · besoin de la semaine et de la suivante", () => {
  it("⑤ personnes, nuits, lits par Baustelle ; la semaine suivante est rendue même vide", () => {
    const [jetzt, naechste] = wochenBedarf({ kw: "2026-W46", weeks: [woche(["MA Eins", "MA Zwei"])], mitarbeiter: MA,
      regeln: { bedarfAbStufe: "fern" } });
    expect(jetzt.kw).toBe("2026-W46");
    expect(naechste.kw).toBe("2026-W47");
    const b = jetzt.baustellen[0];
    expect(b).toMatchObject({ baustelle: "BS Süd", adresse: "Hauptstr. 1, 12345 Musterstadt", personen: 2, naechte: 8, betten: 2 });
    expect(b.gedeckt + b.offen + b.pruefen).toBe(2);
    expect(naechste.baustellen).toEqual([]);
  });

  it("⑥ prévision contre réel : nuits du plan × prix moyen mesuré", () => {
    const naechte = [{ kw: "2026-W46", kosten: 50 }, { kw: "2026-W46", kosten: 70 }];
    const prog = prognoseGegenIst({ von: "2026-11-09", bis: "2026-11-15", naechte, weeks: [woche(["MA Eins", "MA Zwei"])],
      mitarbeiter: MA, regeln: { bedarfAbStufe: "fern" } });
    expect(prog.preisProNacht).toBe(60);
    expect(prog.preisQuelle).toBe("gemessen");
    const w = prog.wochen[0];
    expect(w.istKosten).toBe(120);
    expect(w.prognose).toBe(w.planNaechte * 60);
    expect(prognoseCsv(prog).split("\n")[0]).toBe("KW;Plan-Nächte;Prognose €;Ist-Nächte;Ist €;Abweichung €;Abweichung %");
  });

  it("⑦ sans nuit mesurée : prix de la règle, marqué « geschätzt »", () => {
    const prog = prognoseGegenIst({ von: "2026-11-09", bis: "2026-11-15", naechte: [], weeks: [], regeln: { prognosePreisNacht: 35 } });
    expect(prog).toMatchObject({ preisProNacht: 35, preisQuelle: "geschätzt" });
  });

  it("⑧ places libres sur la période = le plus petit reste par nuit", () => {
    expect(freiePlaetze(HAUS_A, tageZwischen("2026-11-05", "2026-11-08"))).toBe(1);
    expect(freiePlaetze(HAUS_A, tageZwischen("2026-11-12", "2026-11-13"))).toBe(3);
  });
});


describe("HOTFIX-FLOTTE · les écrans (lecture seule)", () => {
  it("⑨ la Buchhaltung se peint : récap, Leerstand, prévision, deux exports CSV", () => {
    const html = renderToStaticMarkup(createElement(UnterkunftBuchhaltung, { unterkuenfte: [HAUS_A, HAUS_LEER] }));
    expect(html).toContain('data-anker="unterkunft.buchhaltung"');
    expect(html).toContain('data-anker="unterkunft.buchhaltung.csv"');
    expect(html).toContain('data-anker="unterkunft.buchhaltung.prognose-csv"');
    expect(html).not.toMatch(/NaN|undefined/);
  });
  it("⑩ le besoin des deux semaines se peint, une ligne par Baustelle", () => {
    const html = renderToStaticMarkup(createElement(WochenBedarfTafel, { kw: "2026-W46", weeks: [woche(["MA Eins", "MA Zwei"])],
      mitarbeiter: MA, regeln: { bedarfAbStufe: "fern" } }));
    expect(html).toContain('data-kw="2026-W46"');
    expect(html).toContain('data-kw="2026-W47"');
    expect(html.replace(/<td[^>]*>/g, "<td>")).toContain("<td>BS Süd</td><td>2</td><td>8</td><td>2</td>");   // 23.12 : die Zellen tragen ihr Wort fürs Telefon
    expect(html).toContain('data-anker="unterkunft.wochenbedarf.umkreis"');
    expect(html).not.toMatch(/NaN|undefined/);
  });
});

describe("HOTFIX-FLOTTE · outils de recherche depuis l'adresse du chantier", () => {
  const NAH = { id: "n", name: "Haus Nah", adresse: "Ring 2, 12345 Musterstadt", plaetze: 4, kostenMonat: 1200, belegungen: [] };
  const FERN = { id: "f", name: "Haus Fern", adresse: "Allee 9, 54321 Anderstadt", plaetze: 2, kostenMonat: 600, belegungen: [] };
  const OHNE = { id: "o", name: "Haus Ohne", adresse: "Gasse 1, 12345 Musterstadt", plaetze: 1, kostenMonat: 300, belegungen: [] };
  const km = { n: 4, f: 42 };
  it("⑪ triées par distance (km puis minutes estimées), places libres, prix par nuit et par lit", () => {
    const r = unterkunftSuche({ baustelle: "BS Süd", adresse: "Hauptstr. 1, 12345 Musterstadt", von: "2026-11-16", bis: "2026-11-19",
      unterkuenfte: [FERN, OHNE, NAH], entfernung: (u) => km[u.id] });
    expect(r.haeuser.map((h) => h.id)).toEqual(["n", "f", "o"]);
    expect(r.haeuser[0]).toMatchObject({ km: 4, minuten: 5, freiePlaetze: 4, preisMonat: 1200, preisNachtBett: 10, imRadius: true, zeitQuelle: "geschätzt" });
    expect(r.haeuser[1]).toMatchObject({ km: 42, imRadius: false });
    expect(r.haeuser[2]).toMatchObject({ km: null, minuten: null, imRadius: null });
    expect(r.haeuser[0].route).toContain("maps/dir");
  });
  it("⑫ aide de recherche par rayon autour de l'adresse (lien, aucun appel réseau)", () => {
    expect(radiusSuchLink("Hauptstr. 1, 12345 Musterstadt", 25)).toContain(encodeURIComponent("im Umkreis von 25 km um Hauptstr. 1"));
    expect(radiusSuchLink("")).toBe("");
  });
});
