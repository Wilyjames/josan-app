// K-CONCEPT-LOTS n°6 (compte 3, 20.12.2026) · fix:v2_neubewerten_einheit_1220 — concept 16.8 : UNE règle « recalculer /
// nouvel accord ». La décision venait du `switch` de zeit/vertraege.js#neuBewerten, les textes du tableau ZEILEN_168
// (anschluss/neuberechnen.js). AN : ENTSCHEIDUNG_168 (même fichier que ZEILEN_168) donne la décision aux DEUX entrées,
// neuBewerten168 (un changement) et neuBewertungLauf (deux lectures réelles). AUS : la sortie d'hier, à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import * as NEUBERECHNEN from "../../anschluss/neuberechnen.js";
import { V2_NEUBEWERTEN_EINHEIT_SCHALTER, ENTSCHEIDUNG_168, entscheidung168, neubewertenEinheitAn } from "../../anschluss/neuberechnen.js";
import { neuBewerten, AENDERUNGEN } from "../vertraege.js";
import { V2_NEUBERECHNEN, neuberechnenEinrichten, neuBewerten168, neuBewertungLauf, ZEILE_VON_ALT, _neuBewertungLeeren } from "../neuBewertung168.js";
import { anschlussLesen, ausgangAus, ZEILEN_168 } from "../../anschluss/index.js";
import { dossierOeffnen, varianteHinzufuegen, waehlen, uebergang, operationPlanen } from "../../dossier/entscheidung.js";
import { berlinMinuten } from "../../kern/index.js";
import { app, OPT } from "../../anschluss/__tests__/_welt.js";

neuberechnenEinrichten({ an: () => schalterAn(V2_NEUBERECHNEN), motor: NEUBERECHNEN });   // ce que fait anschluss/echt.js (n° 19)
afterEach(() => { schalterLeserSetzen(null); _neuBewertungLeeren(); });
const karte = (einheit) => schalterLeserSetzen(() => ({ [V2_NEUBERECHNEN]: "an", ...(einheit === undefined ? {} : { [V2_NEUBEWERTEN_EINHEIT_SCHALTER]: einheit }) }));

// les six cas réels du banc neuberechnen-1219 (zeit.test.js:248-256)
const DOSSIER = { abhaengig: { s1: ["v2", "v1"], bett1: ["v3"] }, operationenOffen: ["op2", "op1"] };
const FAELLE = [
  [{ art: "zeit_oder_quali", objektId: "s1" }, DOSSIER], [{ art: "zeit_oder_quali", objektId: "s1" }, { ...DOSSIER, folgenGeaendert: true }],
  [{ art: "bett_oder_bestand", objektId: "bett1" }, DOSSIER], [{ art: "nachweis_korrigiert", objektId: "x" }, DOSSIER],
  [{ art: "recht_oder_mandat", objektId: "x" }, DOSSIER], [{ art: "nur_bezeichnung", objektId: "s1" }, DOSSIER],
];

