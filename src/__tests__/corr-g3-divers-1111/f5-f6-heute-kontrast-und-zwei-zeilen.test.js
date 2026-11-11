// CORR-G3 5 + 6 (ma-design H2, H3) · l'écran Heute du Mitarbeiter, la VRAIE feuille (`css` de src/styles.js) dans un vrai Chromium.
//  5 : « Im Profil ansehen » (lien dans « Josan denkt mit », 13,5 px) était en --mx-gold-tief sur --akzent-weich : 4,02:1 en clair.
//  6 : le sous-titre d'une ligne à faire (.mx-task small) tenait sur UNE ligne coupée : à 360 px, le motif du refus d'un
//      Leistungsnachweis disparaissait (« BS-014 · Fr., 06.11. abgel… »). Deux lignes ; au-delà, coupé proprement.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { css } from "../../styles.js";

let browser, page;
beforeAll(async () => { browser = await chromium.launch(); page = await (await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 1 })).newPage(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

// La phrase de référence de la ligne (heuteBasis.js, heute-*.png) ; la ligne LN ne porte pas de pastille d'échéance.
const SUB = "BS-014 · Fr., 06.11. abgelehnt: Unterschrift fehlt · +2 weitere";
const seite = (thema, sub = SUB) => page.setContent(`<!doctype html><html lang="de"${thema === "dark" ? ' data-theme="dark"' : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
<body><div class="maapp"><div class="mx-page" data-anker="ma-heute">
<section class="mx-card" data-anker="start.ma.heute"><div data-anker="heute.gruppe">
<button type="button" class="mx-task" data-anker="start.ma.tun" data-id="ln"><span class="mx-tic"></span>
<span class="mx-tx"><b>3 Leistungsnachweise offen</b><small id="sub">${sub}</small></span></button>
<button type="button" class="mx-task" data-anker="start.ma.tun" data-id="k"><span class="mx-tic"></span>
<span class="mx-tx"><b>Kurz</b><small id="kurz">BS-014</small></span></button></div></section>
<div class="mx-josan" data-anker="heute.josan-denkt-mit"><span><b>Josan denkt mit:</b> Dein Ausweis läuft bald ab. <button type="button" class="mx-lnk" id="lnk">Im Profil ansehen</button></span></div>
</div></div></body></html>`);

const kontrast = () => page.evaluate(() => {
  const rgb = (s) => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const lum = (v) => { const [r, g, b] = v.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const tx = rgb(getComputedStyle(document.getElementById("lnk")).color);
  const bg = rgb(getComputedStyle(document.querySelector(".mx-josan")).backgroundColor);
  const [x, y] = [lum(tx), lum(bg)].sort((p, q) => q - p);
  return { k: (x + 0.05) / (y + 0.05), px: parseFloat(getComputedStyle(document.getElementById("lnk")).fontSize) };
});
const mass = (id) => page.evaluate((i) => {
  const el = document.getElementById(i), cs = getComputedStyle(el);
  const r = document.createRange(); r.selectNodeContents(el);
  const zeilen = new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size;
  return { zeilen, hoehe: el.getBoundingClientRect().height, lh: parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2,
    abgeschnitten: el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
    seiteBreit: document.documentElement.scrollWidth > window.innerWidth };
}, id);

describe("Heute (Mitarbeiter) bei 360 px", () => {
  it("5 · « Im Profil ansehen » : kleiner Text, hell ≥ 4,5:1 auf dem Grund von « Josan denkt mit »", async () => {
    await seite("hell");
    const { k, px } = await kontrast();
    expect(px).toBeLessThan(18);
    expect(k).toBeGreaterThanOrEqual(4.5);
  });
  it("5 · dunkel bleibt lesbar (≥ 4,5:1) : die helle Regel färbt das dunkle Thema nicht um", async () => {
    await seite("dark");
    expect((await kontrast()).k).toBeGreaterThanOrEqual(4.5);
  });
  it("6 · der Grund der Ablehnung steht ganz da, auf zwei Zeilen, ohne die Seite zu verbreitern", async () => {
    await seite("hell");
    const m = await mass("sub");
    expect(m.abgeschnitten).toBe(false);
    expect(m.zeilen).toBe(2);
    expect(m.seiteBreit).toBe(false);
  });
  it("6 · ein kurzer Untertitel bleibt eine Zeile ; ein sehr langer hört nach zwei Zeilen auf", async () => {
    await seite("hell", "Unterschrift des Kunden fehlt auf Seite zwei, bitte den Nachweis neu unterschreiben lassen und danach noch einmal hochladen, sonst kann die Schicht nicht abgerechnet werden");
    const kurz = await mass("kurz"), lang = await mass("sub");
    expect(kurz.zeilen).toBe(1);
    expect(lang.hoehe).toBeLessThanOrEqual(2 * lang.lh + 2);
    expect(lang.hoehe).toBeGreaterThan(1.5 * lang.lh);
    expect(lang.seiteBreit).toBe(false);
  });
});
