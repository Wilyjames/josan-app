// ============================================================
//  28.10.2026 · EXT-06b · DATEV-PERSONALNUMMER (Koordinator #10 03:22Z, #23 04:40Z).
//
//  Rot ohne Fix : les trois portes DATEV du Lohn écrivaient `ma.personalnr ||
//  ma.id || nom` ; aucune Prüfliste ; aucun champ `datevPersonalnr`.
//   (a) numéros valides → le fichier porte EXACTEMENT ces numéros, et rien
//       d'autre (pas de repli sur personalnr / id / nom) ;
//   (b) manquant / invalide / doublon → Prüfliste (nom, raison, lien), AUCUN fichier ;
//   (c) le champ n'accepte que 1–5 chiffres, unicité à l'enregistrement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { buildGeld, normFin } from "../../lib/geld.js";
import { demoData } from "../../lib/demoData.js";
import { monthKey } from "../../lib/dates.js";
import { berechneLohnMonat, csvDatev } from "../../modules/lohn/logic.js";
import { bueroCsvDatev } from "../../modules/lohn/buero.js";
import { mitarbeiterEntfernen } from "../../lib/stammdaten.js";
import {
  datevPnrEingabe, datevPnrGueltig, datevPnrSpeichern, datevPnrPruefliste, datevPnrPrueflisteBuero,
  datevPnrVerweigern, datevPnrVon,
} from "../../lib/datevPersonalnr.js";
import DatevPnrFeld from "../../modules/lohn/components/DatevPnrFeld.jsx";

const src = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const pnrSpalte = (csv) => csv.split(/\r?\n/).slice(1).filter(Boolean).map((z) => z.split(";")[0]);

let D, res, namen, sdMit;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  D = demoData();
  const G = buildGeld(D, normFin({}), {});
  const mois = [...new Set(G.all.filter((e) => e.date).map((e) => monthKey(e.date)))].sort();
  for (const m of mois) {
    const r = berechneLohnMonat({ einsaetze: G.all, sd: D.stammdaten, konfig: {}, ist: {}, monat: m });
    if (r.rows.length >= 2) { res = r; break; }
  }
  namen = res.rows.map((A) => A.name);
  // Chaque homme du mois reçoit un numéro DATEV distinct, et une `personalnr`
  // d'une AUTRE forme — le fichier doit lire le premier, jamais la seconde.
  sdMit = { ...D.stammdaten, mitarbeiter: D.stammdaten.mitarbeiter.map((m, i) => ({
    ...m, personalnr: "P-" + i, datevPersonalnr: String(101 + i) })) };
});
afterAll(() => vi.useRealTimers());

describe("(a) gültige Nummern → die Datei trägt genau diese", () => {
  it("Lohn-Monat (csvDatev) : la colonne Personalnummer = datevPersonalnr, ligne par ligne", () => {
    const erwartet = new Set(namen.map((n) => datevPnrVon(sdMit, n)));
    expect([...erwartet].every((x) => /^\d{1,5}$/.test(x))).toBe(true);
    expect(datevPnrPruefliste(namen, sdMit)).toEqual([]);
    const spalte = pnrSpalte(csvDatev(res, sdMit, null));
    expect(spalte.length).toBeGreaterThan(0);
    expect(new Set(spalte)).toEqual(erwartet);
  });
  it("kein Repli : sans datevPersonalnr, la colonne reste VIDE (ni personalnr, ni id, ni nom)", () => {
    const ohne = { ...sdMit, mitarbeiter: sdMit.mitarbeiter.map((m) => ({ ...m, datevPersonalnr: undefined })) };
    const spalte = pnrSpalte(csvDatev(res, ohne, null));
    expect(spalte.every((x) => x === "")).toBe(true);
  });
  it("Büro (bueroCsvDatev) : même autorité", () => {
    const m0 = sdMit.mitarbeiter[0]; const m1 = sdMit.mitarbeiter[1];
    const lohn = { [m0.id]: { betrag: 100, stunden: 4 }, [m1.id]: { betrag: 50, stunden: 2 } };
    expect(datevPnrPrueflisteBuero(lohn, sdMit)).toEqual([]);
    expect(pnrSpalte(bueroCsvDatev(lohn, sdMit, "2026-10")).sort()).toEqual([m0.datevPersonalnr, m1.datevPersonalnr].sort());
  });
  it("Grundlage (App.jsx) : la colonne lit le numéro DATEV, sans repli", () => {
    // 06.11.2026 · AUDIT L-B3 : la porte Grundlage n'écrit plus ses lignes — elle appelle `datevGrundlageCsv`, qui sort les
    // lignes de `datevZeilen` (personalnr = `datevPnr(ma)`, sans repli, même autorité que le module).
    const app = src("../../legacy/App.jsx");
    expect(app).toMatch(/const out=datevGrundlageCsv\(einheit\.res,sd,\{vermerk:vm\}\);/);
    expect(src("../../modules/lohn/datevGrundlage.js")).toMatch(/datevZeilen\(res, sd\)/);
    expect(src("../../modules/lohn/logic.js")).toMatch(/const pnr = datevPnr\(ma\);/);
    expect(app).not.toMatch(/ma\.personalnr\|\|ma\.id\)\)\|\|n/);
  });
  it("un homme parti garde son numéro DATEV (registre des départs)", () => {
    const i = sdMit.mitarbeiter.findIndex((m) => m.name === namen[0]);
    const nach = mitarbeiterEntfernen(sdMit, i, "2026-10-31");
    expect(datevPnrVon(nach, namen[0])).toBe(sdMit.mitarbeiter[i].datevPersonalnr);
  });
});

