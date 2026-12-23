// P7-LOHN (23.12.2026) — lohn:nachweis_buero_euro_1223 : le Nachweis Büro dit l'euro que la paie Büro verse ; et le VMA
// Außendienst versé se lit sur l'Excel et le PDF Büro. Monde inventé, 20 €/h.
import { appendFileSync, readFileSync } from "node:fs";
import { beforeEach, afterAll, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { normSd } from "../../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten } from "../nachweis.js";
import { bueroKategorienJeMa, bueroLohnMonat } from "../buero.js";
import { bueroNachweisEuro } from "../bueroNachweisEuro.js";
import { bueroNachweisModell } from "../bueroNachweisExcel.js";
import { bueroNachweisPdfZellen } from "../bueroNachweisPdf.js";

const maison = process.env.P7_CLES ? Object.fromEntries(readFileSync(process.env.P7_CLES, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).filter(([k]) => !/^kvs:|^lies_zeile|^schreib_zeile/.test(k))) : { "lohn:nachweis_eigene_zeilen_1114": "an", "lohn:urlaub_ohne_vertrag_unbezahlt": "an" };
const mesure = (was, x) => { if (process.env.P7_MESURE) appendFileSync(process.env.P7_MESURE, `${was} ${JSON.stringify(x)}\n`); };
const schalte = (an) => _readFromFuerBank({ ...maison, ...(an ? { "lohn:nachweis_buero_euro_1223": "an" } : {}) });
beforeEach(() => schalte(false));
afterAll(() => _readFromFuerBank({}));

const MONAT = "2026-11";
const eintraege = [{ id: "b", maId: "b1", datum: "2026-11-02", stunden: 8, geprueft: true, von: "08:00", bis: "16:30" }];
const urlaub = [{ id: "u", typ: "urlaub", status: "genehmigt", name: "Bea Probe", maId: "b1", von: "2026-11-09", bis: "2026-11-13" }];
const krank = [{ ...urlaub[0], typ: "krank" }];
const fall = ({ vertrag, antraege, bkonfig = {}, abschluesse = {} }) => {
  const ma = { id: "b1", name: "Bea Probe", einsatzbereich: "buero", eintritt: "2024-01-01", ...(vertrag ? { vertrag } : {}) };
  const sd = normSd({ mitarbeiter: [ma], loehne: { b1: { std: 20 } }, funktionsZusaetze: {} });
  const kategorien = kategorienAusDaten({ monat: MONAT, ma, antraege, buero: eintraege, sd });
  const roh = nachweisMonat({ monat: MONAT, name: ma.name, sd, einsaetze: [], kategorien, ohneEigenenSoll: true });
  const n = bueroNachweisEuro(roh, { ma, sd, monat: MONAT, eintraege, bkonfig, antraege, abschluesse });
  const lohn = bueroLohnMonat(eintraege, sd, MONAT, bkonfig, bueroKategorienJeMa({ sd, monat: MONAT, eintraege, antraege, konfig: bkonfig })).b1;
  const lk = n.lohnkosten;
  const linien = Math.round((lk.grundlohn.summe + (lk.eigeneZeilen ? Object.values(lk.kategorien).reduce((s, k) => s + (+k.summe || 0), 0) : 0)) * 100) / 100;
  return { lohn: lohn.betrag, dokument: lk.gesamt, linien, n, roh };
};

describe("le total du document", () => {
  it.each([
    ["ohne Vertrag, 5 Tage Urlaub", { antraege: urlaub }],
    ["Teilzeit, 5 Tage Krank", { vertrag: "teilzeit_80", antraege: krank }],
    ["Fixgehalt 3000", { vertrag: "vollzeit_168", antraege: urlaub, bkonfig: { b1: { modus: "fix", fixgehalt: 3000 } } }],
  ])("%s : AUS à côté, AN comme la paie, et les lignes font le total", (was, x) => {
    const aus = fall(x);
    schalte(true);
    const an = fall(x);
    mesure(was, { lohn: an.lohn, aus: aus.dokument, an: an.dokument });
    expect(aus.dokument).not.toBe(aus.lohn);
    expect(an.dokument).toBe(an.lohn);
    expect(an.linien).toBe(an.lohn);
    expect(an.lohn).toBe(aus.lohn);
  });
  it("Vollzeit, déjà juste : le même objet", () => {
    schalte(true);
    const x = fall({ vertrag: "vollzeit_168", antraege: urlaub });
    expect(x.n).toBe(x.roh);
  });
  it("AN : jamais de ligne négative, chaque ligne dit les heures et l'euro que le Büro paie (Soll 6 h, Minijob, Fixgehalt)", () => {
    _readFromFuerBank({ ...maison, "lohn:nachweis_eigene_zeilen_1114": "an", "lohn:nachweis_buero_euro_1223": "an" });
    const zeile = (x) => { const lk = fall(x).n.lohnkosten; return { eigen: !!lk.eigeneZeilen, g: lk.grundlohn.summe, u: lk.kategorien.urlaub && [lk.kategorien.urlaub.stunden, lk.kategorien.urlaub.summe], ges: lk.gesamt }; };
    expect(zeile({ vertrag: "vollzeit_168", antraege: urlaub, bkonfig: { b1: { modus: "stunden", stundenTag: 6 } } })).toEqual({ eigen: true, g: 0, u: [30, 600], ges: 760 });   // hier : -200 € en Grundlohn
    expect(fall({ vertrag: "vollzeit_168", antraege: urlaub, bkonfig: { b1: { modus: "fix", fixgehalt: 500 } } }).n.lohnkosten).toMatchObject({ eigeneZeilen: false, bueroFix: true, gesamt: 500, grundlohn: { summe: 500 } });
    expect(fall({ vertrag: "vollzeit_168", antraege: urlaub, abschluesse: { [MONAT]: { schnappschuss: { lohn: { jeMitarbeiter: [{ maId: "b1", stunden: 8, betrag: 700, abwesenheitStunden: 40 }] } } } } }).n.lohnkosten).toMatchObject({ eigeneZeilen: false, gesamt: 700, grundlohn: { summe: 700 } });
  });
  it("mois Büro clos : la photo fait foi", () => {
    schalte(true);
    const x = fall({ antraege: urlaub, abschluesse: { [MONAT]: { schnappschuss: { lohn: { jeMitarbeiter: [{ maId: "b1", stunden: 48, betrag: 900 }] } } } } });
    expect(x.dokument).toBe(900);
  });
});

describe("VMA Außendienst sur l'Excel et le PDF Büro", () => {
  const n = (vma) => ({ kopf: { monat: "2026-12", mitarbeiter: "Bea Probe" }, zeilen: [
    { art: "kategorie", kategorie: "buero", datum: "2026-12-02", std: 8, von: "08:00", bis: "16:30", vma }, { art: "kategorie", kategorie: "buero", datum: "2026-12-03", std: 8, von: "08:00", bis: "16:30", vma: 0 }] });
  it("la colonne et le total", () => {
    const z = bueroNachweisModell(n(8)).zellen;
    expect([z.O12, z.O13, z.O72]).toEqual([8, undefined, 8]);
    const p = bueroNachweisPdfZellen(n(8)).zellen;
    expect([p.O12, p.O72]).toEqual(["8,00 €", "8,00 €"]);
  });
  it("sans Außendienst : rien dans la colonne, comme avant", () => {
    expect(Object.keys(bueroNachweisModell(n(0)).zellen).filter((k) => /^O(1[1-9]|[2-7]\d)$/.test(k))).toEqual([]);
  });
});
