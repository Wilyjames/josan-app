// GARDIEN (plus « .rouge ») : cette faute est corrigée sur la tête du train express — le banc n'est plus là pour prouver
// le rouge mais pour empêcher le retour. Le rouge d'origine, chiffré, est gardé dans le commentaire ci-dessous et dans
// HOTFIX-TEAM-CSS/RAPPORT.md (branche de travail m2/hotfix-team-css-1111).
// ROUGE VOULU AVANT CORRECTION : le champ de recherche d'Anfragen fait 40 px de haut — sous la règle du doigt (--tap : 44 px).
// ============================================================
//  HOTFIX-TEAM-CSS-12 — arbitrage de M2 (11.11, 12:24Z) sur une observation que j'avais rendue sans la prendre :
//  « les 3 champs de saisie Anfragen : OUI, 44 px au doigt seulement (pointer:coarse), comme pour tes fautes 6 et 9 ».
//  Les « 3 champs » du relevé sont le MÊME champ (le `label.search` d'AnfragenTeam.jsx:28, rendu dans #left par la rubrique
//  Anfragen) mesuré dans trois vues : 232×40, 310×40 et 280×40 selon la largeur. Sa hauteur vient de kommRahmen.css:1331,
//  `#left .search{height:40px}` — une hauteur FIXE, donc un `min-height` ne suffit pas à la relever.
//
//  AUCUNE RÈGLE NEUVE : la maison a déjà fait exactement cela pour un champ de recherche, et pour la même raison —
//  `styles.js:8140`, « La recherche du Lohn prend la ligne : un champ de 280 px coincé entre sept onglets ne se saisit pas au
//  doigt » → `.lohn-bar .inp.search{min-height:var(--tap)}`. Ici, au doigt seulement ; à la souris les 40 px restent.
//
//  LA SCÈNE : browser/team.html, l'écran Team réel. On ouvre l'onglet Anfragen par son ancre du rail, puis on mesure le champ.
//  LES TAILLES : 1024×768 et 1180×820, deux des quatre tailles de tablette demandées par A — et les deux où le rail est rendu
//  dans cette scène (kommRahmen.css:203 masque le rail sous 1024 px quand le bloc du haut est replié). La couverture des autres
//  tailles ne vient pas de ce banc mais du relevé de l'instrument, qui a trouvé le champ sur l'onglet Anfragen aux 8 profils
//  de tablette : c'est dit ici plutôt que sous-entendu.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/hotfix-team-css-1111/browser/team.html";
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

async function messen(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE);
  // HOTFIX 11.11 (rubriques de Team, A.hotfix-team-rubriken) : Team s'ouvre désormais BARRE DE RUBRIQUES REPLIÉE au bureau et sur
  // tablette (ordre de le propriétaire : « ça s'ouvre avec les menus cachés »). Le banc fait donc ce que la personne fait : il montre la
  // barre par le geste nommé (le chevron près de « Chats », aria-expanded) avant de choisir un onglet. Rien n'est jugé ici-dessus ;
  // ce que ce banc mesure, une fois l'onglet ouvert, est inchangé.
  await page.waitForSelector('#komm-maquette.teamapp [data-anker^="team.kopf.umschalten."]', { timeout: 90000 });
  await page.evaluate(() => { const k = document.querySelector('#komm-maquette.teamapp [data-anker^="team.kopf.umschalten."]'); if (k && k.getAttribute("aria-expanded") === "false") k.click(); });
  await page.waitForSelector('#komm-maquette.teamapp #rail [data-anker="team.rail.anfr"]', { timeout: 90000 });
  await page.click('#komm-maquette.teamapp #rail [data-anker="team.rail.anfr"]');
  await page.waitForSelector("#komm-maquette.teamapp #left .search input", { timeout: 90000 });
  await page.waitForTimeout(200);
  const m = await page.evaluate(() => {
    const e = document.querySelector("#komm-maquette #left .search input");
    const l = document.querySelector("#komm-maquette #left .search");
    const r = (x) => { if (!x) return null; const b = x.getBoundingClientRect(); return { w: Math.round(b.width), h: Math.round(b.height) }; };
    return { feld: r(e), rahmen: r(l), grob: window.matchMedia("(pointer:coarse)").matches };
  });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-12 · Team : au doigt, le champ de recherche d'Anfragen tient la règle du doigt (--tap : 44 px)", () => {
  for (const [w, h] of [[1024, 768], [1180, 820]]) {
    it(`${w}×${h} · onglet Anfragen : le champ de recherche fait au moins 44 px de haut`, async () => {
      const m = await messen(w, h);
      expect(m.grob, "témoin : le banc est bien au doigt (pointer:coarse)").toBe(true);
      expect(m.feld, "le champ de recherche d'Anfragen doit être rendu").not.toBeNull();
      expect(m.feld.h, `champ ${m.feld.w}×${m.feld.h} (son label ${m.rahmen && m.rahmen.w}×${m.rahmen && m.rahmen.h})`).toBeGreaterThanOrEqual(44);
      expect(fremd).toEqual([]);
    }, 180000);
  }
});
