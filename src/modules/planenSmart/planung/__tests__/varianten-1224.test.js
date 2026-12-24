// A1 SMART (24.12.2026) — comparer sur ordre, garder une variante, son Lohn estimé. Personnes, adresses et taux inventés.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { planWelt } from "./_welt.js";
import { satzLesen, ART, BEISPIELE } from "../saetze.js";
import { STRATEGIE } from "../../../einsatzsteuerung/logic.js";
import { variantenKosten, wocheMit, siehtVariantenKosten } from "../variantenKosten.js";
import { varianteMerken, gemerkteVarianten, varianteVergessen, variantenBleiben, planAbdruck } from "../vergleich.js";
const W = planWelt(), lies = (t) => satzLesen(t, { week: W.week, stammdaten: W.sd });

describe("les phrases", () => {
  it("comparer : les deux ordres nommés, complétés par la paire du concept", () => {
    expect(lies("Vergleiche günstigste mit wenigste Änderungen")).toEqual({ art: ART.VERGLEICH, strategien: [STRATEGIE.GUENSTIG, STRATEGIE.WENIGSTE_AENDERUNGEN] });
    expect(lies("Vergleiche die erfahrensten mit ausgewogen").strategien).toEqual([STRATEGIE.ERFAHRUNG, STRATEGIE.AUSGEWOGEN]);
    expect(lies("Bitte Varianten vergleichen").strategien).toEqual([STRATEGIE.GUENSTIG, STRATEGIE.WENIGSTE_AENDERUNGEN]);
    expect(lies("Vergleiche die Varianten für KW 3").art).toBe(ART.RUECKFRAGE);
  });
  it("garder, montrer, demander les Ist, ce qui manque", () => {
    expect(lies("Speichere die Variante").art).toBe(ART.MERKEN); expect(lies("Zeig die gemerkten Varianten").art).toBe(ART.GEMERKT);
    expect(lies("Fordere die Ist-Zeiten an").art).toBe(ART.IST); expect(lies("Fordere die Ist-Zeiten der KW 40 an").art).toBe(ART.RUECKFRAGE); expect(lies("Fordere die Ist-Zeiten der KW 52 an").art).toBe(ART.IST);
    expect(lies("Was fehlt, damit die Woche optimierbar ist?").art).toBe(ART.BEWERTBAR);
  });
  it("chaque exemple montré est compris, et les anciennes phrases restent", () => {
    for (const b of BEISPIELE.slice(BEISPIELE.indexOf("Vergleiche günstigste mit wenigste Änderungen")).filter((x) => !/Hanau/.test(x))) expect(lies(b).art, b).not.toBe(ART.RUECKFRAGE);
    expect(lies("Zurück auf Ausgewogen").art).toBe(ART.STRATEGIE); expect(lies("Kopiere die Woche auf die nächste").art).toBe(ART.WOCHE_KOPIEREN);
  });
});

