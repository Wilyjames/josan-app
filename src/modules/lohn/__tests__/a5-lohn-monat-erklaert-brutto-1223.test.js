// A5 (23.12.2026) · « Lohn-Monat » : la ligne, la Summe et le CSV « Grundlage » expliquent leur Brutto. Personnes et montants inventés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { berechneLohnMonat, csvMonat } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { lohnMonatKarte } from "../einheit.js";
import { versionAm, ersterOffenerMonat } from "../einstellungen/regel.js";
import { pruefPunkte, pruefGedaechtnis } from "../pruefassistent.js";
import { grundlageTeile, grundlageTeileSumme, grundlageCsvSpalten, grundlageTage } from "../grundlageTeile.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const NAME = "Mia Muster";
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 18 } }, zuschlaege: { regeln: [], feiertage: [] } });
const E = [{ id: "e1", name: NAME, monday: "2026-11-16T00:00:00.000Z", tag: 0, funktion: "100 SI", baustelle: "BS", von: "07:00", bis: "14:30", net: 420, wirk: statusWirkung(""), uhrzeit: "07:00-14:30", date: new Date(Date.UTC(2026, 10, 16)) }];
const monat = (plus = {}) => berechneLohnMonat({ einsaetze: E, sd: SD, konfig: { nurBestaetigt: false }, monat: "2026-11", sonderfaelle: null, ...plus });
const AZK = { azkAuszahlungJeMa: new Map([[NAME, { art: "folgemonat", abbauStunden: 4, abbauEuro: 72, aufbauStunden: 0, aufbauEuro: 0, vormonatStunden: 0, vormonatEuro: 0 }]]) };
const c2 = (x) => Math.round(x * 100) / 100;
const erklaert = (v) => c2(v.grund + v.zu + (v.katBetrag || 0) + grundlageTeile(v).reduce((s, t) => s + t.betrag, 0));

describe("Lohn-Monat : Grundlohn + Zuschläge + genannte Teile = Brutto", () => {
  it("① une journée de 7 h : la part du plancher de 8 h est nommée", () => {
    const [v] = Object.values(lohnMonatKarte(monat(), SD));
    expect(v.mindest).toBeGreaterThan(0);
    expect(c2(v.grund + v.zu)).not.toBe(v.brutto);
    expect(erklaert(v)).toBe(v.brutto);
  });
  it("② l'argent de l'AZK arrive dans la carte et s'y lit", () => {
    const [v] = Object.values(lohnMonatKarte(monat(AZK), SD));
    expect(v.azkAuszahlung).toBe(72);
    expect(erklaert(v)).toBe(v.brutto);
  });
  it("③ le CSV porte les colonnes du CSV du module, dans le même ordre", () => {
    const karte = lohnMonatKarte(monat(AZK), SD); const t = grundlageCsvSpalten(karte);
    expect(t.kopf).toBe("Aufstockung8h;AZK;");
    expect(csvMonat(monat(AZK), SD, null)).toContain(`AbwesenheitBezahlt;${t.kopf}Brutto`);
    expect(t.werte(Object.values(karte)[0])).toHaveLength(2);
  });
  it("④ rien à expliquer : ni puce ni colonne, le fichier d'hier", () => {
    const v = { grund: 100, zu: 0, brutto: 100 };
    expect(grundlageTeile(v)).toEqual([]); expect(grundlageTage(v)).toEqual([]);
    expect(grundlageCsvSpalten({ a: v })).toMatchObject({ kopf: "" }); expect(grundlageCsvSpalten({ a: v }).werte(v)).toEqual([]);
  });
  it("⑤ un Ausgleich négatif se nomme aussi, et la Summe additionne au centime", () => {
    expect(grundlageTeile({ ausgleich: -12.5 })).toEqual([{ feld: "ausgleich", text: "Ausgleich Vormonat", betrag: -12.5 }]);
    expect(grundlageTeileSumme({ a: { mindest: 0.1 }, b: { mindest: 0.2 } }).mindest).toBe(0.3);
  });
  it("⑥ les jours d'Urlaub, d'UP et de Feiertag se comptent comme à « Lohn (automatisch) »", () => {
    const v = { katTage: [{ kuerzel: "Urlaub" }, { kuerzel: "Urlaub" }, { kuerzel: "Feiertag" }, { kuerzel: "Krank" }] };
    expect(grundlageTage(v).map((t) => [t.art, t.n])).toEqual([["Urlaub", 2], ["Feiertag", 1]]);
  });
  it("⑦ l'écran et son CSV lisent ces fonctions ; aucun mot de chantier à l'écran", () => {
    for (const s of ["grundlageTeile(v).map", "grundlageTage(v).map", "grundlageTeileSumme(rows)", "...teile.werte(v),v.brutto"]) expect(APP).toContain(s);
    expect(APP).not.toContain('sub="Bloc 12'); expect(APP).not.toContain('sub="Inhaber 27.10.2026');
  });
  it("⑧ Lohn-Einstellungen : la valeur montrée est celle d'aujourd'hui, pas celle du premier mois ouvert", () => {
    const L = readFileSync(new URL("../einstellungen/LohnEinstellungen.jsx", import.meta.url), "utf8");
    expect(L).toMatch(/const monat = heuteIso\(\)\.slice\(0, 7\);/);
    expect(L).toContain("min={ersterOffen || undefined}");   // la borne du changement reste
    const alt = [{ id: "v1", schluessel: "k", wert: 5, gueltigAb: "2026-11", ts: "2026-11-01" }];
    expect(versionAm(alt, "k", ersterOffenerMonat({}, "2026-12"))).toBeFalsy();   // l'écran d'hier : « Standard »
    expect(versionAm(alt, "k", "2026-12").wert).toBe(5);
  });
  it("⑨ Klärung : les candidats au-delà de vingt s'ouvrent", () => {
    const K = readFileSync(new URL("../components/KlaerungTab.jsx", import.meta.url), "utf8");
    expect(K).toContain("(alleKandidaten ? kandidaten : kandidaten.slice(0, 20)).map"); expect(K).toContain("lohn-klaerung-alle");
  });
  it("⑩ Papier : seule la Lohn-Grundlage part, une ligne reste entière, A4 quer", () => {
    const C = readFileSync(new URL("../lohnAutoZiele.css", import.meta.url), "utf8");
    expect(C).toMatch(/@media print \{[^]*page: quer[^]*break-inside: avoid/);
    expect(APP).toContain('<Sec rf="no-print" n="LO"');
    expect(readFileSync(new URL("../../statistik/components/LohnkostenAblage.jsx", import.meta.url), "utf8")).toContain('className="lka no-print"');
  });
  it("⑪ Prüfassistent : un Stundensatz qui manque chaque mois « kommt wieder »", () => {
    const res = { rows: [{ name: NAME, maId: "m1", ohneSatz: 3 }] };
    const g = pruefGedaechtnis([{ monat: "2026-12", anomalien: pruefPunkte([], res) }, { monat: "2026-11", anomalien: pruefPunkte([], res) }]);
    expect(g.wiederholt.map((w) => [w.name, w.satz, w.monate.length])).toEqual([[NAME, "Kein Stundensatz hinterlegt", 2]]);
    const P = readFileSync(new URL("../components/PruefassistentPanel.jsx", import.meta.url), "utf8");
    expect(P).toContain("pruefGedaechtnis([{ monat, anomalien: punkte }, ...vergangen])");
  });
});
