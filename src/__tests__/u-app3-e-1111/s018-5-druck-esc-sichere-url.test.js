// Wagon e · point 5 — S018-5 (plan-anciens, CORRIGÉE-SANS-BANC) : XSS stocké à l'impression du plan.
// Garde : esc/sichereUrl (lib/bugs947/htmlText.js) neutralisent, et l'impression des Kästen passe par eux.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { esc, sichereUrl } from "../../lib/bugs947/htmlText.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const i = APP.indexOf('const title=(b.titles||[]).find(Boolean)||"—";');
const DRUCK = APP.slice(i, APP.indexOf('return "<div class=k><div class=kh><span class=kn>"', i) + 200);

describe("S018-5 · l'impression du plan échappe ce qu'elle reçoit", () => {
  it("esc neutralise les cinq caractères", () => {
    expect(esc(`<img src=x onerror="a('b')">&`)).toBe("&lt;img src=x onerror=&quot;a(&#39;b&#39;)&quot;&gt;&amp;");
    expect(esc(null)).toBe("");
  });
  it("sichereUrl n'accepte que http(s) et échappe", () => {
    expect(sichereUrl("javascript:alert(1)")).toBe("");
    expect(sichereUrl(" data:text/html,x")).toBe("");
    expect(sichereUrl('https://maps.example/?q="x"')).toBe("https://maps.example/?q=&quot;x&quot;");
  });
  it("le bloc d'impression passe titre, équipe, statut, contact et lien par esc/sichereUrl", () => {
    expect(i).toBeGreaterThan(0);
    for (const s of ["esc(pd.gemeldet||\"—\")", "sichereUrl(tpT.url)", "esc(tpT.text)", "esc(D.ap)",
      "[D.uhrzeit,D.kunde,D.anr].filter(Boolean).map(esc)", "esc(D.status)", "esc(title)"]) expect(DRUCK, s).toContain(s);
  });
});
