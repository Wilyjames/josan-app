// perf:app_tempo_1223 — le Lohn-Monat en étapes (components/MonatRuhig1223.jsx) : mêmes chiffres, et MonatTab les trouve faits.
import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { _merkVergessen } from "../../../lib/merkPlaetze1223.js";
import { durchziehen } from "../../../lib/inSchritten1223.js";
import { berechneLohnMonat } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { kategorienJeMaBauer, lohnAusgleichBauer, lohnMonatArgumente } from "../lohnMonatQuelle.js";
import { azkAuszahlungBauer, azkAuszahlungJeMa, azkEntscheidImLauf, azkEntscheidUebersicht } from "../azkAuszahlungMonat.js";
import { ersteMonate, monatAusgleich, monatSchritte, vormonatVon } from "../monatSchritte1223.js";
import { monatPlatz } from "../lohnGeteilt1223.js";

const MA = [["geringfuegig_36", 15], ["vollzeit", 17], ["geringfuegig_36", 16]].map(([vertrag], i) => ({ id: "t-" + i, name: ["Alma Probe", "Bodo Muster", "Cleo Beispiel"][i], vertrag }));
const sd = normSd({ mitarbeiter: MA, loehne: { "t-0": { std: 15 }, "t-1": { std: 17 }, "t-2": { std: 16 } } });
const einsaetze = [];
for (let w = 0; w < 14; w += 1) MA.forEach((ma, i) => { for (let tag = 0; tag < ((w + i) % 4) + 1; tag += 1) {
  const m = new Date(Date.UTC(2026, 8, 7 + w * 7)), d = new Date(m); d.setUTCDate(d.getUTCDate() + tag);
  einsaetze.push({ id: `${w}-${i}-${tag}`, name: ma.name, monday: m.toISOString(), tag, date: d, funktion: "100 SI", von: "08:00", bis: "16:30", net: 480, uhrzeit: "08:00-16:30", baustelle: "Musterhalle", anr: "A-1", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") });
} });
const konfig = { nurBestaetigt: false };
const q = () => {
  const kategorienJeMaFuer = kategorienJeMaBauer({ antraege: [], verwaltung: null, sd, einsaetze });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer });
  return { abschluesse: {}, antraege: [], verwaltung: null, einsaetze, sd, konfig, ist: {}, statusMap: null, kategorienJeMaFuer, befund: null, sonderfaelle: undefined, azkAuszahlungFuer };
};
const text = (x) => JSON.stringify(x, (_k, v) => (v instanceof Map ? ["Map", ...v] : typeof v === "function" ? undefined : v));
beforeEach(() => _merkVergessen());

describe("monat-ruhig", () => {
  it("chaque mois en étapes = le même mois d'un bloc, à l'octet", () => {
    const alt = q(), neu = q(), monate = ["2026-12", "2026-11", "2026-10"]; let schritte = 0;
    const gen = monatSchritte({ monate, ...neu }); while (!gen.next().done) schritte += 1;
    expect(schritte).toBeGreaterThan(15);
    const a = lohnAusgleichBauer({ ...alt, altQuellen: { antraege: [], verwaltung: null, ...alt.azkAuszahlungFuer.quellen } });
    let geld = 0;
    for (const monat of monate) {
      const vorher = berechneLohnMonat(lohnMonatArgumente({ ...alt, monat, ausgleichFuer: a }));
      const da = monatPlatz([monat, einsaetze, sd, neu.konfig, neu.ist, null, neu.kategorienJeMaFuer, null, undefined, neu.azkAuszahlungFuer, monatAusgleich(neu)], () => { throw new Error("pas préparé"); });
      expect(text(da)).toBe(text(vorher)); geld += vorher.summe.brutto;
      expect(text(neu.azkAuszahlungFuer(monat))).toBe(text(azkAuszahlungJeMa({ monat, sd, einsaetze, kategorienJeMaFuer: alt.kategorienJeMaFuer, azkEinstellungen: [], azkKorrekturen: [], personal: MA })));
    }
    expect(geld).toBeGreaterThan(0);
  });
  it("l'aperçu des Entscheide : en étapes = d'un bloc", () => {
    const { kategorienJeMaFuer } = q(); let lignes = 0;
    for (const monat of ["2026-10", "2026-11", "2026-12"]) { const f = { monat, sd, einsaetze, kategorienJeMaFuer }; const b = azkEntscheidUebersicht(f); expect(text(durchziehen(azkEntscheidImLauf(f)))).toBe(text(b)); lignes += b.length; }
    expect(lignes).toBeGreaterThan(0);
  });
  it("les mois préparés sont ceux que MonatTab ouvre", () => {
    expect(vormonatVon("2027-01")).toBe("2026-12");
    expect(ersteMonate(["2026-09", "2026-10", "2026-12"], null, "2026-12")).toEqual(["2026-12", "2026-11", "2026-10"]);
    expect(ersteMonate(["2026-09", "2026-10"], null, "2026-12")).toEqual(["2026-10", "2026-09"]);
    expect(ersteMonate(["2026-10"], "2026-10", "2026-12")).toEqual(["2026-10"]); expect(ersteMonate([], null, "2026-12")).toEqual(["2026-12", "2026-11", "2026-10"]);
  });
  it("aucun montant ne sort avant les sources : les barres d'attente, et l'écran ne se retire plus", () => {
    const s = readFileSync(new URL("../components/MonatRuhig1223.jsx", import.meta.url), "utf8");
    expect(s).toMatch(/\[vwQ, antraegeQ, abschluesseQ, einstQ, ketteQ\]\.some\(\(q\) => q\.isLoading\)/); expect(s).not.toMatch(/setAuf\(false\)/);
  });
});