// la lecture réelle (forme d'anschluss-neuberechnen-1217) : quatre Kästen, un dossier autorisé qui tient A
function semaine({ uhrA = "22:00-06:00", titelA = "A" } = {}) {
  const kasten = (tag, uhr, titel, leute) => {
    const days = Array.from({ length: 7 }, () => ({})); days[tag] = { uhrzeit: uhr };
    const titles = Array(7).fill(""); titles[tag] = titel;
    return { titles, days, soll: [{ funktion: "100 SI", anzahl: 1 }], pers: leute.map(([g, f, m]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === tag ? { gemeldet: g, funktion: f, maId: m } : {})) })) };
  };
  return { tag: "KW51-2026", monday: "2026-12-14T11:00:00.000Z", blocks: [
    kasten(0, uhrA, titelA, [["P1", "100 SI", "m1"]]), kasten(0, "22:00-06:00", "B", [["P2", "100 SI", "m2"]]),
    kasten(1, "14:00-22:00", "C", [["P1", "100 SI", "m1"]]), kasten(3, "08:00-16:00", "D", [["P3", "100 SI", "m3"]]),
  ] };
}
const A = "KW51-2026|0|0";
const SD = { mitarbeiter: [{ id: "m1", name: "P1", kuerzel: "P1" }, { id: "m2", name: "P2", kuerzel: "P2" }, { id: "m3", name: "P3", kuerzel: "P3" }] };
const lesen = (w = {}) => anschlussLesen(app({ weeks: [semaine(w)], sd: SD }), { ...OPT, bis: "2026-12-20" });
const T = berlinMinuten("2026-12-14", "16:00");
function dossier(alt) {
  let d = dossierOeffnen({ mandat: { objekt: `engagement:${A}`, verantwortlich: "Disposition", ziel: "A halten", kostenGrenze: null }, ausgang: ausgangAus(alt, T) });
  d = varianteHinzufuegen(d, { name: "P0" });
  d = waehlen(d, { varianteId: d.varianten[0].id, autor: "Geschäftsführung" }).dossier;
  for (const ph of ["autorisiert", "revalidierung", "in_ausfuehrung"]) d = uebergang(d, ph, { zeit: T + 1 }).dossier;
  return operationPlanen(d, { schritt: "team-a", modul: "planung", geste: "aufgabe", art: "umkehrbar", ziel: `engagement:${A}` }).dossier;
}