describe("(b) fehlend / ungültig / doppelt → Prüfliste, keine Datei", () => {
  const mit = (patch) => ({ ...sdMit, mitarbeiter: sdMit.mitarbeiter.map((m) => (patch[m.name] !== undefined ? { ...m, datevPersonalnr: patch[m.name] } : m)) });
  it("nennt Name, Grund und den Weg zur Akte", () => {
    const [a, b] = namen;
    const fehlt = datevPnrPruefliste(namen, mit({ [a]: "" }));
    expect(fehlt).toEqual([expect.objectContaining({ name: a, grund: "fehlt", ziel: { view: "loehne", name: a } })]);
    expect(fehlt[0].text).toContain(a);
    expect(datevPnrPruefliste(namen, mit({ [a]: "12a" }))[0]).toMatchObject({ name: a, grund: "ungueltig" });
    expect(datevPnrPruefliste(namen, mit({ [a]: "123456" }))[0]).toMatchObject({ grund: "ungueltig" });
    expect(datevPnrPruefliste(namen, mit({ [a]: "0" }))[0]).toMatchObject({ grund: "ungueltig" });
    const doppelt = datevPnrPruefliste(namen, mit({ [a]: "77", [b]: "077" }));
    expect(doppelt.map((x) => [x.name, x.grund]).sort()).toEqual([[a, "doppelt"], [b, "doppelt"]].sort());
  });
  it("le doublon compte aussi un collègue HORS du fichier", () => {
    const [a, b] = namen;   // seul `a` va dans le fichier ; `b` n'y est pas
    const l = datevPnrPruefliste([a], mit({ [a]: "500", [b]: "500" }));
    expect(l).toEqual([expect.objectContaining({ name: a, grund: "doppelt", mit: b })]);
  });
  it("le refus ne fabrique rien : la question, puis la ligne de la première personne", async () => {
    const liste = datevPnrPruefliste(namen, mit({ [namen[0]]: "" }));
    const gefragt = []; const geoeffnet = [];
    const r = await datevPnrVerweigern(liste, { frage: async (o) => { gefragt.push(o); return true; }, oeffne: (z) => geoeffnet.push(z) });
    expect(r).toBe(false);
    expect(gefragt[0].details).toContain(namen[0]);
    expect(geoeffnet).toEqual([{ view: "loehne", name: namen[0] }]);
  });
  it("les trois portes posent la Prüfliste AVANT d'écrire le fichier", () => {
    const lb = src("../../modules/lohn/components/LohnBereich.jsx");
    const d = lb.slice(lb.indexOf("const datev = async () => {"));
    expect(d.indexOf("datevPnrPruefliste(")).toBeGreaterThan(0);
    expect(d.indexOf("datevPnrPruefliste(")).toBeLessThan(d.indexOf("ladeCsv(datei, inhalt)"));
    expect(d).toMatch(/if \(pnrFehler\.length\) return datevPnrVerweigern/);
    const bt = src("../../modules/lohn/components/BueroTab.jsx");
    expect(bt.indexOf("datevPnrPrueflisteBuero(")).toBeLessThan(bt.indexOf("new Blob([csv]"));
    expect(bt).toMatch(/if \(pnrFehler\.length\) return datevPnrVerweigern/);
    const app = src("../../legacy/App.jsx");
    const g = app.slice(app.indexOf("const datev=async()=>{"));
    expect(g.indexOf("datevPnrPruefliste(")).toBeLessThan(g.indexOf("downloadText("));
    expect(g).toMatch(/if\(pnrFehler\.length\)return datevPnrVerweigern/);
  });
});

describe("(c) das Feld nimmt nur 1–5 Ziffern, Eindeutigkeit beim Speichern", () => {
  it("Eingabe : nur Ziffern, höchstens fünf", () => {
    expect(datevPnrEingabe("12a3-4567")).toBe("12345");
    expect(datevPnrEingabe(" 7 ")).toBe("7");
    expect(datevPnrGueltig("1")).toBe(true);
    expect(datevPnrGueltig("99999")).toBe(true);
    expect(datevPnrGueltig("100000")).toBe(false);
    expect(datevPnrGueltig("00000")).toBe(false);
    expect(datevPnrGueltig("1.5")).toBe(false);
  });
  it("Speichern : invalide ou déjà portée → Hinweis, rien n'est écrasé ; vide = effacer", () => {
    const [m0, m1] = sdMit.mitarbeiter;
    expect(datevPnrSpeichern(sdMit, m0.id, "4711")).toEqual({ ok: true, wert: "4711" });
    expect(datevPnrSpeichern(sdMit, m0.id, "")).toEqual({ ok: true, wert: "" });
    expect(datevPnrSpeichern(sdMit, m0.id, "12x")).toMatchObject({ ok: false, grund: "ungueltig" });
    const d = datevPnrSpeichern(sdMit, m0.id, m1.datevPersonalnr);
    expect(d).toMatchObject({ ok: false, grund: "doppelt", mit: m1.name });
    expect(d.hinweis).toContain(m1.name);
    expect(datevPnrSpeichern(sdMit, m0.id, m0.datevPersonalnr)).toMatchObject({ ok: true });
  });
  it("la colonne « DATEV-PNr. » existe aux Stundenlöhnes, sous le droit existant", () => {
    const app = src("../../legacy/App.jsx");
    expect(app).toMatch(/\{tt\("DATEV-PNr\."\)\}<\/th>/);
    expect(app).toMatch(/<DatevPnrFeld className="inp cell stkl" ma=\{m\} sd=\{sd\} disabled=\{!!lohnSperre\}/);
    const html = renderToStaticMarkup(<DatevPnrFeld ma={{ id: "x", datevPersonalnr: "42" }} sd={sdMit} />);
    expect(html).toContain('maxLength="5"');
    expect(html).toContain('inputMode="numeric"');
    expect(html).toContain('value="42"');
  });
});
