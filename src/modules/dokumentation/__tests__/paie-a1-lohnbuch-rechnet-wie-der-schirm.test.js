// ============================================================
//  paie A1 (10.11.2026) — LE LIVRE « LOHN » DE LA DOKUMENTATION CALCULE
//  COMME L'ÉCRAN LOHN-MONAT : LA RECETTE ENTIÈRE (lohn/lohnMonatRezept.js).
//
//  HIER le livre appelait `berechneLohnMonat` avec SA carte de catégories
//  (jours Büro compris) et sans AZK-Geld, sans Sonderfälle du plancher 8 h,
//  sans carte des Zeitbefunde, sans Ausgleich. Cas chiffrés (monde inventé) :
//   ① Teilzeit 80 h à 14,00 € : octobre 88 h → écran 1 120,00 € (8 h retenues),
//     livre 1 232,00 € ; novembre 40 h → écran 672,00 €, livre 560,00 € ;
//   ② Vollzeit à 15,00 €, une Schicht de 8 h + un jour Büro validé de 8 h :
//     écran 120,00 € (le Büro a sa propre paie, n°143) — livre 240,00 € ;
//   ③ Schicht de 4 h le 10.11.2026 (plancher 8 h, règle datée 09.11.) marquée
//     Sonderfall : écran 60,00 € — livre 120,00 € (Aufstockung payée quand même).
//  Le banc compare la recette à l'ancien appel du livre, rejoué mot pour mot.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnMonatRechner, LOHN_MONAT_LAGER } from "../../lohn/lohnMonatRezept.js";
import { berechneLohnMonat, lohnSonderfallKey } from "../../lohn/logic.js";
import { kategorienAusDaten } from "../../lohn/nachweis.js";
import { lohnbuch } from "../buecher/lohn.js";
import { statusWirkung, ZUSCHLAG_DEF, netMinutes, normSd } from "../../../lib/lohn.js";
import { istBuero } from "../../../lib/einsatzbereich.js";

const TZ = { id: "p-a1-tz", name: "P-A1-TZ", vertrag: "teilzeit_80" };
const VZ = { id: "p-a1-vz", name: "P-A1-VZ", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [TZ, VZ], loehne: { [TZ.id]: { std: 14 }, [VZ.id]: { std: 15 } }, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF }, vertragStunden: {} });
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const schicht = (ma, iso, von = "07:00", bis = "15:30") => ({ id: "a1-" + (++lauf), name: ma.name, funktion: "100 SI", ...lundi(iso), date: iso, von, bis, uhrzeit: `${von}-${bis}`,
  net: netMinutes(von, bis, iso), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BV-A1" });
const E = [
  ...["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "16"].map((t) => schicht(TZ, `2026-10-${t}`)),
  ...["02", "03", "04", "05", "06"].map((t) => schicht(TZ, `2026-11-${t}`)),
  schicht(VZ, "2026-10-01"),
  schicht(VZ, "2026-11-10", "07:00", "11:00"),
];
const BUERO = [{ id: "b-a1", maId: VZ.id, datum: "2026-10-20", stunden: 8, geprueft: true, von: "08:00", bis: "16:00" }];
const KONFIG = { nurBestaetigt: false };
const LAGER = { ist: {}, anwesen: {}, durchfuehrung: {}, antraege: [], conf2: {}, zeitbefunde: null, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [], abschluesse: {} };

/** L'appel du livre d'HIER, mot pour mot (repository.js, avant paie A1). */
const gestern = (monat) => {
  const kats = new Map();
  for (const ma of SD.mitarbeiter) kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: [], schulungen: [], einsaetze: E, sd: SD, feiertage: SD.zuschlaege.feiertage, buero: BUERO }));
  return berechneLohnMonat({ einsaetze: E, sd: SD, konfig: KONFIG, statusMap: null, ist: {}, monat, kategorienJeMa: kats });
};
const heute = (lager = LAGER) => lohnMonatRechner({ einsaetze: E, sd: SD, konfig: KONFIG, statusMap: null, lager });
const zeile = (res, ma) => res.rows.find((r) => r.name === ma.name);

