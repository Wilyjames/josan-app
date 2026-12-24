// JUMEAU-3 (24.12.2026) — « warten auf dein Ja · Öffnen » ouvre la ligne « Vorschläge des Zwillings » de Mein Überblick, et lâche dès qu'on touche l'écran.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zuDenVorschlaegen, zeigen, ZIEL, WARTEN_MS, NACH_MS } from "../zuDenVorschlaegen.js";

const uhrBauen = () => { let t = 0, n = 0; const l = new Map(); return { jetzt: () => t, uhr: { set: (f, ms) => { n += 1; l.set(n, { f, um: t + ms }); return n; }, clear: (id) => l.delete(id) },
  vor: (ms) => { const bis = t + ms; for (;;) { const e = [...l.entries()].filter(([, x]) => x.um <= bis).sort((a, b) => a[1].um - b[1].um)[0]; if (!e) break; t = e[1].um; l.delete(e[0]); e[1].f(); } t = bis; }, offen: () => l.size }; };
const docBauen = () => { const h = new Map(); let zeile = null; return { h, setze: (z) => { zeile = z; }, querySelector: (s) => (s === ZIEL ? zeile : null),
  addEventListener: (n, f) => h.set(n, f), removeEventListener: (n) => h.delete(n) }; };
const zeileBauen = () => ({ open: false, n: 0, scrollIntoView() { this.n += 1; } });

describe("Zwilling-Steuerung : « warten auf dein Ja · Öffnen »", () => {
  it("la ligne visée est celle de Mein Überblick, et Eingang.jsx passe par ici", () => {
    expect(readFileSync("src/modules/zwillingNeu/mein/MeinZwillingNeu.jsx", "utf8")).toContain('data-anker="zn.vorschlaege"');
    expect(readFileSync("src/modules/zwillingNeu/steuerung/Eingang.jsx", "utf8")).toContain("zuDenVorschlaegen(meinsAuf)");
  });
  it("ouvre la page, attend la ligne, l'ouvre et la montre ; puis s'arrête", () => {
    const c = uhrBauen(), doc = docBauen(), z = zeileBauen(); let auf = 0;
    zuDenVorschlaegen(() => { auf += 1; }, { doc, ...c });
    expect(auf).toBe(1); c.vor(600); expect(z.open).toBe(false);          // la page se monte encore
    doc.setze(z); c.vor(200); expect(z.open).toBe(true); expect(z.n).toBe(1);
    c.vor(NACH_MS[NACH_MS.length - 1] + 10); expect(z.n).toBe(1 + NACH_MS.length); expect(c.offen()).toBe(0); expect(doc.h.size).toBe(0);
  });
  it("la personne touche l'écran : plus rien ne bouge", () => {
    const c = uhrBauen(), doc = docBauen(), z = zeileBauen(); doc.setze(z);
    zuDenVorschlaegen(() => {}, { doc, ...c }); c.vor(10); expect(z.n).toBe(1);
    doc.h.get("wheel")(); c.vor(5000); expect(z.n).toBe(1); expect(c.offen()).toBe(0);
  });
  it("la porte refuse (false), ou la ligne ne vient jamais : rien, et l'attente finit", () => {
    const c = uhrBauen(), doc = docBauen();
    zuDenVorschlaegen(() => false, { doc, ...c }); expect(c.offen()).toBe(0); expect(doc.h.size).toBe(0);
    zuDenVorschlaegen(() => {}, { doc, ...c }); c.vor(WARTEN_MS + 500); expect(c.offen()).toBe(0); expect(doc.h.size).toBe(0);
    expect(zeigen(doc)).toBe(false); expect(zeigen(null)).toBe(false);
  });
});
