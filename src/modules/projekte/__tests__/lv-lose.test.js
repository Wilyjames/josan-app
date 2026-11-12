// lv-lose (09.11.2026) — positions LV par Los, Abrufe comptés seulement sur
// facture écrite ET validée, alarme à 25 % de reste, budget par factures.
// Données INVENTÉES (aucune donnée de client).
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import { losStand, projektLvStand, einheitAusKurztext, rechnungenDesLos, nachtragVorschlagAusLos, LV_REST_SCHWELLE, lvAlarme } from "../lvLose.js";
import { lvAusWorkbook, zeitraumAus, loseZusammenfuehren } from "../lvImport.js";

const los = (over = {}) => ({
  id: "los_A", projektNr: "P-100", titel: "Los A", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [
    { nr: "01.01.0010", kurztext: "[h] Einsatz Aufsicht", preis: 20, mengeLV: 1000, mengeNT: 0 },
    { nr: "03.01.0010", kurztext: "[St] Signal aufbauen", preis: 10, mengeLV: 40, mengeNT: 0 },
  ],
  abrufe: [], rechnungsSchluessel: [], ...over,
});
const reg = [
  { nr: "RE-1", anr: "P-100", netto: 9000, status: "offen", von: "2026-12-01", bis: "2026-12-31" },
  { nr: "RE-2", anr: "P-100", netto: 6000, status: "bezahlt", von: "2027-01-01", bis: "2027-01-31" },
  { nr: "RE-9", anr: "P-100", netto: 500, status: "Storno", von: "2027-01-01", bis: "2027-01-31" },
];
const zuordnung = { "k1": { nr: "RE-1", bestaetigt: true }, "k2": { nr: "RE-2", bestaetigt: true } };

describe("lv-lose · Mengen par position", () => {
  it("einheit lue dans le Kurztext", () => {
    expect(einheitAusKurztext("[ZSS] Zulage")).toEqual({ einheit: "ZSS", text: "Zulage" });
    expect(einheitAusKurztext("sans")).toEqual({ einheit: "", text: "sans" });
  });
  it("Abruf compté seulement si la Rechnung est écrite ET validée", () => {
    const l = los({ abrufe: [
      { ln: "LN 1", rechnungNr: "RE-1", mengen: { "01.01.0010": 300 } },
      { ln: "LN 2", rechnungNr: "RE-3", mengen: { "01.01.0010": 100 } },           // pas au registre
      { ln: "LN 3", rechnungNr: "RE-2", mengen: { "01.01.0010.": 50 } },            // validée, nr avec point final
      { ln: "LN 4", rechnungNr: "", mengen: { "01.01.0010": 10 } },                 // sans facture
    ] });
    const s = losStand(l, { reg, zuordnung: { k1: zuordnung.k1 } });
    const p = s.positionen[0];
    expect(p.ist).toBe(300);
    expect(p.offen).toBe(160);
    expect(s.abrufe.map((a) => a.grund)).toEqual([null, "rechnung_fehlt", "nicht_validiert", "ohne_rechnung"]);
  });
  it("une facture storno ne valide rien, une validation refusée non plus", () => {
    const l = los({ abrufe: [{ ln: "LN 1", rechnungNr: "RE-9", mengen: { "01.01.0010": 900 } }] });
    const s = losStand(l, { reg, zuordnung: { k: { nr: "RE-9", bestaetigt: true } } });
    expect(s.positionen[0].ist).toBe(0);
    const s2 = losStand(los({ abrufe: [{ rechnungNr: "RE-1", mengen: { "01.01.0010": 900 } }] }), { reg, zuordnung: { k: { nr: "RE-1", bestaetigt: true, abgelehnt: true } } });
    expect(s2.positionen[0].ist).toBe(0);
  });
  it("alarme à 25 % de reste exactement, erschöpft à 0, überschritten sous 0", () => {
    const mit = (m) => losStand(los({ abrufe: [{ rechnungNr: "RE-1", mengen: { "01.01.0010": m } }] }), { reg, zuordnung }).positionen[0].stufe;
    expect(LV_REST_SCHWELLE).toBe(0.25);
    expect(mit(749)).toBe("ok");
    expect(mit(750)).toBe("nachtrag");
    expect(mit(1000)).toBe("erschoepft");
    expect(mit(1001)).toBe("ueber");
  });
  it("Menge-NT élargit le soll ; seuil réglable par projet", () => {
    const l = los({ positionen: [{ nr: "1", kurztext: "[h] x", preis: 1, mengeLV: 100, mengeNT: 100 }], abrufe: [{ rechnungNr: "RE-1", mengen: { 1: 150 } }] });
    expect(losStand(l, { reg, zuordnung }).positionen[0]).toMatchObject({ soll: 200, rest: 50, stufe: "nachtrag" });
    expect(projektLvStand({ lose: [l], lvSchwelle: 0.2 }, { reg, zuordnung }).lose[0].positionen[0].stufe).toBe("ok");
  });
  it("une position inconnue est signalée, pas perdue", () => {
    const s = losStand(los({ abrufe: [{ rechnungNr: "RE-1", mengen: { "09.99": 5 } }] }), { reg, zuordnung });
    expect(s.unbekanntePositionen).toEqual(["09.99"]);
  });
});

