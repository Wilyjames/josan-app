// MA-2 (24.12.2026) · DIE UNTERHALTUNG MIT JOSAN : vingt conversations de cinq phrases, dites dans l'écran monté (AssistentFrage), comme une personne : écrire, toucher « Fragen », lire.
// Rien ne part : aucune des vingt ne touche « Ja ». Aucun réseau, aucun vrai nom.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { szeneBauen, sagen } from "./_szene.js";
import { GESPRAECHE } from "./_gespraeche.js";

let B = null, page = null;
beforeAll(async () => { B = await chromiumOeffnen(); if (!B.browser) return; page = await B.seite(await szeneBauen()); await page.waitForFunction(() => window.__bereit === true); }, 120000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });

describe("Josan behält den Faden", () => {
  it("es sind zwanzig Gespräche mit je fünf Sätzen", () => { expect(GESPRAECHE.map((g) => g[2].filter(Array.isArray).length)).toEqual(Array(20).fill(5)); });
  for (const [name, wo, zuege] of GESPRAECHE) it(name, async ({ skip }) => {
    if (!page) return skip();
    const basis = { ...wo, konto: wo.konto || `k-${name}` }; await page.evaluate((x) => { window.__gesendet = []; window.__zeigen(x); }, basis);
    for (const z of zuege) {
      if (!Array.isArray(z)) { await page.evaluate((x) => window.__zeigen(x), { ...basis, ...z.zeigen }); continue; }
      const [satz, soll, nie] = z, x = await sagen(page, satz), t = x ? x.text.slice(x.frage.length) : "";
      expect(t, `${name} · ${satz}`).toMatch(soll); if (nie) expect(t, `${name} · ${satz}`).not.toMatch(nie);
      if (satz && x.frage) expect(x.frage).toBe(satz);   // la bulle garde les mots de la personne
    }
    expect(await page.evaluate(() => window.__gesendet)).toEqual([]); expect(page.fehler).toEqual([]);
  }, 60000);
});
