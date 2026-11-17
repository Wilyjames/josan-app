// ============================================================
//  T44 · clé `lohn_nachweis_festsatz_zeile` — LE PAPIER ET L'ÉCRAN du banc
//  festsatz-zwei-saetze-eine-funktion.test.js (même monde : Mitarbeiter 1,
//  Grundlohn 17,00 €, « 325 BÜP » 2 × 8 h au taux implicite puis 2 × 8 h au
//  taux explicite 20,00 € à partir du 16.11, 1 × 8 h « 100 SI » ; Zusatz du
//  code 0 € et 1 €).
//  Ce que le Mitarbeiter LIT, sous la clé AN :
//   · le gabarit PDF (nachweisVorlage → nachweisPdf) et l'écran (NachweisTab)
//     impriment une ligne « 325 … (implizit) » ;
//   · la somme des montants imprimés = « Lohnkosten-Std. + Zulagen » ;
//   · la ligne 325 : heures × taux imprimé = somme imprimée.
//  Sous AUS : aucune ligne « (implizit) ». Personne et taux inventés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// L'écran se rend sans DOM (renderToStaticMarkup) : le Mitarbeiter et le mois
// choisis sont posés par le premier `useState("")` (le choix du Mitarbeiter)
// et par l'état du mois — rien d'autre ne change.
const wahl = vi.hoisted(() => ({ name: null, monat: null }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (i) => {
    let v = typeof i === "function" ? i() : i;
    if (v === "" && wahl.name) { v = wahl.name; wahl.name = null; }
    else if (wahl.monat && typeof v === "string" && /^\d{4}-\d{2}$/.test(v)) v = wahl.monat;
    return [v, () => {}];
  } };
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { normSd, statusWirkung, geldLinie } from "../../../lib/lohn.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { konditionenAnwenden } from "../konditionen.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { nachweisVerlaufPdfErzeugen } from "../nachweisPdf.js";
import NachweisTab from "../components/NachweisTab.jsx";

const MONAT = "2026-11";
const MA = { id: "m1", name: "Mitarbeiter 1", vertrag: "vollzeit_168" };
const lundi = (iso) => { const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd);
  const p = (n) => String(n).padStart(2, "0"); return { monday: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, tag: wd }; };
let lauf = 0;
const schicht = (iso, funktion) => ({ id: "fs2p-" + (++lauf), name: MA.name, funktion, ...lundi(iso), date: iso,
  von: "07:00", bis: "15:30", uhrzeit: "07:00-15:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich"), baustelle: "BV-FIKTIV" });
const EINSAETZE = [
  schicht("2026-11-09", "325 BÜP"), schicht("2026-11-10", "325 BÜP"),
  schicht("2026-11-12", "100 SI"),
  schicht("2026-11-16", "325 BÜP"), schicht("2026-11-17", "325 BÜP"),
];
const FEST = [{ id: "fs2p-k", mitarbeiterId: MA.id, art: "fest", schluessel: "325 BÜP", wert: 20, gueltigAb: "2026-11-16" }];
const sdMit = (zusatz325) => normSd({ mitarbeiter: [{ ...MA, aktiv: true }],
  loehne: { m1: { std: 17, zusaetze: { 325: zusatz325, 100: 0 } } }, funktionsZusaetze: {}, vertragStunden: {} });
const LEER = { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {}, azkKorrekturen: [], azkEinstellungen: [] };

const schalter = (an) => schalterLeserSetzen(() => (an ? { lohn_nachweis_festsatz_zeile: "an" } : {}));
const rechne = (sd) => nachweisMonat({ monat: MONAT, name: MA.name, sd, einsaetze: EINSAETZE, kategorien: [], ist: {} });

// ---------- Le PDF : les lignes que zeichneSeite dessine (panneau avant AZK Auf) ----------
const pdfZeilen = (n) => {
  const lz = nachweisVorlageDaten(n).lohnkosten.zeilen;
  return lz.slice(0, lz.findIndex((z) => z.label === "AZK Auf"));
};
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const pdfText = async (n) => {
  const bytes = await nachweisVerlaufPdfErzeugen([n], { bytes: true });
  const dok = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  let t = ""; for (let i = 1; i <= dok.numPages; i++) t += " " + (await (await dok.getPage(i)).getTextContent()).items.map((x) => String(x.str || "")).join(" ");
  return t.replace(/\s+/g, " ");
};

// ---------- L'écran : les lignes du panneau Lohnkosten ----------
const zahl = (s) => { const t = String(s || "").replace(/<[^>]*>/g, "").replace(/[€\s\u00a0−-]/g, "").replace(/\./g, "").replace(",", ".");
  return t === "" || t === "—" || isNaN(+t) ? null : +t; };