describe("lv-lose · Budget par factures", () => {
  // L4 (09.11.2026, le propriétaire) — « à chaque fois qu'un LN ET la facture équivalente sortent, la somme
  // est défalquée » : le budget ne baisse que par la PAIRE (LN compté + sa facture). Ces deux bancs
  // tenaient avant « toute facture du Los défalque » ; ils nomment maintenant la règle de la paire.
  const paar = (over = {}) => los({ abrufe: [
    { ln: "LN 1", rechnungNr: "RE-1", mengen: { "01.01.0010": 450 } },
    { ln: "LN 2", rechnungNr: "RE-2", mengen: { "01.01.0010": 300 } }], ...over });
  it("budget soll = Σ Preis × Menge ; défalqué = factures APPAIRÉES à un LN compté, storno exclu", () => {
    const s = losStand(paar(), { reg, zuordnung });
    expect(s.budget.soll).toBe(20400);
    expect(s.budget.nachAbrechnung).toBe(15000);
    expect(s.budget.rest).toBe(5400);
    expect(s.budget.stufe).toBe("ok"); // 5400 / 20400 = 26,5 % de la somme totale
    expect(s.budget.abgerechnet).toEqual(["RE-1", "RE-2"]);
    // les mêmes factures SANS LN : montrées, pas défalquées
    const o = losStand(los(), { reg, zuordnung });
    expect(o.budget).toMatchObject({ nachAbrechnung: 0, nachRechnungen: 15000, rest: 20400, ohneLn: ["RE-1", "RE-2"] });
    // LN présent mais facture non validée : pas de paire, rien de défalqué
    const nv = losStand(paar(), { reg, zuordnung: { k1: zuordnung.k1 } });
    expect(nv.budget.nachAbrechnung).toBe(9000);
  });
  it("alarme quand il reste ≤ 25 % de la somme totale du Los ; Gutschrift défalquée", () => {
    const r = [...reg, { nr: "RE-4", anr: "P-100", netto: 300, status: "offen", von: "2027-02-01", bis: "2027-02-28" }];
    const z = { ...zuordnung, k4: { nr: "RE-4", bestaetigt: true } };
    const mit4 = paar({ abrufe: [...paar().abrufe, { ln: "LN 3", rechnungNr: "RE-4", mengen: { "03.01.0010": 30 } }] });
    expect(losStand(mit4, { reg: r, zuordnung: z }).budget.stufe).toBe("nachtrag"); // 5100 / 20400 = 25 %
    const g = [...r, { nr: "GS-1", anr: "P-100", netto: -300, status: "offen", von: "2027-02-01", bis: "2027-02-28" }];
    expect(losStand(mit4, { reg: g, zuordnung: z }).budget.nachAbrechnung).toBe(15000);
  });
  it("facture hors Zeitraum du Los ou d'un autre Objekt : non comptée", () => {
    const r = [{ nr: "A", anr: "P-100", netto: 1, von: "2026-10-01", bis: "2026-10-31" }, { nr: "B", anr: "P-200", netto: 1, von: "2027-01-01" }, { nr: "C", baustelle: "p-100", netto: 1, von: "2027-01-01" }];
    expect(rechnungenDesLos(los(), r).map((x) => x.nr)).toEqual(["C"]);
  });
  it("numéro cité par l'Abruf d'un autre Los : à cet autre Los seulement", () => {
    const a = los(), b = los({ id: "los_B", projektNr: "P-101", abrufe: [{ rechnungNr: "RE-2", mengen: {} }] });
    expect(rechnungenDesLos(a, reg, [a, b]).map((x) => x.nr)).toEqual(["RE-1"]);
    expect(rechnungenDesLos(b, reg, [a, b]).map((x) => x.nr)).toEqual(["RE-2"]);
  });
  it("écart Mengen / Rechnungen signalé au-delà de 2 %", () => {
    const s = losStand(los({ abrufe: [{ rechnungNr: "RE-1", mengen: { "01.01.0010": 300 } }] }), { reg, zuordnung });
    expect(s.budget.nachMengen).toBe(6000);
    expect(s.budget.nachAbrechnung).toBe(9000);
    expect(s.budget.abweichung).toBe(true); // 9000 facturés pour 6000 de LN validés
  });
});

