// ============================================================
//  PERF 05.11.2026 · DISPO — le GAIN chronométré de menueZentrale gemerkt.
//  Banc de temps (performance.now) : il vit dans le projet « zeitbaenke »
//  (vite.config.js, ZEITBAENKE), séquentiel, jamais dans « baenke ».
//  Le contrat sans chronomètre est dans dispo-menue-zentrale-gemerkt.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { ZENTRALEN, menueZentrale, menueWorte } from "../../modules/gemeinsam/zentralen.js";

// la règle d'avant, mot pour mot (zentralen.js avant le 05.11.2026)
function zentraleVonVorher(view, nav) {
  const kandidaten = ZENTRALEN.filter((z) => z.glieder.some((g) => g.view === view));
  if (kandidaten.length < 2 || !nav) return kandidaten.find((z) => !z.glieder.find((g) => g.view === view).ersatz) || kandidaten[0] || null;
  const worte = menueWorte(nav);
  const sichtbar = (z) => z.glieder.filter((g) => worte[g.view]).length >= (z.einzeln ? 1 : 2);
  const haupt = kandidaten.filter((z) => !z.glieder.find((g) => g.view === view).ersatz);
  const ersatz = kandidaten.filter((z) => z.glieder.find((g) => g.view === view).ersatz);
  return haupt.find(sichtbar) || ersatz.find(sichtbar) || haupt[0] || ersatz[0] || null;
}
function menueZentraleVorher(id, nav) {
  const z = zentraleVonVorher(id, nav);
  if (!z) return null;
  const worte = menueWorte(nav);
  const glieder = z.glieder.filter((g) => worte[g.view] && (g.view === id || (zentraleVonVorher(g.view, nav) || {}).id === z.id)).map((g) => g.view);
  if (!glieder.length) return null;
  return { id: z.id, titel: z.titel, ic: z.ic, linie: z.linie, glieder, kopf: glieder[0] === id };
}
const ALLE = [...new Set(ZENTRALEN.flatMap((z) => z.glieder.map((g) => g.view)))];
const navAus = (views) => [["Gruppe A", views.slice(0, Math.ceil(views.length / 2)).map((v) => [v, "L-" + v, "•"])],
  ["Gruppe B", views.slice(Math.ceil(views.length / 2)).map((v) => [v, "L-" + v, "•"])]];

describe("PERF 05.11 · Dispo : menueZentrale gemerkt — le gain (banc de temps)", () => {
  it("2 000 appels sur un NAV reconstruit à chaque fois, contre la règle d'avant", () => {
    const vorher = performance.now(); for (let i = 0; i < 2000; i++) menueZentraleVorher(ALLE[i % ALLE.length], navAus(ALLE)); const tVorher = performance.now() - vorher;
    const nachher = performance.now(); for (let i = 0; i < 2000; i++) menueZentrale(ALLE[i % ALLE.length], navAus(ALLE)); const tNachher = performance.now() - nachher;
    expect(tNachher).toBeLessThan(tVorher);
  });
});
