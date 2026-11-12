// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU : au DOIGT, des cibles de Team restent sous la règle de la maison (--tap : 44 px) sur tous les onglets —
// la sortie du plein écran (90 × 36), le menu d'une ligne de Chats (24 × 20) et les boutons ronds de la tête de liste,
// de l'en-tête de fil et du rail (40 px de large) — à verdir par HOTFIX-TEAM-CSS/6-dispoteam-tel-tap-ziele.patch
// ============================================================
//  HOTFIX-TEAM-CSS-6 (le propriétaire, 11.11.2026 : « hotfix css Team dispo (computer et TEL) ») — le tour des 7 onglets au téléphone.
//  Relevé dans l'app bâtie (monde de banc, Einsatzleitung, 390×844 et 360×740, les 7 onglets, plein écran) :
//    · 0 élément qui sort du cadre, 0 texte coupé sans ellipse, aucune page qui défile en travers — de ce côté Team tient ;
//    · mais la SORTIE du plein écran fait 90 × 36 sur les 7 onglets, aux deux tailles — et au téléphone c'est le SEUL geste
//      pour sortir (KOMM-12) ; le menu d'une ligne de Chats fait 24 × 20 ; les boutons ronds font 40 px de large.
//  PORTÉE DE CE BANC : il juge la vue telle qu'elle s'ouvre au téléphone (la liste des Chats), parce que les trois cibles
//  y sont toutes. La couverture des 7 onglets ne vient PAS d'ici mais du relevé dans l'app bâtie
//  (HOTFIX-TEAM-CSS/outils/ecrans.mjs, --jeu tel) : il y montre les mêmes valeurs sur les 7 onglets et aux deux tailles.
//  Une première version de ce banc parcourait les onglets par le rail ; elle ne mesurait rien, parce que dans cette scène
//  le bloc du haut est replié (data-kopf="zu") et que la feuille masque alors le rail sous 1024 px (kommRahmen.css:203).
//  LA RÈGLE JUGÉE est celle de la maison, pas une règle neuve : --tap vaut 44 px (styles.js:5622), la règle de base de la
//  sortie lui donne déjà min-height:var(--tap) (kommRahmen.css:434) et la rangée de saisie donne var(--tap) au même bouton
//  rond (l. 288) ; deux blocs @media (pointer:coarse) de ce fichier (l. 1447, 1463) remontent déjà d'autres cibles à var(--tap).
//  Au doigt, une cible de Team fait donc au moins 44 × 44.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/rechts.html";
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

// Les cibles jugées, telles que la feuille les nomme : les trois du téléphone (faute 6) et les quatre ronds de la rangée de
// saisie (faute 9 · T3 de A.hotfix-bureau, vus à 744×1133 à 40 px de large — kommRahmen.css l. 1643).
const CIBLES = '#komm-maquette :is(.km-voll-knopf, #clist .row .rowmenu, :is(#left>.lh,#chead,#rail) .ib, #form .crow>:is(#emoBtn,#attBtn,#camBtn,.typtog))';
// Ce que le banc NE juge PAS, et c'est voulu : les filtres de rubrique (.chip, 32 px — kommRahmen.css l. 1570) et les pastilles
// de la rangée des types (#typeRow>button, 32 px l. 860, mesurées 30) sont des décisions du propriétaire, prises sur la plainte
// de le propriétaire « cette rangée est très grosse ». On les signale dans le RAPPORT, on ne les renverse pas.

async function messen(width, height) {
  // Au doigt partout ; `isMobile` seulement sous 700 px — une tablette n'est pas un téléphone (même choix que l'instrument).
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true, ...(width < 700 ? { isMobile: true } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector("#komm-maquette.teamapp .km-voll-knopf", { timeout: 90000 });
  // le menu d'une ligne ne se montre qu'à la main posée dessus (team.js:274) : on donne le focus à la première ligne.
  await page.evaluate(() => { const r = document.querySelector("#komm-maquette #clist .row"); if (r) r.focus(); });
  await page.waitForTimeout(250);
  const m = await page.evaluate((sel) => {
    const klein = []; const gesehen = [];
    for (const e of document.querySelectorAll(sel)) {
      const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      const z = { wo: String(e.className || e.tagName), w: Math.round(b.width), h: Math.round(b.height),
        was: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30) };
      gesehen.push(z);
      if (b.width < 44 || b.height < 44) klein.push(z);
    }
    return { grob: window.matchMedia("(pointer:coarse)").matches, klein, gesehen,
      sortie: !!document.querySelector("#komm-maquette .km-voll-knopf") };
  }, CIBLES);
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-6 · Team au doigt : aucune cible sous la règle du doigt (--tap : 44 px)", () => {
  // Les deux tailles de téléphone de l'ordre de le propriétaire, et les quatre tailles de tablette demandées par A pour l'express 31b.
  for (const [w, h] of [[390, 844], [360, 740], [744, 1133], [820, 1180], [1024, 768], [1180, 820]]) {
    it(`${w}×${h} : la sortie du plein écran, le menu d'une ligne et les boutons ronds font au moins 44 × 44`, async () => {
      const m = await messen(w, h);
      expect(m.grob, "témoin : le banc est bien au doigt (pointer:coarse)").toBe(true);
      expect(m.sortie, "témoin : la sortie du plein écran est rendue au téléphone").toBe(true);
      expect(m.gesehen.length, "témoin : des cibles ont bien été vues").toBeGreaterThan(0);
      expect(m.klein.map((x) => `${x.wo} ${x.w}×${x.h} (${x.was})`), "cibles sous 44 px").toEqual([]);
      expect(fremd).toEqual([]);
    }, 120000);
  }
});
