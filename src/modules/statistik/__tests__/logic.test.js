// Tests de la logique pure Statistiker (P7) — miroir des règles serveur de la
// migration 20260718700000 : Vorschlag de Zuordnung (accepter/refuser/manuell),
// consolidation & rentabilité par chantier (auto), pauschalisation carburant
// (§64), analyse de déficit (mesures + chiffres, §20).
import { describe, it, expect } from "vitest";
import {
  periodenKey, periodenTitel, inPeriode, PERIODEN,
  kostenVorschlag, effektiveZuordnung, kostenZuordnungListe, offeneVorschlaege,
  zuordnungStatusInfo, kostenPositionLabel,
  baustellenBasis, pauschalSchluessel, verteileKostenPositionen, positionBetragCt,
  rentabilitaetJeBaustelle, sortiereRentabilitaet,
  median, defizitAnalyse, eigeneKostenFehler, expandRecurring,
} from "../logic.js";

const ANKER = new Date("2026-07-20T10:00:00");

describe("Kostenmodell v2 — taux (Satz) & Umlage umsatzanteil (19.07)", () => {
  it("positionBetragCt : montant fixe (en cents)", () => {
    expect(positionBetragCt({ betrag: 120 })).toBe(12000);
  });
  it("positionBetragCt : taux × Einsatztage", () => {
    expect(positionBetragCt({ satzModus: "satz", satz: 2, einheit: "einsatztag" }, { einsatztag: 50 })).toBe(10000);
  });
  it("positionBetragCt : taux × Einsätze", () => {
    expect(positionBetragCt({ satzModus: "satz", satz: 5, einheit: "einsatz" }, { einsatz: 8 })).toBe(4000);
  });
  it("verteileKostenPositionen sépare les pools pro_kopf_tag et umsatzanteil", () => {
    const bs = new Map();
    const r = verteileKostenPositionen({ bs, decisions: {}, kostenPositionen: [
      { id: "a", betrag: 100, verteilungsregel: "pro_kopf_tag" },
      { id: "b", betrag: 200, verteilungsregel: "umsatzanteil" },
    ] });
    expect(r.pauschalTageCt).toBe(10000);
    expect(r.pauschalUmsatzCt).toBe(20000);
    expect(r.pauschalCt).toBe(30000);
  });
  it("catégorie material (direct) → colonne materialCt, pas sonstige", () => {
    const bs = new Map();
    verteileKostenPositionen({ bs,
      decisions: { m1: { status: "manuell", baustelle: "Chantier A" } },
      kostenPositionen: [{ id: "m1", kategorie: "material", betrag: 300, baustelle: "Chantier A", verteilungsregel: "direkt" }] });
    const r = bs.get("Chantier A");
    expect(r.materialCt).toBe(30000);
    expect(r.sonstigeCt).toBe(0);
  });
});