describe("lv-lose · plusieurs Lose par projet", () => {
  it("chaque Los son calcul ; projet = somme, alarme = pire Los", () => {
    const a = los(), b = los({ id: "los_B", projektNr: "P-101", abrufe: [{ rechnungNr: "RE-7", mengen: { "03.01.0010": 40 } }] });
    const r = [...reg, { nr: "RE-7", anr: "P-101", netto: 400, von: "2027-01-01" }];
    const p = projektLvStand({ lose: [a, b] }, { reg: r, zuordnung: { ...zuordnung, k7: { nr: "RE-7", bestaetigt: true } } });
    expect(p.lose.map((l) => l.budget.nachRechnungen)).toEqual([15000, 400]);
    expect(p.soll).toBe(40800);
    expect(p.stufe).toBe("erschoepft");
    expect(p.alarmLose).toBe(1);
    expect(nachtragVorschlagAusLos(p.lose[1]).positionen.map((x) => x.nr)).toEqual(["03.01.0010"]);
  });
  it("projet sans Lose : null (l'écran d'avant reste)", () => {
    expect(projektLvStand({ budget: { gesamt: 5 } })).toBe(null);
  });
});

describe("lv-lose · import Mengenermittlung", () => {
  const blatt = (pnr, ln) => XLSX.utils.aoa_to_sheet([
    ["", "Nachtrag"],
    ["", "Auftraggeber Muster", "", "Projektleiter", "", "", "x"],
    ["", "Vergabe-Nr.", "V-0001", "Name", "x"],
    ["", "Maßnahme", "Maßnahme Muster", "Mobil", "x"],
    ["", "Projekt-Nr.", pnr, "Mail", "x"],
    ["", "Projekt", "Los " + pnr],
    ["", "Zeitraum", "01.12.2026 - 31.12.2027"],
    ["", "Bestell-Nr.", "x"],
    [],
    ["", "Positionen", "Kurztext", "Preis", "Menge - LV", "Betrag - LV", "Rest - LV", "Menge - NT", "Betrag - NT", "LN 1", "LN 2", "LN 3", "LN 4"],
    ["", "01.01.0010.", "[h] Einsatz Aufsicht", 20, 1000, 20000, 0, "", 0, ln, 0, 0, 5],
    ["", "03.01.0010.", "[St] Signal", 10, 40, 400, 0, 4, 40, 0, 0, 0, 0],
  ]);
  const wb = { SheetNames: ["P-100", "P-101", "Notizen"], Sheets: { "P-100": blatt("P-100", 100), "P-101": blatt("P-101", 0), Notizen: XLSX.utils.aoa_to_sheet([["frei"]]) } };
  it("une feuille = un Los ; méta, positions, LN → Abrufe offen ; contacts non lus", () => {
    const r = lvAusWorkbook(wb);
    expect(r.vertrag).toEqual({ auftraggeber: "Auftraggeber Muster", vergabeNr: "V-0001", massnahme: "Maßnahme Muster" });
    expect(r.lose.map((l) => l.projektNr)).toEqual(["P-100", "P-101"]);
    const l = r.lose[0];
    expect(l).toMatchObject({ titel: "Los P-100", zeitraum: { von: "2026-12-01", bis: "2027-12-31" }, bestellNr: "" });
    expect(l.positionen[0]).toEqual({ nr: "01.01.0010", kurztext: "[h] Einsatz Aufsicht", einheit: "h", preis: 20, mengeLV: 1000, mengeNT: 0 });
    expect(l.positionen[1].mengeNT).toBe(4);
    expect(l.abrufe.map((a) => [a.ln, a.mengen])).toEqual([["LN 1", { "01.01.0010": 100 }], ["LN 4", { "01.01.0010": 5 }]]);
    expect(JSON.stringify(r)).not.toMatch(/Projektleiter|Mobil|Mail/);
    expect(r.fehler).toEqual([{ blatt: "Notizen", grund: "kein_lv_kopf" }]);
    // Rest-LV recalculé sur TOUTES les LN (la feuille n'en soustrayait que 3) — et LN non facturées : offen.
    const s = losStand(l, { reg: [], zuordnung: {} });
    expect(s.positionen[0]).toMatchObject({ ist: 0, offen: 105 });
  });
  it("zeitraumAus", () => {
    expect(zeitraumAus("01.12.2026 - 31.12.2027")).toEqual({ von: "2026-12-01", bis: "2027-12-31" });
  });
  it("réimport : les Abrufe saisis dans l'app restent, ceux du fichier sont remplacés", () => {
    const alt = [{ ...lvAusWorkbook(wb).lose[0], abrufe: [{ ln: "LN 9", rechnungNr: "RE-1", mengen: { "01.01.0010": 1 } }, { ln: "LN 1", ausImport: true, mengen: { "01.01.0010": 99 } }], rechnungsSchluessel: ["A-1"] }];
    const f = loseZusammenfuehren(alt, lvAusWorkbook(wb).lose);
    expect(f[0].abrufe.map((a) => a.ln)).toEqual(["LN 9", "LN 1", "LN 4"]);
    expect(f[0].abrufe[1].mengen["01.01.0010"]).toBe(100);
    expect(f[0].rechnungsSchluessel).toEqual(["A-1"]);
    expect(f.length).toBe(2);
  });
});