describe("paie A1 ① — AZK : l'Aufbau retenu et le compte versé entrent au livre", () => {
  const rechne = heute();
  it("octobre : 1 120,00 € (hier 1 232,00 €)", () => {
    expect(zeile(gestern("2026-10"), TZ).brutto).toBe(1232);
    const A = zeile(rechne("2026-10"), TZ);
    expect([A.grund, A.azkAuszahlung, A.brutto]).toEqual([1232, -112, 1120]);
  });
  it("novembre : 672,00 € (hier 560,00 €)", () => {
    expect(zeile(gestern("2026-11"), TZ).brutto).toBe(560);
    const A = zeile(rechne("2026-11"), TZ);
    expect([A.grund, A.azkAuszahlung, A.brutto]).toEqual([560, 112, 672]);
  });
  it("sur les deux mois, l'argent est le même : 1 792,00 € — seul le MOIS où il tombe était faux", () => {
    expect(zeile(gestern("2026-10"), TZ).brutto + zeile(gestern("2026-11"), TZ).brutto).toBe(1792);
    expect(zeile(rechne("2026-10"), TZ).brutto + zeile(rechne("2026-11"), TZ).brutto).toBe(1792);
  });
});

describe("paie A1 ② — un jour Büro validé n'entre pas au Brutto du chantier", () => {
  it("8 h de chantier + 8 h de Büro : 120,00 € (hier 240,00 €), aucune catégorie « buero » sur la ligne", () => {
    const alt = zeile(gestern("2026-10"), VZ);
    expect([alt.katStunden, alt.katBetrag, alt.brutto]).toEqual([8, 120, 240]);
    const neu = zeile(heute()("2026-10"), VZ);
    expect([neu.katStunden, neu.katBetrag, neu.brutto]).toEqual([0, 0, 120]);
    expect(Object.keys(neu.katJe || {})).toEqual([]);
  });
});

describe("paie A1 ③ — le Sonderfall du plancher 8 h est lu", () => {
  const SONDER = { [lohnSonderfallKey(VZ.name, "2026-11-10")]: { name: VZ.name, datum: "2026-11-10", grund: "Schicht auf eigenen Wunsch gekürzt", akteur: "P-A1 Lohn" } };
  it("sans Sonderfall : 4 h payées + 4 h d'Aufstockung = 120,00 €", () => {
    const A = zeile(heute({ ...LAGER, sonderfaelle: {} })("2026-11"), VZ);
    expect([A.grund, A.mindest, A.brutto]).toEqual([60, 60, 120]);
  });
  it("jour marqué Sonderfall : 60,00 € (le livre d'hier ne lisait pas la carte : 120,00 €)", () => {
    const A = zeile(heute({ ...LAGER, sonderfaelle: SONDER })("2026-11"), VZ);
    expect(A.brutto).toBe(60);
    expect(+A.mindest || 0).toBe(0);
  });
});

describe("paie A1 ④ — la recette reçoit TOUS les magasins de l'écran", () => {
  it("la carte des Zeitbefunde connaît ses cinq magasins (plus seulement `ist`)", () => {
    expect(heute().befund.magazine).toEqual({ anwesen: true, ist: true, durchfuehrung: true, antraege: true, conf: true });
    expect(lohnMonatRechner({ einsaetze: E, sd: SD, konfig: KONFIG, lager: { ist: {} } }).befund.magazine)
      .toEqual({ anwesen: false, ist: true, durchfuehrung: false, antraege: false, conf: false });
  });
  it("le lecteur du livre charge ces magasins et passe par la recette", () => {
    const D = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    const fn = D.slice(D.indexOf("async function lohnMonateLesen("), D.indexOf("LESER.lohn = async"));
    for (const k of ["anwesen", "durchfuehrung", "zeitbefunde", "azkEinstellungen", "merk", "azkKorrekturen", "abschluesse"]) expect(fn, k).toContain(`sGet(LOHN_MONAT_LAGER.${k},`);
    expect(fn).toContain("sonderfallRepository.alle()");
    expect(fn).toContain("res = rechne(m);");
    expect(fn, "plus de carte de catégories maison, plus de jours Büro dans le Brutto du chantier").not.toMatch(/kategorienAusDaten|buero: buero \|\| \[\] \}\)\)/);
    expect(LOHN_MONAT_LAGER).toMatchObject({ zeitbefunde: "state:zeitbefunde", abschluesse: "state:monatsabschluss", merk: "state:nachweis" });
  });
});

