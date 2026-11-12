// BANC (vert sur la prod 145305cc56, la faute est corrigée) : au téléphone (390×844), la boîte « KRAFTSTOFF & TANKBELEGE » du Baustellen-Postfach s'ouvre
// déjà défilée de 36 px : le haut de la première carte (« STRECKE ») est caché sous le sous-titre — à verdir par
// la correction dans src/styles/scrollFein.js:86.
//
// PARCOURS 023 (Einsatzleiter · Kraftstoff), vu au build local, compte p-rolle-einsatzleiter : Disposition ›
// Baustellen-Postfach › Karlsruhe Gbf › « Diese KW ». La lucarne `.sec-b:has(>.drow)` (styles.js:21199, hauteur
// bornée) reçoit `scroll-snap-type:y proximity` (scrollFein.js:85) et seules ses lignes `.drow` sont des points
// d'arrêt (scrollFein.js:86). Dans la boîte Kraftstoff, la première ligne `.drow` (le Tankbeleg) vient APRÈS les
// cartes KPI : le navigateur « s'accroche » au point le plus proche et la boîte ne montre plus son haut. Mesuré :
// scrollTop 36 sans aucun geste ; 0 avec la correction proposée (le premier enfant devient aussi un point d'arrêt).
// Ce banc monte la même structure dans Chromium avec la vraie règle exportée, sans réseau.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { SCROLL_FEIN_VOILE_CSS } from "../../styles/scrollFein.js";

// la lucarne, telle que styles.js:21199-21202 la pose (--h-lange-liste au téléphone : 60 % de 844 px)
const LUCARNE = ".sec-b:has(>.drow){max-height:506px;overflow-y:auto} body{margin:0;font:16px sans-serif}";
const KARTE = (t) => `<div style="height:78px;margin:0 0 12px;border:1px solid #ccc">${t}</div>`;
const SEITE = `<!doctype html><html><head><style>${LUCARNE}${SCROLL_FEIN_VOILE_CSS}</style></head><body>
<div class="content"><section class="sec"><div class="sec-h">KRAFTSTOFF &amp; TANKBELEGE</div>
<div class="sec-sub">Genehmigte Kraftstoff-Anfragen dieser Baustelle …</div>
<div class="sec-b" id="box"><div class="kpis">${KARTE("STRECKE 62 km")}${KARTE("VERBRAUCH 5 L")}${KARTE("KOSTEN •••")}${KARTE("TANKBELEGE 1")}</div>
<div style="height:96px">Ausgabe (1) · Rückgabe (1)</div>
<div class="drow" style="height:44px">⛽ P023 Fahrer · 📎 öffnen</div></div></section></div></body></html>`;

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function scrollTopNachOeffnen(css = "") {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route("**/*", (r) => (r.request().url().startsWith("data:") || r.request().url() === "about:blank" ? r.continue() : r.abort()));
  await page.setContent(SEITE.replace("</style>", css + "</style>"));
  await page.waitForTimeout(300);
  const st = await page.$eval("#box", (b) => ({ top: b.scrollTop, ueberlauf: b.scrollHeight > b.clientHeight }));
  await page.close();
  return st;
}

describe("PARCOURS 023 · Baustellen-Postfach, boîte Kraftstoff au téléphone", () => {
  it("témoin : la boîte est bien une lucarne qui déborde (sinon le banc ne prouve rien)", async () => {
    expect((await scrollTopNachOeffnen()).ueberlauf).toBe(true);
  });
  it("témoin : avec le premier enfant comme point d'arrêt (correction proposée), la boîte s'ouvre en haut", async () => {
    expect((await scrollTopNachOeffnen(".content .sec-b:has(>.drow)>:first-child{scroll-snap-align:start}")).top).toBe(0);
  });
  it("ROUGE : à l'ouverture, sans aucun geste, la boîte montre son haut (scrollTop 0)", async () => {
    expect((await scrollTopNachOeffnen()).top).toBe(0);
  });
});
