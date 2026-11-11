// ROUGE VOULU : Team › Chats, bandeau « Benachrichtigungen » quand le navigateur a BLOQUÉ les notifications : la phrase
// d'aide se colle au titre sur la même ligne — « …über neue Nachrichten erhaltenIm Browser blockiert — … » — à verdir
// par la correction dans src/modules/dispoteam/komm/kommRahmen.css (ligne 400) ou KommTeam.jsx (ligne 1119).
//
// PARCOURS 087 (11.11.2026) — Material / Lager, monde de banc (build de prod, PGlite, p-rolle-material, Chromium où
// Notification.permission = "denied") : Kommunikation › Team au bureau (1366 × 768), capture : « erhaltenIm Browser ».
// Cause : la branche « verweigert » rend un <span> EN LIGNE ; la branche « inaktiv » rend un <button> que
// kommRahmen.css:401 met en display:block — d'où le saut de ligne d'un côté, la colle de l'autre.
//
// LE BANC pose la VRAIE feuille de Team (kommRahmen.css) et celle de l'app (styles.js) dans un vrai Chromium, avec le
// bandeau repris classe pour classe de KommTeam.jsx:1118-1121 (KommTeam ne peut pas être monté hors de l'app : le
// statut push vient du navigateur), et mesure si l'aide commence sur sa propre ligne. Sans Chromium, il le dit et se tait.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";

const KOMM_CSS = readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/kommRahmen.css"), "utf8");
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null, grund = "";
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const BANNER = (zweig) => `<div class="banner" data-anker="team.push"><span class="bi"></span><span class="t">Benachrichtigungen über neue Nachrichten erhalten${
  zweig === "verweigert" ? "<span>Im Browser blockiert — in den Browser-Einstellungen erlauben.</span>"
    : '<button type="button" data-anker="team.push.ja">Auf diesem Gerät aktivieren ›</button>'}</span><button class="ib x" aria-label="Später"></button></div>`;
const SEITE = (zweig, breite) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style><style>${KOMM_CSS}</style></head>
<body><div class="teamapp" id="komm-maquette"><div class="shell"><div class="app" id="app"><aside class="left" id="left" style="width:${breite}px">
<div class="km-kopf" id="km-kopf">${BANNER(zweig)}</div></aside></div></div></div></body></html>`;

/** L'aide (2ᵉ enfant de .t) commence-t-elle sous la fin du titre, ou à sa droite sur la même ligne ? */
const messen = () => {
  const t = document.querySelector('[data-anker="team.push"] .t');
  const titel = document.createRange(); titel.selectNodeContents(t.firstChild);
  const r = [...titel.getClientRects()].filter((q) => q.width > 0);
  const ende = r[r.length - 1];
  const hilfe = t.children[0];
  const h = document.createRange(); h.selectNodeContents(hilfe);
  const anfang = [...h.getClientRects()].filter((q) => q.width > 0)[0];
  return { gleicheZeile: Math.abs(anfang.top - ende.top) < 2, titelEnde: Math.round(ende.right), hilfeAnfang: Math.round(anfang.left) };
};

describe("PARCOURS 087 · bandeau push de Team — l'aide n'est jamais collée au titre", () => {
  for (const breite of [410, 390]) {
    it(`blockiert, Spalte ${breite} px : « Im Browser blockiert … » beginnt auf eigener Zeile`, async () => {
      if (!browser) { console.warn("[parcours-087] kein Chromium — übersprungen: " + grund); return; }
      const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
      await page.setContent(SEITE("verweigert", breite));
      const m = await page.evaluate(messen);
      await page.close();
      expect(m.gleicheZeile, `« …erhalten» endet bei ${m.titelEnde} px, « Im Browser… » beginnt bei ${m.hilfeAnfang} px auf derselben Zeile`).toBe(false);
    });
  }
  it("Kontrolle : la branche « inaktiv » (bouton) est déjà sur sa propre ligne", async () => {
    if (!browser) return;
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    await page.setContent(SEITE("inaktiv", 410));
    const m = await page.evaluate(messen);
    await page.close();
    expect(m.gleicheZeile).toBe(false);
  });
});
