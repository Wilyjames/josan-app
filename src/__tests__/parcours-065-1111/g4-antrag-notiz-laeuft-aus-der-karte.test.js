// VERDI le 11.11.2026 (styles.js l. 2805, P065-G4). Constat d origine : sur la carte d'un Vorschuss / Tausch (/antr, SonstigeAntraegeBereich), un motif ou un Grund
// fait d'un mot très long (lien collé, référence, texte sans espace) sort de la carte et est COUPÉ : la fin
// du motif de refus est illisible — à verdir par la correction dans src/styles.js:2805
// (`.kf-item-g{…;font-style:italic;overflow-wrap:anywhere}` — même ligne, le fichier garde 21440 lignes).
// ============================================================
//  PARCOURS 065 (Geschäftsführung · Anträge), 11.11.2026, à l'écran 1366×768 : refus du Vorschuss avec la
//  notiz « Bitte erst mit Lohn klären 🙏 » + 400 caractères sans espace. La carte (466 px) a un
//  scrollWidth de 2816 px ; `.kf-item-g` 2800/434 ; la ligne « 📝 … — Geschäftsführung » est tronquée au
//  bord de la carte (capture). Le même champ porte le Grund écrit par le Mitarbeiter (`a.grund`) : un
//  Mitarbeiter qui colle un lien rend la carte illisible pour la GF.
//  `.mat-vorschlag-card .kf-item-g{overflow-wrap:break-word}` (styles.js:4186) et
//  `.kf-item-h>.kf-item-g{…overflow-wrap:break-word}` (l. 5368) prouvent que la règle manque seulement ici.
//
//  Le banc pose la VRAIE feuille (`css` de src/styles.js) dans Chromium, avec le squelette relevé sur
//  l'écran réel (outerHTML de la carte, ancêtres compris), et mesure — à 1366×768 et 390×844.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, grund = "";
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const LANG = "x".repeat(400);
const karte = (notiz) => `<div class="kf-item rot" data-anker="antrag.v1"><div class="kf-item-h"><b class="kf-item-t">💶 Vorschuss — Erfunden Eins</b><span class="grow"></span><span class="kf-chip grau">250,75 €</span><span class="kf-chip rot">abgelehnt</span></div><div class="kf-item-z"><span>➜ zuständig: Geschäftsführung / Lohnbuchhaltung</span><span>📅 11.11.26</span></div><div class="kf-item-g">Kaution Wohnung 🏠</div><div class="kf-item-g" id="notiz">📝 ${notiz} — Geschäftsführung</div><div class="antrag-timeline"><span class="antrag-tl-schritt tl-erledigt">Eingereicht</span><span class="antrag-tl-schritt tl-aktuell">Abgelehnt</span></div></div>`;
async function messen(vp, notiz) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div class="shell"><main class="main"><div class="content"><div class="kf-lt antrag-dispo-split rf-komm rf-komm-antr"><section class="sec antrag-einzeln vorschuss"><div class="sec-b"><details class="antrag-archiv" open><summary>✓ Bearbeitet (1)</summary><div class="kf-liste">${karte(notiz)}</div></details></div></section></div></div></main></div></body></html>`);
  const m = await page.evaluate(() => {
    const k = document.querySelector('[data-anker="antrag.v1"]'), n = document.getElementById("notiz");
    return { karteRechts: k.getBoundingClientRect().right, notizRechts: n.getBoundingClientRect().right, notizSw: n.scrollWidth, notizCw: n.clientWidth };
  });
  await ctx.close();
  return m;
}
const ohne = () => { if (!browser) { console.warn("[parcours-065 g4] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("PARCOURS 065 · G4 — le motif d'un Antrag reste dans sa carte", () => {
  for (const [name, vp] of [["bureau 1366×768", { width: 1366, height: 768 }], ["téléphone 390×844", { width: 390, height: 844 }]]) {
    it(`TÉMOIN (vert) — ${name} : un motif ordinaire tient dans la carte`, async () => {
      if (ohne()) return;
      const m = await messen(vp, "Bitte erst mit Lohn klären");
      expect(m.notizSw).toBeLessThanOrEqual(m.notizCw + 1);
    });
    it(`${name} : un motif de 400 caractères sans espace se replie, rien n'est coupé`, async () => {
      if (ohne()) return;
      const m = await messen(vp, "Bitte erst mit Lohn klären 🙏 " + LANG);
      expect(m.notizSw, "le texte déborde de sa ligne").toBeLessThanOrEqual(m.notizCw + 1);
      expect(m.notizRechts).toBeLessThanOrEqual(m.karteRechts + 1);
    });
  }
});
