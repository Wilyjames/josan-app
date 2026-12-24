// 24.12.2026 · S2 — fällt eine Lesung, sagt die Unterkunft « – » und « nicht gelesen », nie « 0 », nie « kündigen? », und der Wächter tut nichts.
import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { leseFehlerMelden, leseFehlerFrei, _leseFehlerVergessen } from "../../../lib/leseFehler.js";
import { ukFehltAus, useUkFehlt, useNurGelesen } from "../ungelesen.js";
import { UK_QUELLEN } from "../ungelesenQuellen.js";
import { UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY } from "../repository.js";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";
import UnterkunftZuordnungen from "../components/UnterkunftZuordnungen.jsx";
import UnterkunftBuchhaltung, { WochenBedarfTafel } from "../components/UnterkunftBuchhaltung.jsx";

const PANNE = Object.assign(new Error("503"), { status: 503 });
const text = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() }, el)).replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");
const HAUS = { id: "u1", name: "Haus Übungsblick", plaetze: 14, status: "Aktiv", adresse: "Übungsweg 1", kostenMonat: 900, von: "2026-01-01", belegungen: [] };
afterEach(() => { vi.restoreAllMocks(); _leseFehlerVergessen(); });

describe("Die Übersicht", () => {
  it("ohne Panne : eine echte 0 bleibt eine 0", () => {
    const t = text(h(UnterkunftUebersicht, {}));
    expect(t).toContain("0/0"); expect(t).not.toContain("icht gelesen");
  });
  it("Häuser nicht gelesen : kein Betrag, keine Zahl", () => {
    leseFehlerMelden(UNTERKUNFT_KEY, PANNE);
    const t = text(h(UnterkunftUebersicht, {}));
    expect(t).toContain("–/–"); expect(t).toContain("nicht gelesen"); expect(t).not.toMatch(/0,00|0\/0|\|0\||0 frei/);
  });
  it("Zuordnungen nicht gelesen : kein Haus gilt als leer oder kündbar", () => {
    const voll = text(h(UnterkunftUebersicht, { unterkuenfte: [HAUS] }));
    expect(voll).toMatch(/KOSTET FÜR NICHTS|OPTIMIERUNG/);
    leseFehlerMelden(UNTERKUNFT_ZUORDNUNG_KEY, PANNE);
    const t = text(h(UnterkunftUebersicht, { unterkuenfte: [HAUS] }));
    expect(t).not.toContain("OPTIMIERUNG"); expect(t).not.toContain("kündigen?"); expect(t).toContain("Zuordnungen");
  });
  it("mit Kopie auf dem Gerät bleibt der bekannte Stand stehen", () => {
    leseFehlerMelden(UNTERKUNFT_KEY, PANNE, true);
    expect(text(h(UnterkunftUebersicht, {}))).toContain("0/0");
  });
  it("kommt die Lesung zurück, kommt die Zahl zurück", () => {
    leseFehlerMelden(UNTERKUNFT_KEY, PANNE); leseFehlerFrei(UNTERKUNFT_KEY);
    expect(text(h(UnterkunftUebersicht, {}))).toContain("0/0");
  });
});

describe("Baustellen und Buchhaltung", () => {
  const plan = { baustellen: ["Musterstadt Gbf"], planEintraege: { "Musterstadt Gbf": [{ name: "Alba Testmann", start: "" }] } };
  it("Bedarf je Baustelle : gedeckt und frei sind « – »", () => {
    leseFehlerMelden(UNTERKUNFT_KEY, PANNE);
    const t = text(h(UnterkunftZuordnungen, plan));
    expect(t).toContain("|–|–|"); expect(t).toContain("nicht gelesen");
  });
  it("Bedarf je Baustelle ohne gelesenen Plan : « – », nicht « 0 » und nicht « keine Baustelle »", () => {
    const leer = () => text(h(UnterkunftZuordnungen, { weeks: [] }));
    expect(leer()).toContain("Keine aktive Baustelle"); leseFehlerMelden("plan:index", PANNE);
    expect(leer()).toMatch(/BEDARF JE BAUSTELLE \((\|)?–/); expect(leer()).not.toContain("Keine aktive Baustelle"); expect(leer()).toContain("Gerade ist nicht alles geladen");
  });
  it.each([UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY])("Buchhaltung ohne %s : keine 0,00 €, keine CSV", (k) => {
    expect(text(h(UnterkunftBuchhaltung, {}))).toContain("Keine Nächte in diesem Monat.");
    leseFehlerMelden(k, PANNE);
    const html = renderToStaticMarkup(h(UnterkunftBuchhaltung, {}));
    expect(html).not.toContain("0,00"); expect(html).not.toContain("Keine Nächte"); expect(html).toContain("Gerade nicht gelesen.");
    expect(html).toMatch(/unterkunft\.buchhaltung\.csv"[^>]*disabled/); expect(html).toMatch(/prognose-csv"[^>]*disabled/);
  });
  it("Wochenbedarf ohne Häuser rendert ohne « offen »", () => {
    leseFehlerMelden(UNTERKUNFT_KEY, PANNE);
    expect(text(h(WochenBedarfTafel, { kw: "2026-W46" }))).toContain("Unterkünfte nicht gelesen");
  });
});

describe("Der Wächter", () => {
  const Probe = ({ k }) => { const q = useNurGelesen({ isSuccess: true, data: [] }, k); return h("i", null, String(q.isSuccess)); };
  it("eine gefallene Abfrage gilt als nicht gelesen, auch mit Erfolg und leerer Liste", () => {
    expect(renderToStaticMarkup(h(Probe, { k: "haus" }))).toBe("<i>true</i>");
    leseFehlerMelden(UNTERKUNFT_KEY, PANNE);
    expect(renderToStaticMarkup(h(Probe, { k: "haus" }))).toBe("<i>false</i>");
    expect(renderToStaticMarkup(h(Probe, { k: "vertrag" }))).toBe("<i>true</i>");
  });
  it("jede Abfrage des Wächters nennt eine Quelle, die es gibt", () => {
    const t = fs.readFileSync("src/modules/unterkunft/components/UnterkunftWaechter.jsx", "utf8"), worte = [...t.matchAll(/\), "(\w+)"\);/g)].map((m) => m[1]);
    expect(worte.length).toBe(t.split("useNurGelesen(useQuery(").length - 1); expect(worte.length).toBeGreaterThan(8);
    for (const w of worte) expect([w, typeof UK_QUELLEN[w]]).toEqual([w, "string"]);
  });
});

it("ukFehltAus : ein Teil, mehrere, irgendeiner", () => {
  const f = ukFehltAus("vertrag"); expect(f()).toBe(true); expect(f("haus")).toBe(false); expect(f("haus", "vertrag")).toBe(true); expect(ukFehltAus("")()).toBe(false);
  expect(typeof useUkFehlt).toBe("function");
});