describe("expandRecurring — coûts récurrents développés en occurrences (19.07)", () => {
  it("einmalig : inchangé (1 occurrence)", () => {
    const r = expandRecurring([{ id: "a", betrag: 100, datum: "2026-01-15", rhythmus: "einmalig" }]);
    expect(r).toHaveLength(1);
    expect(r[0].datum).toBe("2026-01-15");
  });
  it("monatlich : une occurrence/mois, MÊME id, dates échelonnées", () => {
    const r = expandRecurring([{ id: "loyer", betrag: 500, datum: "2026-01-10", rhythmus: "monatlich" }]);
    expect(r.length).toBeGreaterThan(11);
    expect(r.every((x) => x.id === "loyer")).toBe(true);
    expect([r[0].datum, r[1].datum, r[3].datum]).toEqual(["2026-01-10", "2026-02-10", "2026-04-10"]);
  });
  it("guelltigBis borne les occurrences", () => {
    const r = expandRecurring([{ id: "l", betrag: 500, datum: "2026-01-10", rhythmus: "monatlich", guelltigBis: "2026-03-31" }]);
    expect(r.map((x) => x.datum)).toEqual(["2026-01-10", "2026-02-10", "2026-03-10"]);
  });
  it("jaehrlich : pas annuel", () => {
    const r = expandRecurring([{ id: "v", betrag: 1200, datum: "2026-01-01", rhythmus: "jaehrlich", guelltigBis: "2028-06-30" }]);
    expect(r.map((x) => x.datum)).toEqual(["2026-01-01", "2027-01-01", "2028-01-01"]);
  });
});
const iso = (t) => {
  const d = new Date(ANKER.getTime() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// --- Einsätze factices (comme buildGeld : e.date + maps par e.id) ------------
function baustelle(name, id, kunde = "K", tag = 0) {
  return { id, baustelle: name, kunde, anr: "A-1", date: new Date(ANKER.getTime() + tag * 86400000),
    wi: 0, tag, wirk: { zaehlt: true } };
}

describe("periodenKey / inPeriode — PeriodSwitch", () => {
  // 04.11.2026 · AUD-D17-004 : le Quartal rejoint la barre (« Es gibt keine Quartalsbilanz »).
  it("expose les 5 périodes", () => expect(PERIODEN).toEqual(["tag", "woche", "monat", "quartal", "jahr"]));
  it("clé jour / mois / année", () => {
    expect(periodenKey("2026-07-20", "tag")).toBe("2026-07-20");
    expect(periodenKey("2026-07-20", "monat")).toBe("2026-07");
    expect(periodenKey("2026-07-20", "jahr")).toBe("2026");
  });
  it("inPeriode : même mois vrai, autre mois faux", () => {
    expect(inPeriode("2026-07-05", "monat", ANKER)).toBe(true);
    expect(inPeriode("2026-08-05", "monat", ANKER)).toBe(false);
    expect(inPeriode("2026-07-05", "jahr", ANKER)).toBe(true);
  });
  it("titre lisible", () => {
    expect(periodenTitel("2026-07", "monat")).toMatch(/2026/);
    expect(periodenTitel("2026-W30", "woche")).toBe("KW 30/2026");
  });
});

describe("kostenVorschlag / effektiveZuordnung — Wortlaut §20", () => {
  it("coût direkt sur une Baustelle → Vorschlag = cette Baustelle", () => {
    const v = kostenVorschlag({ baustelle: "BS Nord", verteilungsregel: "direkt" });
    expect(v.baustelle).toBe("BS Nord");
    expect(v.pauschal).toBe(false);
  });
  it("coût global ou pauschal → Vorschlag = Pauschal-Umlage", () => {
    expect(kostenVorschlag({ baustelle: null }).pauschal).toBe(true);
    expect(kostenVorschlag({ baustelle: "X", verteilungsregel: "pro_kopf_tag" }).pauschal).toBe(true);
  });
  it("sans décision → statut vorschlag (garde le Vorschlag)", () => {
    const kp = { baustelle: "BS Nord", verteilungsregel: "direkt" };
    expect(effektiveZuordnung(kp, null)).toEqual({ baustelle: "BS Nord", pauschal: false, offen: false, status: "vorschlag" });
  });
  it("bestätigt → garde le Vorschlag ; manuell → réaffecte ; abgelehnt → pauschal", () => {
    const kp = { baustelle: "BS Nord", verteilungsregel: "direkt" };
    expect(effektiveZuordnung(kp, { status: "bestaetigt" }).baustelle).toBe("BS Nord");
    expect(effektiveZuordnung(kp, { status: "manuell", baustelle: "BS Süd" }).baustelle).toBe("BS Süd");
    const ab = effektiveZuordnung(kp, { status: "abgelehnt" });
    expect(ab.baustelle).toBe(null);
    expect(ab.pauschal).toBe(true);
  });
});

describe("kostenZuordnungListe / offeneVorschlaege", () => {
  const kosten = [
    { id: "a", baustelle: "BS Nord", betrag: 100, datum: iso(-1), kategorie: "verpflegung", verteilungsregel: "direkt" },
    { id: "b", baustelle: null, betrag: 50, datum: iso(-2), kategorie: "leasing", verteilungsregel: "direkt" },
    { id: "c", baustelle: "BS Süd", betrag: 30, datum: iso(0), kategorie: "psa_kleidung", verteilungsregel: "direkt" },
  ];
  it("les Vorschläge ouverts d'abord", () => {
    const decisions = { a: { status: "bestaetigt" } };
    const liste = kostenZuordnungListe({ kostenPositionen: kosten, decisions });
    expect(liste[0].status).toBe("vorschlag"); // b ou c d'abord
    expect(liste.find((x) => x.id === "a").status).toBe("bestaetigt");
  });
  it("compte les Vorschläge à traiter", () => {
    expect(offeneVorschlaege(kosten, { a: { status: "bestaetigt" } })).toBe(2);
    expect(offeneVorschlaege(kosten, {})).toBe(3);
  });
  it("chip de statut", () => {
    expect(zuordnungStatusInfo("bestaetigt").farbe).toBe("gruen");
    expect(zuordnungStatusInfo("abgelehnt").farbe).toBe("orange");
  });
});

describe("baustellenBasis — agrégat Lohn/Kraftstoff/Erlös par Baustelle", () => {
  const einsaetze = [
    baustelle("BS Nord", "e1"), baustelle("BS Nord", "e2"), baustelle("BS Süd", "e3"),
  ];
  const lohnBy = { e1: 500, e2: 500, e3: 300 };
  const fuelBy = { e1: 40, e2: 0, e3: 20 };
  const erloes = { e1: 1200, e2: 0, e3: 400 };
  it("somme par Baustelle sur la période", () => {
    const bs = baustellenBasis({ einsaetze, lohnBy, fuelBy, erloes, periode: "monat", ankerIso: ANKER });
    expect(bs.get("BS Nord").lohnCt).toBe(100000); // 1000 € en centimes
    expect(bs.get("BS Nord").kraftstoffCt).toBe(4000); // 40 €
    expect(bs.get("BS Nord").erloesCt).toBe(120000);
    expect(bs.get("BS Süd").lohnCt).toBe(30000);
  });
  it("exclut ce qui est hors période", () => {
    const eAlt = [{ ...baustelle("BS Nord", "x"), date: new Date("2026-01-01") }];
    const bs = baustellenBasis({ einsaetze: eAlt, lohnBy: { x: 999 }, fuelBy: {}, erloes: {}, periode: "monat", ankerIso: ANKER });
    expect(bs.size).toBe(0);
  });
});

describe("rentabilitaetJeBaustelle — rentabilité auto + Pauschal-Umlage (§20/§64)", () => {
  const einsaetze = [
    baustelle("BS Nord", "e1"), baustelle("BS Süd", "e2"),
  ];
  const lohnBy = { e1: 500, e2: 300 };
  const fuelBy = { e1: 40, e2: 20 };
  const erloes = { e1: 1000, e2: 200 };
  const kostenPositionen = [
    { id: "k1", baustelle: "BS Nord", betrag: 100, datum: iso(0), verteilungsregel: "direkt", kategorie: "verpflegung" },
  ];
  it("Kosten = Lohn+Kraftstoff+Material+Sonstige+Pauschal ; Gewinn = Erlös−Kosten", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze, lohnBy, fuelBy, erloes, kostenPositionen, decisions: { k1: { status: "bestaetigt" } },
      besondereKosten: 60, periode: "monat", ankerIso: ANKER, sortBy: "name",
    });
    const nord = r.zeilen.find((x) => x.baustelle === "BS Nord");
    expect(nord.lohn).toBe(500);
    expect(nord.kraftstoff).toBe(40);
    expect(nord.sonstige).toBe(100);
    // Pauschal 60 € réparti pro_kopf_tag (1 Einsatz-Tag chacun) → 30 € par Baustelle.
    expect(nord.pauschalUmlage).toBe(30);
    expect(nord.kosten).toBe(500 + 40 + 100 + 30);
    expect(nord.gewinn).toBe(1000 - (500 + 40 + 100 + 30));
  });
  it("Pauschal-Umlage traçable : Σ verteilt = pool (au centime)", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze, lohnBy, fuelBy, erloes, kostenPositionen: [], decisions: {},
      besondereKosten: 100, periode: "monat", ankerIso: ANKER,
    });
    expect(r.pauschal.carburant).toBe(100);
    expect(r.pauschal.verteilt).toBe(100); // aucun centime perdu
    expect(r.summe.pauschalUmlage).toBe(100);
  });
  it("coût pauschalisé (abgelehnt) rejoint le pool, pas la Baustelle", () => {
    const kp = [{ id: "kp", baustelle: "BS Nord", betrag: 200, datum: iso(0), verteilungsregel: "direkt", kategorie: "leasing" }];
    const r = rentabilitaetJeBaustelle({
      einsaetze, lohnBy, fuelBy, erloes, kostenPositionen: kp, decisions: { kp: { status: "abgelehnt" } },
      besondereKosten: 0, periode: "monat", ankerIso: ANKER, sortBy: "name",
    });
    const nord = r.zeilen.find((x) => x.baustelle === "BS Nord");
    expect(nord.sonstige).toBe(0);                 // plus imputé en direct
    expect(r.pauschal.kosten).toBe(200);           // passé au pool pauschal
    expect(r.summe.pauschalUmlage).toBe(200);      // redistribué
  });
  it("marque les déficitaires et trie déficit d'abord par défaut", () => {
    const r = rentabilitaetJeBaustelle({
      einsaetze, lohnBy, fuelBy, erloes, kostenPositionen: [], decisions: {},
      besondereKosten: 0, periode: "monat", ankerIso: ANKER,
    });
    // BS Süd : Erlös 200 − (300+20) < 0 → déficit, en tête.
    expect(r.zeilen[0].baustelle).toBe("BS Süd");
    expect(r.zeilen[0].defizit).toBe(true);
    expect(r.summe.defizitaer).toBe(1);
  });
});

