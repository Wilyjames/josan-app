// Tests de la logique pure Lohn (P7, Wortlaut §24/§11) : calcul automatique
// (Grundlohn + Zuschläge, réutilise lib/lohn.js), règle Ausfall bezahlt
// (heures comptées, sans Zuschläge par défaut, avec si einstellbar), option
// « nur bestätigt » (Bestätigung verte), Verlauf Tag/Woche/Monat, exports.
import { describe, it, expect } from "vitest";
import {
  LOHN_KONFIG_DEF, normLohnKonfig,
  PERIODEN, periodenKey, periodenTitel, monateVerfuegbar,
  istAusfallBezahlt, zaehltMit, lohnEinsatz,
  berechneLohnMonat, maVerlauf, maMonatDetail,
  csvMonat, csvDatev, datevZeilen, csvVerlauf,
} from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

// --- Stammdaten factices (sd.loehne, sd.zuschlaege) --------------------------
const SD = {
  mitarbeiter: [
    { id: "m1", name: "Anton", personalnr: "P-1" },
    { id: "m2", name: "Bea" },
  ],
  loehne: {
    m1: { std: 20 },          // 20 €/h partout
    m2: { std: 18, "100 SI": 24 }, // 18 €/h, mais 24 pour SiPO
  },
  zuschlaege: {
    regeln: [
      { id: "z-nacht", name: "Nachtzuschlag", proz: 25, typ: "nacht", von: "22:00", bis: "06:00", tage: [], aktiv: true },
      { id: "z-so", name: "Sonntagszuschlag", proz: 50, typ: "tag", von: "", bis: "", tage: [6], aktiv: true },
      { id: "z-off", name: "Aus", proz: 30, typ: "tag", tage: [5], aktiv: false },
    ],
    feiertage: [],
  },
  pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }],
};

// Einsatz factice — un mercredi (jour de semaine, pas de Zuschlag So/Nacht)
function einsatz(over = {}) {
  const d = over.date || new Date("2026-07-15T00:00:00"); // mercredi
  return {
    id: over.id || "e1", name: over.name || "Anton", funktion: over.funktion || "100 SI",
    von: over.von || "08:00", bis: over.bis || "16:00", net: over.net != null ? over.net : 450, // 8h - 30min pause
    baustelle: over.baustelle || "BS", date: d, tag: 2, uhrzeit: `${over.von || "08:00"}–${over.bis || "16:00"}`,
    status: over.status || "Erfolgreich",
    wirk: over.wirk || statusWirkung(over.status || "Erfolgreich"),
    ...over,
  };
}

describe("normLohnKonfig", () => {
  it("défaut : Ausfall sans Zuschläge, calcul sur tout, pas d'arrondi", () => {
    expect(normLohnKonfig(null)).toEqual(LOHN_KONFIG_DEF);
  });
  it("borne rundung et zielStundenWoche", () => {
    expect(normLohnKonfig({ rundung: "xx" }).rundung).toBe("none");
    expect(normLohnKonfig({ rundung: "cent" }).rundung).toBe("cent");
    expect(normLohnKonfig({ zielStundenWoche: 0 }).zielStundenWoche).toBe(40);
    expect(normLohnKonfig({ zielStundenWoche: 35 }).zielStundenWoche).toBe(35);
  });
});

describe("Perioden — base d'export Tag/Woche/Monat/Jahr", () => {
  it("expose les 4 périodes", () => expect(PERIODEN).toEqual(["tag", "woche", "monat", "jahr"]));
  it("clés jour / mois / année", () => {
    const d = new Date("2026-07-15T00:00:00");
    expect(periodenKey(d, "tag")).toBe("2026-07-15");
    expect(periodenKey(d, "monat")).toBe("2026-07");
    expect(periodenKey(d, "jahr")).toBe("2026");
    expect(periodenKey(d, "woche")).toMatch(/^2026-W\d\d$/);
  });
  it("titre lisible", () => {
    expect(periodenTitel("2026-07", "monat")).toMatch(/2026/);
    expect(periodenTitel("2026-W29", "woche")).toMatch(/KW 29/);
  });
  it("monateVerfuegbar : uniquement les Einsätze zählenden", () => {
    const list = [einsatz({ date: new Date("2026-07-15") }), einsatz({ date: new Date("2026-08-01") }),
      einsatz({ status: "Storniert", wirk: statusWirkung("Storniert"), date: new Date("2026-09-01") })];
    expect(monateVerfuegbar(list)).toEqual(["2026-07", "2026-08"]);
  });
});