describe("lv-lose L4 · 25 % de la somme totale du projet et les cloches", () => {
  const p = (a, b) => ({ id: "pj", titel: "Muster", lose: [
    los({ id: "los_A", projektNr: "P-100", abrufe: [{ rechnungNr: "RE-1", mengen: { "01.01.0010": a } }] }),
    los({ id: "los_B", projektNr: "P-101", abrufe: [{ rechnungNr: "RE-7", mengen: { "01.01.0010": b } }] })] });
  const r = (a, b) => [{ nr: "RE-1", anr: "P-100", netto: a * 20, von: "2027-01-01" }, { nr: "RE-7", anr: "P-101", netto: b * 20, von: "2027-01-01" }];
  const z = { a: { nr: "RE-1", bestaetigt: true }, b: { nr: "RE-7", bestaetigt: true } };
  it("le projet a son propre seuil : 25 % de la somme totale de TOUS les Lose", () => {
    // Los A : 900 h × 20 = 18000 / 20400 → 11,8 % de reste (alarme) ; Los B : 600 h → 41 % ; projet 40800 − 30000 = 26,5 %
    const s = projektLvStand(p(900, 600), { reg: r(900, 600), zuordnung: z });
    expect(s.gesamtStufe).toBe("ok");
    expect(s.lose.map((l) => l.budget.stufe)).toEqual(["nachtrag", "ok"]);
    const t = projektLvStand(p(900, 700), { reg: r(900, 700), zuordnung: z }); // 40800 − 32000 = 8800 = 21,6 %
    expect(t.gesamtStufe).toBe("nachtrag");
  });
  // Los B : 700 / 1000 h → 30 % de reste, pas d'alarme ; le projet, lui, tombe à 21,6 %.
  it("cloches : une par Los en alarme et une pour la somme totale, aux Projektmanager et à la GF ; rien dans le cadre", () => {
    const { meldungen, soll } = lvAlarme([p(900, 700)], { reg: r(900, 700), zuordnung: z });
    expect(soll).toEqual(meldungen.map((m) => m.id));
    expect(meldungen.map((m) => m.id)).toEqual([
      "lv-alarm:pj:los_A:nachtrag:projektmanager", "lv-alarm:pj:los_A:nachtrag:chefin",
      "lv-alarm:pj:gesamt:nachtrag:projektmanager", "lv-alarm:pj:gesamt:nachtrag:chefin"]);
    const m = meldungen[0];
    expect(m).toMatchObject({ an: "dispo:projektmanager", typ: "lv_alarm", prioritaet: "wichtig", ziel: { view: "projekte" } });
    expect(m.titel).toBe("Muster · Los P-100: ≤ 25 % Rest — Nachtrag beantragen");
    expect(m.text).toContain("Gesamtsumme Los: Rest 2.400,00 € von 20.400,00 € (12 %)");
    expect(m.text).toContain("01.01.0010 [h] Einsatz Aufsicht: Rest 100 von 1000 h (10 %)");
    expect(lvAlarme([p(100, 100)], { reg: r(100, 100), zuordnung: z }).meldungen).toEqual([]);
    expect(lvAlarme([{ id: "x", titel: "ohne LV" }], {}).meldungen).toEqual([]);
  });
  it("l'étage entre dans l'identifiant : ausgeschöpft sonne une seconde fois, en kritisch", () => {
    const { meldungen } = lvAlarme([p(1000, 0)], { reg: r(1000, 0), zuordnung: z });
    expect(meldungen[0]).toMatchObject({ id: "lv-alarm:pj:los_A:erschoepft:projektmanager", prioritaet: "kritisch" });
  });
});