const sd = { ...W.sd, loehne: { ma1: { std: 20 }, ma2: { std: 30 }, ma5: {} } };
const zeile = (vorschlag, funktion = "100 SI") => ({ bi: 0, pi: 0, d: 1, funktion, uhrzeit: "08:00-16:00", vorschlag });
describe("le Lohn estimé d'une variante", () => {
  it("le plan n'est pas touché, la place prend la personne proposée", () => {
    const vor = JSON.stringify(W.week), w = wocheMit(W.week, { zeilen: [zeile("Adel Muster")] });
    expect(w.blocks[0].pers[0].perDay[1]).toMatchObject({ gemeldet: "Adel Muster", funktion: "100 SI" }); expect(JSON.stringify(W.week)).toBe(vor);
    expect(wocheMit(W.week, { zeilen: [{ ...zeile("Adel Muster"), pi: 9 }] }).blocks[0].pers).toHaveLength(3);   // poste du Soll sans ligne
  });
  it("sans Löhne : null ; personne de lisible : pas de montant, et le nom ; jamais 0", () => {
    expect(variantenKosten({ week: W.week, vorschlag: { zeilen: [zeile("Adel Muster")] }, stammdaten: W.sd })).toBeNull();
    expect(variantenKosten({ week: W.week, vorschlag: { zeilen: [zeile("Gerda Beispiel")] }, stammdaten: { ...W.sd, loehne: {} } })).toEqual({ euro: null, ohneSatz: ["Gerda Beispiel"] });
  });
  it("le montant : la seule Schicht proposée, le Satz plus haut coûte plus, et qui n'a pas de Satz est nommé à côté", () => {
    const k = (...z) => variantenKosten({ week: W.week, vorschlag: { zeilen: z }, stammdaten: sd }), a = k(zeile("Adel Muster")), b = k(zeile("Stefan Beispiel"));
    expect(a.ohneSatz).toEqual([]); expect(a.euro).toBeGreaterThan(140); expect(a.euro).toBeLessThan(200); expect(b.euro).toBeGreaterThan(a.euro);
    expect(k(zeile("Adel Muster"), { ...zeile("Gerda Beispiel", "150 SA"), pi: 1 })).toEqual({ euro: a.euro, ohneSatz: ["Gerda Beispiel"] });
    expect(k({ ...zeile("Adel Muster"), vorschlag: null })).toEqual({ euro: 0, ohneSatz: [] });
  });
  it("qui voit : le droit du bandeau « Lohn ≈ », pas un droit de plus", () => {
    expect(["master", "chefin"].every((r) => siehtVariantenKosten(r))).toBe(true); expect(["einsatzleiter", "teamleiter", "mitarbeiter", ""].some((r) => siehtVariantenKosten(r))).toBe(false);
  });
});

describe("garder une variante", () => {
  const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, roh: () => [...m.values()].join("") }; };
  let alt; beforeEach(() => { alt = Object.getOwnPropertyDescriptor(globalThis, "localStorage"); }); afterEach(() => { if (alt) Object.defineProperty(globalThis, "localStorage", alt); else delete globalThis.localStorage; });
  const x = { strategie: "guenstig", zahlen: { besetzt: 2, leer: 1, minuten: 900, km: 40, naechte: 0 }, vorschlag: { machbarGelesen: true, zeilen: [zeile("Adel Muster")] } };
  it("reste sur l'appareil, sans nom ni montant", () => {
    const sp = speicher(); Object.defineProperty(globalThis, "localStorage", { value: sp, configurable: true });
    varianteMerken({ ...W.week, tag: "KW1" }, x, 5); expect(variantenBleiben("KW1")).toBe(true); expect(gemerkteVarianten("KW1")).toHaveLength(1);
    expect(sp.roh()).not.toMatch(/Adel|Muster|euro/); expect(varianteVergessen("KW1", "guenstig|5")).toEqual([]); expect(variantenBleiben("KW1")).toBe(false);
  });
  it("magasin plein : gardée jusqu'à la fermeture, et c'est dit", () => {
    const sp = speicher(); sp.setItem = () => { throw new Error("voll"); }; Object.defineProperty(globalThis, "localStorage", { value: sp, configurable: true });
    varianteMerken({ ...W.week, tag: "KW2" }, x, 6); expect(gemerkteVarianten("KW2")).toHaveLength(1); expect(variantenBleiben("KW2")).toBe(false);
  });
  it("huit semaines au plus ; une donnée abîmée ne casse rien", () => {
    const sp = speicher(); Object.defineProperty(globalThis, "localStorage", { value: sp, configurable: true });
    for (let i = 10; i < 20; i += 1) varianteMerken({ ...W.week, tag: `W${i}` }, x, i);
    expect(gemerkteVarianten("W10")).toEqual([]); expect(gemerkteVarianten("W19")).toHaveLength(1);
    const k = [...Array(sp.length)].map((_, i) => sp.key(i)).find((y) => sp.getItem(y).includes("planVarianten")); const o = JSON.parse(sp.getItem(k)); o.planVarianten.W19 = [null, 3, {}]; sp.setItem(k, JSON.stringify(o));
    expect(gemerkteVarianten("W19")).toEqual([]);
  });
  it("l'empreinte ne porte aucun nom", () => expect(planAbdruck(W.week)).toMatch(/^[0-9a-z]{1,8}$/));
});
