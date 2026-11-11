// ROUGE VOULU : au DOIGT, des cibles de Team restent sous la règle de la maison (--tap : 44 px) sur tous les onglets —
// la sortie du plein écran (90 × 36), le menu d'une ligne de Chats (24 × 20) et les boutons ronds de la tête de liste,
// de l'en-tête de fil et du rail (40 px de large) — à verdir par HOTFIX-TEAM-CSS/6-dispoteam-tel-tap-ziele.patch
// ============================================================
//  HOTFIX-TEAM-CSS-6 (Wilfrid, 11.11.2026 : « hotfix css Team dispo (computer et TEL) ») — le tour des 7 onglets au téléphone.
//  Relevé dans l'app bâtie (monde de banc, Einsatzleitung, 390×844 et 360×740, les 7 onglets, plein écran) :
//    · 0 élément qui sort du cadre, 0 texte coupé sans ellipse, aucune page qui défile en travers — de ce côté Team tient ;
//    · mais la SORTIE du plein écran fait 90 × 36 sur les 7 onglets, aux deux tailles — et au téléphone c'est le SEUL geste
//      pour sortir (KOMM-12) ; le menu d'une ligne de Chats fait 24 × 20 ; les boutons ronds font 40 px de large.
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
const REITER = [["chats", "Chats"], ["bell", "Meldungen"], ["post", "Postfach"], ["aufg", "Aufgaben"], ["antr", "Anträge"], ["outbox", "Anforderung"], ["anfr", "Anfragen"]];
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

async function messen(width, height, reiter) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector("#komm-maquette.teamapp #rail", { timeout: 90000 });
  await page.click(`[data-anker="team.rail.${reiter}"]`);
  await page.waitForTimeout(400);
  // le menu d'une ligne ne se montre qu'à la main posée dessus (team.js:274) : on donne le focus à la première ligne.
  await page.evaluate(() => { const r = document.querySelector("#komm-maquette #clist .row"); if (r) r.focus(); });
  await page.waitForTimeout(150);
  const m = await page.evaluate(() => {
    const klein = [];
    for (const e of document.querySelectorAll('#komm-maquette :is(.km-voll-knopf, #clist .row .rowmenu, :is(#left>.lh,#chead,#rail) .ib)')) {
      const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (b.width < 44 || b.height < 44) klein.push({ wo: e.className, w: Math.round(b.width), h: Math.round(b.height), was: (e.getAttribute("aria-label") || e.textContent || "").trim().slice(0, 30) });
    }
    return { grob: window.matchMedia("(pointer:coarse)").matches, klein,
      sortie: !!document.querySelector("#komm-maquette .km-voll-knopf") };
  });
  await page.close();
  return m;
}

describe("HOTFIX-TEAM-CSS-6 · Team au téléphone : aucune cible sous la règle du doigt (--tap : 44 px)", () => {
  for (const [w, h] of [[390, 844], [360, 740]]) {
    for (const [k, nom] of REITER) {
      it(`${w}×${h} · ${nom} : la sortie du plein écran, le menu d'une ligne et les boutons ronds font au moins 44 × 44`, async () => {
        const m = await messen(w, h, k);
        expect(m.grob, "témoin : le banc est bien au doigt (pointer:coarse)").toBe(true);
        expect(m.sortie, "témoin : la sortie du plein écran est rendue au téléphone").toBe(true);
        expect(m.klein.map((x) => `${x.wo} ${x.w}×${x.h} (${x.was})`), "cibles sous 44 px").toEqual([]);
        expect(fremd).toEqual([]);
      }, 120000);
    }
  }
});
