// ============================================================
//  paie A4 (10.11.2026) — LE MITARBEITER-VERLAUF (vues Monat et Jahr) DIT LE
//  BRUTTO ET L'AUSZAHLUNG DU LOHN-MONAT.
//
//  HIER le Verlauf additionnait Grundlohn + Zuschläge + absences payées +
//  Aufstockung, et s'arrêtait là : ni le AZK-Geld du mois (Aufbau retenu,
//  Abbau / Aufbau du mois d'avant versés — règle LN-ABGLEICH datée 01.09.2026),
//  ni le VMA versé n'y entraient. Monde inventé :
//   · « P-A4-TZ », Teilzeit 80 h à 14,00 € : octobre 88 h → Lohn-Monat
//     1 120,00 €, Verlauf 1 232,00 € ; novembre 40 h → 672,00 € contre 560,00 € ;
//   · « P-A4-VZ », Vollzeit à 15,00 € : 2 Schichten de 8 h (2 × 8,00 € de VMA),
//     Vorschuss coupé 100,00 € → Lohn-Monat Auszahlung 156,00 €, Verlauf 140,00 € ;
//   · « P-A4-NUR », Teilzeit 80 h à 14,00 € : 88 h en octobre, AUCUNE Schicht
//     en novembre → le Lohn-Monat de novembre lui verse 112,00 € du compte ;
//     le Verlauf n'avait pas de ligne « November ».
//  APRÈS : le Verlauf LIT ces deux montants sur la ligne du Lohn-Monat de cet
//  homme (`lohnMonatZeileRechner`) — vues Monat et Jahr seulement (comme les
//  Abzüge : un montant mensuel ne se découpe pas en jours ni en semaines).
// ============================================================
import { describe, it, expect } from "vitest";
import { maVerlauf, csvVerlauf, mitAbzuegen, abzuegeJeMitarbeiter } from "../logic.js";
import { lohnMonatRechner, lohnMonatZeileRechner, geldMonateVon } from "../lohnMonatRezept.js";
import { kategorienVerlauf } from "../nachweis.js";
import { mitarbeiterVerlaufDokument } from "../export.js";
import { statusWirkung, ZUSCHLAG_DEF, netMinutes, normSd } from "../../../lib/lohn.js";

