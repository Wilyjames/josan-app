// MA-TELEFON 23.12 — der Leistungsnachweis ohne Netz : Werkzeug im Vorrat, Anforderung schließt sich nach.
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { lnAnforderungSchliessen, lnAnforderungNachholen } from "../anforderungSchliessen.js";
import { MA_WERKZEUG, maVorratListe } from "../../../../scripts/lib/ma-vorrat.mjs";

const speicher = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; }, m }; };
const id = (ms) => "anf-" + ms.toString(36) + "-abc123";
const repoMit = (offen, antworten = []) => ({ antworten_: antworten, fuerDich: async () => ({ offen }), antworten: async (i, a) => { antworten.push([i, a]); } });
const weg = { fuerDich: async () => { throw new TypeError("Failed to fetch"); }, antworten: async () => {} };
const konto = async () => "k1";

describe("Anforderung « Leistungsnachweis senden » nach einem Upload ohne Netz", () => {
  it("wird gemerkt und schließt sich bei Rückkehr des Netzes — genau einmal", async () => {
    const s = speicher(); expect(await lnAnforderungSchliessen({ fileId: "f1", repo: weg, an: true, konto, speicher: s })).toBeNull();
    expect(Object.keys(s.m)).toHaveLength(1);
    const r = repoMit([{ id: id(Date.now() - 86400000), typ: "ln_anfordern", frist: "2026-12-24" }]);
    expect(await lnAnforderungNachholen({ repo: r, an: true, konto, speicher: s })).toBe(1);
    expect(r.antworten_[0][1]).toEqual({ beleg: "f1" }); expect(Object.keys(s.m)).toHaveLength(0);
    expect(await lnAnforderungNachholen({ repo: r, an: true, konto, speicher: s })).toBe(0); expect(r.antworten_).toHaveLength(1);
  });
  it("eine Anforderung, die erst NACH dem Upload kam, bleibt offen", async () => {
    const s = speicher(); await lnAnforderungSchliessen({ fileId: "f1", repo: weg, an: true, konto, speicher: s });
    const r = repoMit([{ id: id(Date.now() + 60000), typ: "ln_anfordern" }]);
    expect(await lnAnforderungNachholen({ repo: r, an: true, konto, speicher: s })).toBe(0); expect(r.antworten_).toEqual([]);
  });
  it("anderes Konto auf demselben Telefon : nichts wird geschlossen ; noch immer kein Netz : bleibt gemerkt", async () => {
    const s = speicher(); await lnAnforderungSchliessen({ fileId: "f1", repo: weg, an: true, konto, speicher: s });
    const r = repoMit([{ id: "alt", typ: "ln_anfordern" }]);
    expect(await lnAnforderungNachholen({ repo: r, an: true, konto: async () => "k2", speicher: s })).toBe(0);
    expect(await lnAnforderungNachholen({ repo: weg, an: true, konto, speicher: s })).toBe(0); expect(Object.keys(s.m)).toHaveLength(1);
  });
  it("eine Absage des Servers wird nicht gemerkt ; Schalter AUS : nichts", async () => {
    const s = speicher(); const nein = { fuerDich: async () => { throw Object.assign(new Error("permission denied"), { code: "42501" }); } };
    await lnAnforderungSchliessen({ fileId: "f1", repo: nein, an: true, konto, speicher: s });
    await lnAnforderungSchliessen({ fileId: "f1", repo: weg, an: false, konto, speicher: s }); expect(Object.keys(s.m)).toHaveLength(0);
  });
});
describe("das Werkzeug ist auf dem Telefon, bevor das Netz weg ist", () => {
  it("jspdf und die Datei-Warteschlange stehen im Vorrat", () => {
    const c = MA_WERKZEUG.map((q, i) => ({ fileName: `assets/w${i}.js`, moduleIds: ["/r/" + q] }));
    const r = maVorratListe(c); expect([...r.liste].sort()).toEqual(MA_WERKZEUG.map((_, i) => `/assets/w${i}.js`).sort());
    for (const q of MA_WERKZEUG) expect(r.ohne).not.toContain(q);
  });
  it("der Schirm dankt nicht für etwas, das noch auf dem Telefon liegt", () => {
    const q = readFileSync(new URL("../components/SakraLnBereich.jsx", import.meta.url), "utf8");
    expect(q).toContain('wortOderWartet("Leistungsnachweis hochgeladen — danke!", "state:ln", LN_WARTET)');
  });
});