describe("lohnEinsatz — Grundlohn + Zuschläge", () => {
  it("jour de semaine : Grundlohn = 7,5 h × 24 € (SiPO) sans Zuschlag", () => {
    const L = lohnEinsatz(SD, LOHN_KONFIG_DEF, einsatz({ name: "Bea" }), null);
    expect(L.rate).toBe(24);              // funktion SiPO pour Bea
    expect(L.netMin).toBe(450);
    expect(L.grund).toBeCloseTo(450 / 60 * 24, 6); // 180
    expect(L.zuschlaege.sum).toBe(0);
    expect(L.brutto).toBeCloseTo(180, 6);
  });
  it("dimanche : Sonntagszuschlag 50 %", () => {
    const so = einsatz({ name: "Anton", date: new Date("2026-07-19T00:00:00"), tag: 6 }); // dimanche
    const L = lohnEinsatz(SD, LOHN_KONFIG_DEF, so, null);
    expect(L.grund).toBeCloseTo(450 / 60 * 20, 6); // 150
    expect(L.zuschlaege.sum).toBeCloseTo(150 * 0.5, 6); // 75
    expect(L.brutto).toBeCloseTo(225, 6);
  });
});

describe("Règle Ausfall bezahlt (§2.7)", () => {
  const auf = einsatz({ name: "Anton", status: "Ausfallschicht bezahlt", wirk: statusWirkung("Ausfallschicht bezahlt") });
  it("détecté comme Ausfall bezahlt", () => expect(istAusfallBezahlt(auf)).toBe(true));
  it("heures comptées, Grundlohn payé, PAS de Zuschläge par défaut", () => {
    const L = lohnEinsatz(SD, LOHN_KONFIG_DEF, auf, null);
    expect(L.netMin).toBe(450);
    expect(L.grund).toBeCloseTo(150, 6); // 7,5h × 20
    expect(L.zuschlaege.sum).toBe(0);
    expect(L.brutto).toBeCloseTo(150, 6);
  });
  it("Ausfall unbezahlt : rien ne compte", () => {
    const un = einsatz({ status: "Ausfallschicht unbezahlt", wirk: statusWirkung("Ausfallschicht unbezahlt") });
    expect(zaehltMit(un, LOHN_KONFIG_DEF, null)).toBe(false);
  });
  it("option ausfallBezahltZuschlaege : Zuschläge inclus si le jour en génère (dimanche)", () => {
    const soAuf = einsatz({ name: "Anton", date: new Date("2026-07-19T00:00:00"), tag: 6,
      status: "Ausfallschicht bezahlt", wirk: statusWirkung("Ausfallschicht bezahlt") });
    const ohne = lohnEinsatz(SD, { ausfallBezahltZuschlaege: false }, soAuf, null);
    const mit = lohnEinsatz(SD, { ausfallBezahltZuschlaege: true }, soAuf, null);
    expect(ohne.zuschlaege.sum).toBe(0);
    expect(mit.zuschlaege.sum).toBeCloseTo(75, 6);
    expect(mit.brutto).toBeCloseTo(225, 6);
  });
});

describe("berechneLohnMonat — agrégat par Mitarbeiter", () => {
  const einsaetze = [
    einsatz({ id: "a1", name: "Anton", date: new Date("2026-07-15") }),                 // 150
    einsatz({ id: "a2", name: "Anton", date: new Date("2026-07-19"), tag: 6 }),          // 150 + 75 So
    einsatz({ id: "b1", name: "Bea", date: new Date("2026-07-16") }),                    // 180
    einsatz({ id: "x1", name: "Anton", date: new Date("2026-08-01") }),                  // autre mois
    einsatz({ id: "s1", name: "Bea", status: "Storniert", wirk: statusWirkung("Storniert"), date: new Date("2026-07-17") }),
  ];
  it("filtre le mois et ignore storniert", () => {
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, monat: "2026-07" });
    expect(res.rows.map((r) => r.name)).toEqual(["Anton", "Bea"]); // trié
    const anton = res.rows.find((r) => r.name === "Anton");
    expect(anton.count).toBe(2);
    expect(anton.grund).toBeCloseTo(300, 6);
    expect(anton.zuschlagSum).toBeCloseTo(75, 6);
    expect(anton.brutto).toBeCloseTo(375, 6);
    const bea = res.rows.find((r) => r.name === "Bea");
    expect(bea.count).toBe(1);
    expect(bea.brutto).toBeCloseTo(180, 6);
  });
  it("somme cohérente", () => {
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, monat: "2026-07" });
    expect(res.summe.brutto).toBeCloseTo(555, 6);
    expect(res.summe.mitarbeiter).toBe(2);
  });
  it("rundung euro arrondit le Brutto par MA", () => {
    const list = [einsatz({ id: "r1", name: "Anton", net: 100 })]; // 100/60*20 = 33,333…
    const res = berechneLohnMonat({ einsaetze: list, sd: SD, konfig: { rundung: "euro" }, monat: "2026-07" });
    expect(res.rows[0].brutto).toBeCloseTo(33.333, 2);
    expect(res.rows[0].bruttoGerundet).toBe(33);
  });
  it("ohneSatz compté quand aucun Stundensatz", () => {
    const sansSatz = { ...SD, loehne: {} };
    const res = berechneLohnMonat({ einsaetze: [einsatz({ id: "z", name: "Anton" })], sd: sansSatz, konfig: LOHN_KONFIG_DEF, monat: "2026-07" });
    expect(res.rows[0].ohneSatz).toBe(1);
    expect(res.rows[0].brutto).toBe(0);
  });
});