const TZ = { id: "p-a4-tz", name: "P-A4-TZ", vertrag: "teilzeit_80" };
const VZ = { id: "p-a4-vz", name: "P-A4-VZ", vertrag: "vollzeit_168" };
const NUR = { id: "p-a4-nur", name: "P-A4-NUR", vertrag: "teilzeit_80" };
const SD = normSd({ mitarbeiter: [TZ, VZ, NUR], loehne: { [TZ.id]: { std: 14 }, [VZ.id]: { std: 15 }, [NUR.id]: { std: 14 } }, funktionsZusaetze: {}, zuschlaege: { ...ZUSCHLAG_DEF }, vertragStunden: {} });
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const schicht = (ma, iso) => ({ id: "a4-" + (++lauf), name: ma.name, funktion: "100 SI", ...lundi(iso), date: iso, von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30",
  net: netMinutes("07:00", "15:30", iso), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BV-A4" });
const OKT11 = ["01", "02", "05", "06", "07", "08", "09", "12", "13", "14", "16"];
const E = [
  ...OKT11.map((t) => schicht(TZ, `2026-10-${t}`)), ...["02", "03", "04", "05", "06"].map((t) => schicht(TZ, `2026-11-${t}`)),
  schicht(VZ, "2026-10-05"), schicht(VZ, "2026-10-06"),
  ...OKT11.map((t) => schicht(NUR, `2026-10-${t}`)),
];
const ANTRAEGE = [{ id: "u-a4", typ: "urlaub", status: "genehmigt", name: VZ.name, von: "2026-10-19", bis: "2026-10-20" }];
const VORSCHUSS = [{ id: "v-a4", typ: "vorschuss", name: VZ.name, mitarbeiterId: VZ.id, betrag: 100, status: "abgezogen", abzuege: [{ monat: "2026-10", betrag: 100, grund: "Vorschuss Oktober" }] }];
const KONFIG = { nurBestaetigt: false };
const LAGER = { ist: {}, anwesen: {}, durchfuehrung: {}, antraege: ANTRAEGE, conf2: {}, zeitbefunde: null, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [], abschluesse: {} };

/** Le Lohn-Monat de l'écran (recette entière + Abzüge), la ligne d'un homme. */
const rechne = lohnMonatRechner({ einsaetze: E, sd: SD, konfig: KONFIG, statusMap: null, lager: LAGER });
const lohnMonat = (monat, ma) => mitAbzuegen(rechne(monat), abzuegeJeMitarbeiter({ antraege: VORSCHUSS, kraftstoff: [], monat })).rows.find((r) => r.name === ma.name) || null;
/** Le Verlauf tel que l'écran le monte (VerlaufTab). */
const verlaufVon = (ma, periode = "monat", { mitGeld = true } = {}) => {
  const kategorien = kategorienVerlauf({ ma, antraege: ANTRAEGE, schulungen: [], feiertage: SD.zuschlaege.feiertage, einsaetze: E, sd: SD });
  const abz = (key, name) => (name === VZ.name && (key === "2026-10" || key === "2026")) ? 100 : 0;
  const monatsZeile = lohnMonatZeileRechner({ ma, einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, antraege: ANTRAEGE, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [] });
  const geldMonate = geldMonateVon({ einsaetze: E, kategorien, name: ma.name, bis: "2026-12" });
  return maVerlauf({ einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, name: ma.name, periode, abzuegeJeKey: abz, abzugMonate: ["2026-10"], kategorien,
    ...(mitGeld ? { monatsZeile, geldMonate } : {}) });
};
const reihe = (v, key) => v.rows.find((g) => g.key === key) || null;

describe("paie A4 ① — la ligne d'un homme seul EST sa ligne du Lohn-Monat entier", () => {
  it.each([[TZ, "2026-10"], [TZ, "2026-11"], [VZ, "2026-10"], [NUR, "2026-10"], [NUR, "2026-11"]])("%o · %s", (ma, monat) => {
    const allein = lohnMonatZeileRechner({ ma, einsaetze: E, sd: SD, konfig: KONFIG, ist: {}, antraege: ANTRAEGE, verwaltung: {}, azkEinstellungen: [], merk: {}, azkKorrekturen: [] })(monat);
    const ganz = rechne(monat).rows.find((r) => r.name === ma.name);
    for (const f of ["netMin", "grund", "zuschlagSum", "katBetrag", "brutto", "vma", "vmaTage"]) expect(allein[f], f).toBe(ganz[f]);
    expect(allein.azkAuszahlung || 0, "azkAuszahlung").toBe(ganz.azkAuszahlung || 0);
  });
  it("un mois sans rien pour lui : null", () => {
    expect(lohnMonatZeileRechner({ ma: VZ, einsaetze: E, sd: SD, konfig: KONFIG })("2026-07")).toBeNull();
  });
});

describe("paie A4 ② — vue Monat : Brutto et Auszahlung du Lohn-Monat", () => {
  it("Teilzeit, octobre : 1 120,00 € (hier 1 232,00 €) ; novembre : 672,00 € (hier 560,00 €)", () => {
    const hier = verlaufVon(TZ, "monat", { mitGeld: false });
    expect([reihe(hier, "2026-10").brutto, reihe(hier, "2026-11").brutto]).toEqual([1232, 560]);
    const v = verlaufVon(TZ);
    expect([reihe(v, "2026-10").azkAuszahlung, reihe(v, "2026-10").brutto]).toEqual([-112, 1120]);
    expect([reihe(v, "2026-11").azkAuszahlung, reihe(v, "2026-11").brutto]).toEqual([112, 672]);
    for (const m of ["2026-10", "2026-11"]) {
      expect(reihe(v, m).brutto, m).toBe(lohnMonat(m, TZ).brutto);
      expect(reihe(v, m).auszahlung, m).toBe(lohnMonat(m, TZ).auszahlung);
    }
  });
  it("Vollzeit, octobre : 2 × 120,00 + 16 h d'Urlaub (240,00) = 480,00 € brut, + 16,00 € de VMA − 100,00 € = 396,00 € versés (hier 380,00 €)", () => {
    const L = lohnMonat("2026-10", VZ);
    expect([L.grund, L.katBetrag, L.brutto, L.vma, L.abzuege, L.auszahlung]).toEqual([240, 240, 480, 16, 100, 396]);
    expect(reihe(verlaufVon(VZ, "monat", { mitGeld: false }), "2026-10").auszahlung).toBe(380);
    const g = reihe(verlaufVon(VZ), "2026-10");
    expect([g.brutto, g.vma, g.vmaTage, g.abzuege, g.auszahlung]).toEqual([480, 16, 2, 100, 396]);
  });
  it("un mois SANS Schicht où le compte paie a sa ligne : novembre, 112,00 €", () => {
    expect(reihe(verlaufVon(NUR, "monat", { mitGeld: false }), "2026-11"), "hier : aucune ligne").toBeNull();
    const L = lohnMonat("2026-11", NUR);
    expect([L.count, L.brutto, L.auszahlung]).toEqual([0, 112, 112]);
    const g = reihe(verlaufVon(NUR), "2026-11");
    expect([g.n, g.azkAuszahlung, g.brutto, g.auszahlung, g.monate]).toEqual([0, 112, 112, 112, ["2026-11"]]);
  });
  it("la Summe du Verlauf = Σ des lignes ; sur les deux mois l'argent d'hier et d'aujourd'hui est le même (1 792,00 €)", () => {
    const v = verlaufVon(TZ);
    expect(v.summe.brutto).toBe(1792);
    expect(v.summe.azkAuszahlung, "−112 + 112 : la Summe ne porte pas de champ à zéro").toBeUndefined();
    expect(verlaufVon(TZ, "monat", { mitGeld: false }).summe.brutto).toBe(1792);
    expect(verlaufVon(NUR).summe.azkAuszahlung).toBeUndefined();
    expect(verlaufVon(VZ).summe.vma).toBe(16);
  });
});

describe("paie A4 ③ — vue Jahr : la somme des mois ; vues Woche et Tag : inchangées", () => {
  it("Jahr 2026, Vollzeit : octobre 480,00 + le 25.12 férié (8 h, 120,00) = 600,00 brut ; VMA 16,00, Abzüge 100,00 → 516,00 versés (hier 500,00)", () => {
    const g = reihe(verlaufVon(VZ, "jahr"), "2026");
    expect([g.brutto, g.vma, g.abzuege, g.auszahlung]).toEqual([600, 16, 100, 516]);
    expect(reihe(verlaufVon(VZ, "jahr", { mitGeld: false }), "2026").auszahlung).toBe(500);
    // la vue Jahr est la somme des vues Monat
    const monate = verlaufVon(VZ).rows;
    expect(monate.reduce((s, x) => s + x.auszahlung, 0)).toBe(516);
  });
  it("Jahr 2026, Teilzeit : −112 + 112 = 0 → Brutto 1 792,00 €, les deux mois sont nommés", () => {
    const g = reihe(verlaufVon(TZ, "jahr"), "2026");
    expect([g.azkAuszahlung, g.brutto]).toEqual([0, 1792]);
    expect(g.monate).toEqual(["2026-10", "2026-11"]);
  });
  it.each(["woche", "tag"])("vue %s : ni AZK ni VMA (un montant mensuel ne se découpe pas) — sortie identique à hier", (periode) => {
    expect(verlaufVon(TZ, periode)).toEqual(verlaufVon(TZ, periode, { mitGeld: false }));
    expect(verlaufVon(VZ, periode)).toEqual(verlaufVon(VZ, periode, { mitGeld: false }));
  });
  it("sans `monatsZeile` (anciens appelants, bancs) : aucun champ nouveau", () => {
    const v = verlaufVon(VZ, "monat", { mitGeld: false });
    expect(Object.keys(v.summe)).not.toContain("azkAuszahlung");
    expect(Object.keys(v.summe)).not.toContain("vma");
    expect(v.rows.every((g) => g.azkAuszahlung === undefined && g.vma === undefined)).toBe(true);
  });
});

describe("paie A4 ④ — les exports du Verlauf s'additionnent", () => {
  const zahl = (s) => Number(String(s).replace(/"/g, "").replace(",", "."));
  const tabelle = (csv) => { const [kopf, ...z] = csv.trim().split(/\r?\n/).map((l) => l.split(";")); return z.map((l) => Object.fromEntries(kopf.map((k, i) => [k, l[i]]))); };
  it("CSV Teilzeit : colonne AZK ; Grundlohn + Zuschlaege + AbwesenheitBezahlt + AZK = Brutto, ligne par ligne", () => {
    const csv = csvVerlauf(verlaufVon(TZ));
    expect(csv.split(/\r?\n/)[0]).toBe("Mitarbeiter;Zeitraum;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;AZK;Brutto;Abzuege;Auszahlung");
    const z = tabelle(csv);
    expect(z.map((l) => [l.AZK, l.Brutto])).toEqual([["-112,00", "1120,00"], ["112,00", "672,00"], ["0,00", "1792,00"]]);
    for (const l of z) expect(Math.round((zahl(l.Grundlohn) + zahl(l.Zuschlaege) + zahl(l.AbwesenheitBezahlt) + zahl(l.AZK)) * 100)).toBe(Math.round(zahl(l.Brutto) * 100));
  });
  it("CSV Vollzeit : colonne VMA ; Brutto + VMA − Abzuege = Auszahlung", () => {
    const csv = csvVerlauf(verlaufVon(VZ));
    expect(csv.split(/\r?\n/)[0]).toBe("Mitarbeiter;Zeitraum;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;VMA;Abzuege;Auszahlung");
    for (const l of tabelle(csv)) expect(Math.round((zahl(l.Brutto) + zahl(l.VMA) - zahl(l.Abzuege)) * 100)).toBe(Math.round(zahl(l.Auszahlung) * 100));
    expect(tabelle(csv)[0].Auszahlung).toBe("396,00");
  });
  it("CSV sans AZK ni VMA : l'en-tête d'hier, à l'octet près", () => {
    expect(csvVerlauf(verlaufVon(VZ, "monat", { mitGeld: false })).split(/\r?\n/)[0]).toBe("Mitarbeiter;Zeitraum;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;Brutto;Abzuege;Auszahlung");
  });
  it("PDF Teilzeit : la colonne « AZK-Geld » est posée juste avant le Gesamt qu'elle explique", () => {
    const v = verlaufVon(TZ);
    const dok = mitarbeiterVerlaufDokument({ name: TZ.name, periode: "monat", verlauf: v, detail: [], konfig: KONFIG });
    const t = dok.bloecke.find((b) => Array.isArray(b.kopf) && b.kopf.includes("AZK-Geld"));
    expect(t.kopf.slice(-2)).toEqual(["AZK-Geld", "Gesamt"]);
    expect(t.zeilen.every((z) => z.length === t.kopf.length)).toBe(true);
    expect(t.summe.length).toBe(t.kopf.length);
    const ohne = mitarbeiterVerlaufDokument({ name: VZ.name, periode: "monat", verlauf: verlaufVon(VZ, "monat", { mitGeld: false }), detail: [], konfig: KONFIG });
    expect(JSON.stringify(ohne.bloecke)).not.toContain("AZK-Geld");
  });
});

describe("paie A4 ⑤ — geldMonateVon", () => {
  it("les mois des Einsätze et des catégories, plus le mois d'après chacun, bornés", () => {
    expect(geldMonateVon({ einsaetze: E, kategorien: [], name: NUR.name, bis: "2026-12" })).toEqual(["2026-10", "2026-11"]);
    expect(geldMonateVon({ einsaetze: E, kategorien: [{ datum: "2026-12-24" }], name: NUR.name, bis: "2026-12" })).toEqual(["2026-10", "2026-11", "2026-12"]);
    expect(geldMonateVon({ einsaetze: E, kategorien: [], name: TZ.name, bis: "2026-10" })).toEqual(["2026-10"]);
    expect(geldMonateVon({ einsaetze: [], kategorien: [{ datum: "2026-12-24" }], name: "x" })).toEqual(["2026-12", "2027-01"]);
  });
});