describe("paie A1 ⑤ — au livre, les postes s'additionnent au Brutto", () => {
  it("octobre, Teilzeit : Grundlohn 1.232,00 € + AZK-Geld −112,00 € = Brutto 1.120,00 €", () => {
    const res = heute()("2026-10");
    const welt = { monate: { "2026-10": res }, freigaben: {}, klaerung: [], abschluss: {}, bueroAbschluss: {}, buero: BUERO, mitarbeiter: SD.mitarbeiter, sd: SD };
    const { buch } = lohnbuch(welt, { spanne: { art: "monat", von: "2026-10-01", bis: "2026-10-31" }, jetzt: new Date("2026-11-10T10:00:00") });
    const o = buch.objekte.find((x) => x.art === "mitarbeiter" && x.titel === TZ.name);
    const posten = Object.fromEntries(o.bloecke.find((b) => /^Oktober 2026 — /.test(b.titel)).zeilen);
    expect(posten["Grundlohn"]).toBe("1.232,00 €");
    expect(posten["AZK-Geld (Abbau + Aufbau Vormonat − einbehaltener Aufbau)"]).toBe("-112,00 €");
    expect(posten["Brutto"]).toBe("1.120,00 €");
    const vz = Object.fromEntries(buch.objekte.find((x) => x.titel === VZ.name).bloecke.find((b) => /^Oktober 2026 — /.test(b.titel)).zeilen);
    expect(vz["Brutto"]).toBe("120,00 €");
    expect(vz["Büro-Stunden (separate Abrechnung)"], "le jour Büro reste visible, à sa place").toBe("8 h");
    expect(Object.keys(vz)).not.toContain("AZK-Geld (Abbau + Aufbau Vormonat − einbehaltener Aufbau)");
  });
});

describe("paie A1 ⑥ — EXT-15 tient : le personnel Büro n'a pas de ligne au Lohn de chantier", () => {
  it("un Büro-Mitarbeiter avec 3 jours d'Urlaub accordés : aucune ligne ; le même en chantier (Vollzeit) : 24 h payées", () => {
    const urlaub = (name) => [{ id: "u-a1", typ: "urlaub", status: "genehmigt", name, von: "2026-10-19", bis: "2026-10-21" }];
    const BU = { id: "p-a1-bu", name: "P-A1-BUERO", vertrag: "vollzeit_168", einsatzbereich: "buero" };
    expect(istBuero(BU)).toBe(true);
    const sdBu = normSd({ ...SD, mitarbeiter: [...SD.mitarbeiter, BU], loehne: { ...SD.loehne, [BU.id]: { std: 20 } } });
    const res = lohnMonatRechner({ einsaetze: E, sd: sdBu, konfig: KONFIG, lager: { ...LAGER, antraege: urlaub(BU.name) } })("2026-10");
    expect(res.rows.map((r) => r.name)).toEqual([TZ.name, VZ.name]);
    const chantier = lohnMonatRechner({ einsaetze: E, sd: SD, konfig: KONFIG, lager: { ...LAGER, antraege: urlaub(VZ.name) } })("2026-10");
    expect([zeile(chantier, VZ).katStunden, zeile(chantier, VZ).katBetrag]).toEqual([24, 360]);
  });
});

describe("P7-LOHN (23.12) ⑦ — la chaîne AZK ne se coupe pas au bord de la période", () => {
  it("novembre lu seul : 560,00 € ; avec toutes les semaines : 672,00 €, comme l'écran", () => {
    const nur = lohnMonatRechner({ einsaetze: E.filter((e) => e.date >= "2026-10-25"), sd: SD, konfig: KONFIG, statusMap: null, lager: LAGER });
    expect(zeile(nur("2026-11"), TZ).brutto).toBe(560);
    expect(zeile(heute()("2026-11"), TZ).brutto).toBe(672);
  });
  it("le lecteur du livre lit toutes les semaines", () => {
    const D = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    const fn = D.slice(D.indexOf("LESER.lohn = async"), D.indexOf("LESER.verwaltung = async"));
    expect(fn).toContain("wochenLesen(null)");
  });
});
