// C2-VITESSE · 23.12.2026 — hfTexte1214 : « zone interdite ? » (paie comprise) est jugé une fois par élément et repris par ses enfants.
// Preuve : même réponse que closest(NIE) || closest(PAIE_ZONE) sur des arbres tirés au sort, et « :has » évalué une fois par section.
// Vraies pages (Chromium, 14 écrans dont Lohn, Loehne, Lohn-Monat, ≈ 20 000 éléments) : 0 différence, voir docs du bus C2-VITESSE.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const q = readFileSync("src/modules/gemeinsam/hfTexte1214.js", "utf8");
const stueck = q.slice(q.indexOf("let ZONE = null;"), q.indexOf("function nieAnfassen"));
const bauen = () => new Function("NIE", "PAIE_ZONE", `${stueck}; return { gesperrt, einmalJeElement };`)("NIE", "PAIE");
let zahl = 11; const zufall = () => { zahl = (zahl * 16807) % 2147483647; return zahl / 2147483647; };
class El {
  constructor(p, wahl) { this.parentElement = p; this.wahl = wahl; this.gefragt = 0; }
  matches(s) { if (s === "PAIE") this.gefragt += 1; return this.wahl === s; }
  closest(s) { for (let x = this; x; x = x.parentElement) if (x.wahl === s) return x; return null; }
}
const baum = (n) => { const l = [new El(null, "")]; while (l.length < n) { const z = zufall(); l.push(new El(l[Math.floor(zufall() * l.length)], z < 0.04 ? "PAIE" : z < 0.08 ? "NIE" : "")); } return l; };

describe("hfTexte1214 · die Lohnzone, einmal je Element", () => {
  it("gleiche Antwort wie closest, in jeder Reihenfolge", () => {
    const { gesperrt, einmalJeElement } = bauen(); let ja = 0;
    for (let i = 0; i < 60; i++) { const l = baum(200).sort(() => zufall() - 0.5); einmalJeElement(() => { for (const e of l) { const soll = !!e.closest("NIE") || !!e.closest("PAIE"); expect(gesperrt(e)).toBe(soll); if (soll) ja += 1; } }); }
    expect(ja).toBeGreaterThan(500);
  });
  it("jedes Element wird höchstens einmal gefragt; nach dem Durchgang ist nichts gemerkt", () => {
    const { gesperrt, einmalJeElement } = bauen(), l = baum(500);
    einmalJeElement(() => { for (let k = 0; k < 5; k++) l.forEach((e) => gesperrt(e)); }); expect(Math.max(...l.map((e) => e.gefragt))).toBe(1);
    const e = l.at(-1); e.wahl = "PAIE"; expect(einmalJeElement(() => gesperrt(e))).toBe(true); e.wahl = ""; e.parentElement = null; expect(gesperrt(e)).toBe(false);
  });
});