const schirm = () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, retryOnMount: false } } });
  qc.setQueryData(["nachweis", "quellen"], LEER);
  wahl.name = MA.name; wahl.monat = MONAT;
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
    createElement(NachweisTab, { einsaetze: EINSAETZE, sd: SD, ist: {}, toast: null, suche: "" })));
  const i = html.indexOf('<div class="ln-panel-t">Lohnkosten</div>');
  expect(i, "le panneau Lohnkosten est rendu").toBeGreaterThan(0);
  const tbody = html.slice(html.indexOf("<tbody>", i), html.indexOf("</tbody>", i));
  return [...tbody.matchAll(/<tr[^>]*>(.*?)<\/tr>/g)].map((m) => {
    const zellen = [...m[1].matchAll(/<td([^>]*)>(.*?)<\/td>/g)].map((c) => ({ lbl: (/data-lbl="([^"]*)"/.exec(c[1]) || [])[1], inhalt: c[2] }));
    const nach = (lbl) => { const z = zellen.find((c) => c.lbl === lbl); return z ? z.inhalt : ""; };
    return { label: nach("Funktion").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&"), total: zahl(nach("Total (h)")), menge: zahl(nach("Menge (€)")), summe: zahl(nach("Summe")) };
  });
};
let SD = null;

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); konditionenAnwenden(FEST); });
afterEach(() => { setDemo(false); konditionenAnwenden(null); schalterLeserSetzen(null); wahl.name = null; wahl.monat = null; });

for (const zusatz of [0, 1]) {
  describe(`festsatz · papier et écran · 325 implicite (17,00 + ${zusatz},00) puis explicite 20,00 €`, () => {
    beforeEach(() => { SD = sdMit(zusatz); });

    it("PDF, AN : une ligne « 325 - BÜP (implizit) » ; somme des montants imprimés = total ; ligne 325 : heures × taux = somme", async () => {
      schalter(true);
      const n = rechne(SD);
      const z = pdfZeilen(n);
      const imp = z.find((x) => /^325 - .* \(implizit\)$/.test(x.label));
      expect(imp, "ligne (implizit) au PDF").toBeTruthy();
      expect(imp).toMatchObject({ total: 16, menge: zusatz, summe: geldLinie(16 * zusatz) });
      const f = z.find((x) => /^325 - [^(]*$/.test(x.label));
      expect(f).toMatchObject({ total: 16, menge: 20, summe: 320 });
      expect(geldLinie(f.total * f.menge), "ligne 325 : heures × taux = somme").toBe(f.summe);
      const gedruckt = geldLinie(z.reduce((s, x) => s + (x.imGrundlohn || x.summe == null ? 0 : x.summe), 0));
      expect(gedruckt, "somme des montants imprimés = Lohnkosten-Std. + Zulagen").toBe(n.lohnkosten.stdUndZulagen);
      expect(n.lohnkosten.stdUndZulagen).toBe(geldLinie(16 * 20 + 16 * (17 + zusatz) + 8 * 17));
      const text = await pdfText(n);
      expect(text, "le PDF imprime la ligne (implizit)").toMatch(/325 - BÜP \(implizit\)/);
    });

    it("écran, AN : une ligne « 325 – BÜP (implizit) » ; somme des montants affichés = total ; ligne 325 : heures × taux = somme", () => {
      schalter(true);
      const z = schirm();
      const imp = z.find((x) => /^325 – .* \(implizit\)$/.test(x.label));
      expect(imp, "ligne (implizit) à l'écran").toBeTruthy();
      expect(imp.total).toBe(16);
      expect(imp.summe ?? 0).toBe(geldLinie(16 * zusatz));
      const f = z.find((x) => /^325 – [^(]*$/.test(x.label));
      expect(f).toMatchObject({ total: 16, menge: 20, summe: 320 });
      expect(geldLinie(f.total * f.menge), "ligne 325 : heures × taux = somme").toBe(f.summe);
      const ende = z.findIndex((x) => x.label === "Lohnkosten-Std. + Zulagen");
      expect(ende).toBeGreaterThan(0);
      const gezeigt = geldLinie(z.slice(0, ende).reduce((s, x) => s + (x.summe || 0), 0));
      expect(gezeigt, "somme des montants affichés = Lohnkosten-Std. + Zulagen").toBe(z[ende].summe);
      expect(z[ende].summe).toBe(geldLinie(16 * 20 + 16 * (17 + zusatz) + 8 * 17));
    });

    it("AUS : aucune ligne « (implizit) », ni au PDF ni à l'écran", async () => {
      schalter(false);
      const n = rechne(SD);
      expect(pdfZeilen(n).filter((x) => /implizit/.test(x.label))).toEqual([]);
      expect(await pdfText(n)).not.toMatch(/implizit/);
      expect(schirm().filter((x) => /implizit/.test(x.label))).toEqual([]);
    });
  });
}