describe("fix:v2_neubewerten_einheit_1220 · la clé", () => {
  it("AUS par défaut ; seule « an » allume ; lecteur en panne = AUS", () => {
    expect(neubewertenEinheitAn()).toBe(false);
    for (const v of ["aus", "ja", "AN", true]) { schalterLeserSetzen(() => ({ [V2_NEUBEWERTEN_EINHEIT_SCHALTER]: v })); expect(neubewertenEinheitAn()).toBe(false); }
    schalterLeserSetzen(() => ({ [V2_NEUBEWERTEN_EINHEIT_SCHALTER]: "an" }));
    expect(neubewertenEinheitAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(neubewertenEinheitAn()).toBe(false);
  });
});

describe("le tableau unique", () => {
  it("une ligne de décision pour chaque ligne de texte, ni plus ni moins", () => {
    expect(Object.keys(ENTSCHEIDUNG_168).sort()).toEqual(Object.keys(ZEILEN_168).sort());
    expect(Object.values(ZEILE_VON_ALT).sort()).toEqual(Object.keys(ENTSCHEIDUNG_168).sort());
  });
  it("la plus forte des lignes touchées ; « folgen » ne joue que pour zeit_quali", () => {
    expect(entscheidung168([])).toBe("beibehalten");
    expect(entscheidung168(["bezeichnung"])).toBe("beibehalten");
    expect(entscheidung168(["bezeichnung", "bestand"])).toBe("neu_rechnen");
    expect(entscheidung168(["zeit_quali"])).toBe("neu_rechnen");
    expect(entscheidung168(["zeit_quali"], { folgenGeaendert: true })).toBe("neue_zustimmung");
    expect(entscheidung168(["bestand", "befund"], { folgenGeaendert: true })).toBe("neu_rechnen");
    expect(entscheidung168(["befund", "recht"])).toBe("neue_zustimmung");
    expect(entscheidung168(["inconnue"])).toBe("beibehalten");
  });
  it("le tableau rend EXACTEMENT la décision de l'ancien switch, sur les 5 arts et les deux valeurs de folgen", () => {
    for (const art of AENDERUNGEN) for (const folgenGeaendert of [false, true]) {
      expect(entscheidung168([ZEILE_VON_ALT[art]], { folgenGeaendert }), `${art}/${folgenGeaendert}`).toBe(neuBewerten({ art, objektId: "s1" }, { ...DOSSIER, folgenGeaendert }).entscheidung);
    }
  });
});

describe("neuBewerten168 (un changement)", () => {
  it("AUS (clé absente ou « aus ») : la sortie d'hier, à l'octet", () => {
    karte(undefined); const hier = FAELLE.map(([a, d]) => JSON.stringify(neuBewerten168(a, d)));
    karte("aus"); const aus = FAELLE.map(([a, d]) => JSON.stringify(neuBewerten168(a, d)));
    expect(aus).toEqual(hier);
    expect(JSON.parse(hier[0])).toEqual({ ...neuBewerten(...FAELLE[0]), text: ZEILEN_168.zeit_quali.entscheidung, zeile: "zeit_quali", aenderung: ZEILEN_168.zeit_quali.aenderung, invalidierungText: ZEILEN_168.zeit_quali.invalidierung });
  });
  it("AN : la décision vient du tableau ; mêmes ids invalidés, même texte qu'hier", () => {
    karte(undefined); const hier = FAELLE.map(([a, d]) => neuBewerten168(a, d));
    karte("an"); const an = FAELLE.map(([a, d]) => neuBewerten168(a, d));
    expect(an).toEqual(hier);   // le tableau et l'ancien switch disent la même chose sur les six cas réels
    expect(an.map((r) => r.entscheidung)).toEqual(["neu_rechnen", "neue_zustimmung", "neu_rechnen", "neu_rechnen", "neue_zustimmung", "beibehalten"]);
  });
  it("AN sans moteur posé (o.motor absent et pose retirée) : AUS, comme hier", () => {
    karte("an");
    neuberechnenEinrichten(null);
    try { expect(JSON.stringify(neuBewerten168(...FAELLE[1]))).toBe(JSON.stringify(neuBewerten(...FAELLE[1]))); }
    finally { neuberechnenEinrichten({ an: () => schalterAn(V2_NEUBERECHNEN), motor: NEUBERECHNEN }); }
  });
});

describe("neuBewertungLauf (deux lectures réelles) : la MÊME règle", () => {
  it("AUS : aucune décision ajoutée, la sortie d'hier à l'octet", () => {
    const a = lesen(), b = lesen({ uhrA: "21:00-05:00" }), d = dossier(a);
    karte(undefined); const hier = JSON.stringify([neuBewertungLauf(a, b), neuBewertungLauf(a, b, { dossier: d })]);
    karte("aus"); const aus = JSON.stringify([neuBewertungLauf(a, b), neuBewertungLauf(a, b, { dossier: d })]);
    expect(aus).toBe(hier);
    expect(JSON.parse(hier).some((r) => Object.prototype.hasOwnProperty.call(r, "entscheidung"))).toBe(false);
  });
  it("AN : horaire changé sans accord → neu_rechnen ; avec un accord qui tombe → neue_zustimmung ; libellé seul → beibehalten", () => {
    karte("an");
    const a = lesen(), d = dossier(a);
    const ohne = neuBewertungLauf(a, lesen({ uhrA: "21:00-05:00" }));
    expect(ohne.zeilen.map((z) => z.zeile)).toEqual(["zeit_quali"]);
    expect(ohne.entscheidung).toBe("neu_rechnen");
    const mit = neuBewertungLauf(a, lesen({ uhrA: "21:00-05:00" }), { dossier: d });
    expect(mit.freigabe.neueFreigabe).toBe(true);
    expect(mit.entscheidung).toBe("neue_zustimmung");
    // la même règle que l'entrée « un changement » : zeit_oder_quali + folgen changées
    expect(mit.entscheidung).toBe(neuBewerten168({ art: "zeit_oder_quali", objektId: "s1" }, { ...DOSSIER, folgenGeaendert: true }).entscheidung);
    const titel = neuBewertungLauf(a, lesen({ titelA: "A Nord" }), { dossier: d });
    expect(titel.freigabe.neueFreigabe).toBe(false);
    expect(titel.entscheidung).toBe("beibehalten");
    expect(titel.entscheidung).toBe(neuBewerten168({ art: "nur_bezeichnung", objektId: "s1" }, DOSSIER).entscheidung);
    // le reste de la sortie ne bouge pas
    karte(undefined);
    const { entscheidung, ...rest } = mit;
    expect(rest).toEqual(neuBewertungLauf(a, lesen({ uhrA: "21:00-05:00" }), { dossier: d }));
    expect(entscheidung).toBe("neue_zustimmung");
  });
});