describe("sortiereRentabilitaet", () => {
  const z = [
    { baustelle: "A", gewinn: -100, erloes: 500, kosten: 600, marge: -20 },
    { baustelle: "B", gewinn: 300, erloes: 1000, kosten: 700, marge: 30 },
  ];
  it("gewinn = déficit d'abord", () => expect(sortiereRentabilitaet(z, "gewinn")[0].baustelle).toBe("A"));
  it("erloes = plus gros d'abord", () => expect(sortiereRentabilitaet(z, "erloes")[0].baustelle).toBe("B"));
  it("name = alphabétique", () => expect(sortiereRentabilitaet(z, "name")[0].baustelle).toBe("A"));
});

describe("median & defizitAnalyse — mesures + chiffres (§20)", () => {
  it("médiane paire/impaire", () => {
    expect(median([1, 2, 3])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(median([])).toBe(0);
  });
  const alle = [
    { baustelle: "Def", kunde: "K", lohn: 900, kraftstoff: 200, material: 0, sonstige: 100, pauschalUmlage: 50, kosten: 1250, erloes: 800, gewinn: -450, marge: null, defizit: true },
    { baustelle: "OK1", kunde: "K", lohn: 400, kraftstoff: 80, material: 0, sonstige: 40, pauschalUmlage: 50, kosten: 570, erloes: 900, gewinn: 330, marge: 36.7, defizit: false },
    { baustelle: "OK2", kunde: "K", lohn: 500, kraftstoff: 90, material: 0, sonstige: 60, pauschalUmlage: 50, kosten: 700, erloes: 1000, gewinn: 300, marge: 30, defizit: false },
  ];
  it("chantier déficitaire : fehlbetrag + postes triés + leviers chiffrés", () => {
    const an = defizitAnalyse(alle[0], alle);
    expect(an.defizit).toBe(true);
    expect(an.fehlbetrag).toBe(450);
    expect(an.posten[0].key).toBe("lohn");       // plus gros poste en tête
    expect(an.vergleichsbasis).toBe(2);          // 2 chantiers comparés (même Kunde)
    // Lohn (900) au-dessus du médian (450) → une mesure chiffrée proposée.
    const hebelLohn = an.massnahmen.find((m) => m.hebel === "posten_lohn");
    expect(hebelLohn).toBeTruthy();
    expect(hebelLohn.betrag).toBeGreaterThan(0);
    expect(an.massnahmen[0].betrag).toBeGreaterThanOrEqual(an.massnahmen[an.massnahmen.length - 1].betrag);
  });
  it("chantier sans Erlös → levier « Rechnung zuordnen »", () => {
    const ohne = { baustelle: "X", kunde: "K", lohn: 500, kraftstoff: 0, material: 0, sonstige: 0, pauschalUmlage: 0, kosten: 500, erloes: 0, gewinn: -500, marge: null, defizit: true };
    const an = defizitAnalyse(ohne, [ohne]);
    expect(an.massnahmen.some((m) => m.hebel === "erloes_fehlt")).toBe(true);
  });
});

describe("eigeneKostenFehler — validation Kosten propres", () => {
  it("catégorie/ betrag obligatoires", () => {
    expect(eigeneKostenFehler({ kategorie: "xxx", betrag: 10 })).toMatch(/Kategorie/);
    expect(eigeneKostenFehler({ kategorie: "verpflegung", betrag: "" })).toMatch(/Betrag/);
    expect(eigeneKostenFehler({ kategorie: "frei", betrag: 10 })).toMatch(/Freie/);
    expect(eigeneKostenFehler({ kategorie: "verpflegung", betrag: -1 })).toMatch(/negativ/);
    expect(eigeneKostenFehler({ kategorie: "verpflegung", betrag: 10 })).toBe(null);
  });
});

describe("kostenPositionLabel & pauschalSchluessel", () => {
  it("label : bezeichnung > frei > kategorie", () => {
    expect(kostenPositionLabel({ bezeichnung: "Miete" })).toBe("Miete");
    expect(kostenPositionLabel({ kategorie: "frei", kategorieFrei: "Büro" })).toBe("Büro");
    expect(kostenPositionLabel({ kategorie: "leasing" })).toBe("leasing");
  });
  it("clé pauschal pro_kopf_tag ∝ Einsatz-Tage", () => {
    const s = pauschalSchluessel([{ tage: 3 }, { tage: 1 }]);
    expect(s({ tage: 3 })).toBeCloseTo(0.75);
    expect(s({ tage: 1 })).toBeCloseTo(0.25);
  });
});