describe("Option nur bestätigt (Bestätigung verte)", () => {
  const einsaetze = [
    einsatz({ id: "g", name: "Anton", date: new Date("2026-07-15") }),
    einsatz({ id: "o", name: "Anton", date: new Date("2026-07-16") }),
  ];
  const statusMap = new Map([["g", { st: "bestaetigt" }], ["o", { st: "offen" }]]);
  it("option désactivée (nurBestaetigt:false) : tout compte", () => {
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-07", statusMap });
    expect(res.rows[0].count).toBe(2);
  });
  it("défaut (nurBestaetigt on) : seul l'Einsatz vert compte", () => {
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, monat: "2026-07", statusMap });
    expect(res.rows[0].count).toBe(1);
  });
  it("avec option : seul l'Einsatz vert compte", () => {
    const res = berechneLohnMonat({ einsaetze, sd: SD, konfig: { nurBestaetigt: true }, monat: "2026-07", statusMap });
    expect(res.rows[0].count).toBe(1);
    expect(res.rows[0].grund).toBeCloseTo(150, 6);
  });
  it("Ausfall bezahlt compte même en mode bestätigt (plus confirmable)", () => {
    const auf = einsatz({ id: "auf", name: "Anton", status: "Ausfallschicht bezahlt", wirk: statusWirkung("Ausfallschicht bezahlt"), date: new Date("2026-07-17") });
    const sm = new Map([["auf", { st: "offen" }]]);
    expect(zaehltMit(auf, { nurBestaetigt: true }, sm)).toBe(true);
  });
});

describe("maVerlauf — base d'export Tag/Woche/Monat", () => {
  const einsaetze = [
    einsatz({ id: "v1", name: "Anton", date: new Date("2026-07-15") }),
    einsatz({ id: "v2", name: "Anton", date: new Date("2026-07-16") }),
    einsatz({ id: "v3", name: "Anton", date: new Date("2026-08-03") }),
    einsatz({ id: "v4", name: "Bea", date: new Date("2026-07-15") }),
  ];
  it("groupe par mois", () => {
    const v = maVerlauf({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, name: "Anton", periode: "monat" });
    expect(v.rows.map((r) => r.key)).toEqual(["2026-07", "2026-08"]);
    expect(v.rows[0].n).toBe(2);
    expect(v.summe.n).toBe(3);
  });
  it("groupe par jour", () => {
    const v = maVerlauf({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, name: "Anton", periode: "tag" });
    expect(v.rows.length).toBe(3);
  });
  it("ne mélange pas les Mitarbeiter", () => {
    const v = maVerlauf({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, name: "Bea", periode: "jahr" });
    expect(v.summe.n).toBe(1);
  });
  it("maMonatDetail : Einsätze triés du mois", () => {
    const d = maMonatDetail({ einsaetze, sd: SD, konfig: LOHN_KONFIG_DEF, name: "Anton", monat: "2026-07" });
    expect(d.length).toBe(2);
    expect(d[0].date <= d[1].date).toBe(true);
  });
});

describe("Exports — CSV / DATEV / Verlauf", () => {
  const res = berechneLohnMonat({
    einsaetze: [einsatz({ id: "d1", name: "Bea", date: new Date("2026-07-19"), tag: 6 })], // dimanche → So-Zuschlag
    sd: SD, konfig: LOHN_KONFIG_DEF, monat: "2026-07",
  });
  it("csvMonat : en-tête + ligne + Summe", () => {
    const csv = csvMonat(res);
    expect(csv).toMatch(/Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden/); // n°102
    expect(csv).toMatch(/"Bea"/);
    expect(csv).toMatch(/"Summe"/);
  });
  it("datevZeilen : une ligne Grundlohn + une ligne par Zuschlag-Art", () => {
    const z = datevZeilen(res, SD);
    expect(z.find((x) => x.bezeichnung === "Grundlohn")).toBeTruthy();
    expect(z.find((x) => x.bezeichnung === "Sonntagszuschlag")).toBeTruthy();
    expect(z[0].personalnr).toBeDefined();
  });
  it("csvDatev : format Steuerberater", () => {
    expect(csvDatev(res, SD)).toMatch(/Personalnummer;Name;Steuerklasse;Monat;Lohnart/); // n°102
  });
  it("csvVerlauf : en-tête Zeitraum + Summe", () => {
    const v = maVerlauf({ einsaetze: [einsatz({ id: "cv", name: "Anton" })], sd: SD, konfig: LOHN_KONFIG_DEF, name: "Anton", periode: "monat" });
    const csv = csvVerlauf(v);
    expect(csv).toMatch(/Zeitraum;Einsaetze/);
    expect(csv).toMatch(/"Summe"/);
  });
});
