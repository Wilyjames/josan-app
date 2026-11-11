// VERDI le 11.11.2026 (styles.js l. 869 et 871, P005-06). Constat d origine : dans la liste « Meine Anträge » (MaAntraege, /ma/antr), une remarque faite d'un mot très long
// (lien collé, numéro de dossier, texte sans espace) élargit la ligne à plusieurs milliers de pixels : la
// pastille de statut (« EINGEREICHT ») sort de la carte et n'est plus visible au téléphone — à verdir par la
// correction dans src/styles.js:871 (`.antr-detail` sans coupure de mot ; `.grow` sans `min-width:0`).
// ============================================================
//  PARCOURS 005 (11.11.2026) — Mitarbeiter, téléphone 390×844, Anträge / Abwesenheit.
//
//  GESTE JOUÉ : Urlaub 21.12.2026–04.01.2027, Anmerkung « Familienfeier 🎄 » + 600 caractères sans
//  espace ; envoi ; Für dich › Gesendet › la carte → /ma/antr. Mesuré dans le build : la ligne
//  `.antr-item` a scrollWidth 4349 px pour 332 px de large ; la pastille de statut est hors cadre
//  (capture), seule la seconde demande montre la sienne.
//
//  LE BANC NE SIMULE PAS LA CASCADE (motif d'ext11.ma-mobil-390.test.js) : il pose la VRAIE feuille
//  (`css` de src/styles.js) dans Chromium à 390 × 844 avec le squelette relevé sur l'écran réel
//  (App.jsx MaAntraege : `.antr-list` > `.antr-item` > `.antrag-ic` + `.grow` (b + `.antr-detail`) +
//  `.st-chip`), et mesure la pastille.
//
//  CORRECTION PROPOSÉE (styles.js, remplacement ligne pour ligne, le fichier garde 21440 lignes) :
//    l.871 `.antr-detail{display:block;…;margin-top:2px;overflow-wrap:anywhere}` et une règle
//    `.antr-item>.grow{min-width:0}` ajoutée SUR la même ligne 869 (`.antr-item{…}` puis la règle).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, page = null, grund = "";
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });
const ohne = () => { if (!page) { console.warn("[p005-06] kein Chromium — Bank übersprungen: " + grund); return true; } return false; };

const zeile = (detail, status = "eingereicht") => `<div class="antr-item"><span class="antrag-ic sm" style="background: rgb(46, 92, 138);">🏖</span><div class="grow"><b>Urlaub / Abwesenheit</b><span class="antr-detail">${detail}</span></div><span class="st-chip ${status}" data-anker="ma-antrag-status">${status}</span></div>`;
async function messen(detail) {
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div class="app-bg"><div class="maapp"><div class="macontent"><div data-anker="ma-antr"><div class="antr-list" data-testid="antr-meine">${zeile(detail)}</div></div></div></div></div></body></html>`);
  return page.evaluate(() => {
    const it = document.querySelector(".antr-item").getBoundingClientRect();
    const chip = document.querySelector(".st-chip").getBoundingClientRect();
    return { itemRight: it.right, chipLeft: chip.left, chipRight: chip.right, vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth };
  });
}

describe("P005-06 · Meine Anträge : la pastille de statut reste dans la carte, quel que soit le texte", () => {
  it("témoin (vert) : remarque courte → pastille dans la carte", async () => {
    if (ohne()) return;
    const m = await messen("Urlaub: Familienfeier · 20.11.2026→20.11.2026");
    expect(m.chipRight).toBeLessThanOrEqual(m.itemRight + 0.5);
  });
  it("remarque de 600 caractères sans espace → la pastille reste visible dans la carte", async () => {
    if (ohne()) return;
    const m = await messen("Urlaub – Familienfeier 🎄 " + "x".repeat(600) + " · 21.12.2026→04.01.2027");
    expect(m.chipRight, `pastille ${m.chipLeft}..${m.chipRight}, carte jusqu'à ${m.itemRight}`).toBeLessThanOrEqual(m.itemRight + 0.5);
    expect(m.chipRight).toBeLessThanOrEqual(m.vw);
  });
  it("une adresse web collée (sans espace) ne pousse pas non plus la pastille", async () => {
    if (ohne()) return;
    const m = await messen("Sonstiges – https://beispiel.invalid/buchung/" + "A1B2C3".repeat(30));
    expect(m.chipRight).toBeLessThanOrEqual(m.itemRight + 0.5);
  });
});
