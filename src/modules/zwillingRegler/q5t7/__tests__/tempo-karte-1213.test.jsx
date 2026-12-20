// ============================================================
//  t7 · Q5 (13.12.2026) — la carte « Monat · Soll-Kaskade · Monatsschleife » (lignes 332/336/337). DONNÉES INVENTÉES.
//   ① AUS (absente / « aus » / « AN ») : rien n'est rendu — le Leitstand d'hier au caractère près
//   ② AN : les trois temps, la Bilanz dite non mesurée, la descente jusqu'aux Schichten, la proposition et son geste (Leitung)
//   ③ sans droit : pas de bouton ; pas de <select>, pas de date saisie, aucun texte technique
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q5 = "zwilling:q5_t7_1213";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../TempoKarte.jsx");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const woche = (montag, b, v) => [1, 2, 3, 4, 5, 6, 7].map((glied) => ({ montag, glied,
  stunden: glied <= 2 ? b : glied === 3 ? b * 0.98 : glied === 4 ? b * Math.max(v, 0.97) : glied === 5 ? Math.round(b * v * 10) / 10 : null }));
const ZEILEN = ["2026-09-28", "2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26", "2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30"]
  .flatMap((m, i) => woche(m, 100, [0.9, 0.92, 0.94, 0.93, 0.95, 0.96, 0.96, 0.95, 0.96, 0.97][i]));
const DATEN = { weeks: [], soll: { soll: [{ ziel: "gesamt", wert: 0.94, einheit: "anteil" }], darf_regeln: true }, historie: { zeilen: ZEILEN }, stand: "2026-12-13T08:00:00Z" };

describe("Q5 · carte Monat / Soll-Kaskade / Monatsschleife", () => {
  it("① AUS : rien", async () => {
    for (const karte of [{}, { [Q5]: "aus" }, { [Q5]: "AN" }]) {
      const M = await lade(karte);
      expect(M.q5t7An()).toBe(false);
      expect(r(h(M.default, { daten: DATEN, heute: "2026-12-13", darf: true }))).toBe("");
    }
  });
  it("② AN : les trois temps, honnêtes, et le geste de la Leitung", async () => {
    const M = await lade({ [Q5]: "an" });
    const html = r(h(M.default, { daten: DATEN, heute: "2026-12-13", darf: true, porten: { sollSetzen: async () => ({}) } }));
    expect(html).toContain('data-anker="zwilling.leitstand.monat"');
    expect(html).toContain("Oktober 2026"); expect(html).toContain("November 2026"); expect(html).toContain("Dezember 2026 · läuft");
    expect(html).toContain("95,8 %");                          // novembre : 383 h sur 400 h au maillon 5
    expect(html).toContain('data-ehrlich="bilanz"');           // la Bilanz n'est pas mesurée : dit, pas inventé
    expect(html).toContain("Gesamt-Soll"); expect(html).toContain("von der Leitung gesetzt");
    expect(html).toContain('data-stufe="monat"'); expect(html).toContain('data-stufe="schicht"');
    expect(html).toContain("Heute ist keine Schicht geplant."); expect(html).not.toContain("0 / 0");
    expect(html).toContain("Prognose 93,5 %"); expect(html).toContain("+2,3 Pkt.");   // 95,8 − 93,5 : l'écart des chiffres affichés
    expect(html).toContain('data-vorschlag="anziehen"'); expect(html).toContain("96 %");
    expect(html).toContain('data-geste="monat-soll-uebernehmen"');
  });
  it("③ sans droit : pas de geste ; aucun select, aucune date saisie, aucun texte technique", async () => {
    const M = await lade({ [Q5]: "an" });
    const html = r(h(M.default, { daten: DATEN, heute: "2026-12-13", darf: false }));
    expect(html).not.toContain("monat-soll-uebernehmen");
    expect(html).toContain("Nur die Leitung setzt das Gesamt-Soll.");
    expect(html).not.toMatch(/<select|type="date"|undefined|null|NaN|Error|zwilling_/);
    const leer = r(h(M.default, { daten: { historie: { zeilen: [] }, soll: { soll: [] } }, heute: "2026-12-13" }));
    expect(leer).toContain("Noch keine abgeschlossene Woche gespeichert");
    expect(leer).toContain("die Monatsschleife wartet");
    expect(leer).not.toMatch(/NaN|undefined/);
  });
});
