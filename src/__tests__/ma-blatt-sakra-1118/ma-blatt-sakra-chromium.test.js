// ============================================================
//  18.11.2026 · HOTFIX (captures du propriétaire 05:2xZ, téléphone ~390) — MA › Plan › fiche de la Schicht du jour,
//  vue du Sakra (palette maDesign2/plan/Plan.jsx) :
//  ① « Zeiterfassung — mein Team » (sakraTeil, MaPlan.jsx:355, [data-anker="ma-sakra-zeit"]) écrasée à ~28 px sous
//     « PSA & Sicherheit » : titre rogné, contenu invisible, « Problem auf dieser Baustelle melden » posé dessus.
//     Cause : la règle de la PAGE (styles.js : max-height clamp(240px,44vh,480px) ; overflow-y:auto) dans la colonne
//     flex de la fiche (.mx-sh-b) → la carte rétrécit (flex-shrink 1, overflow ≠ visible = min-height 0) ;
//  ② « Team melden (Sakra) » : anwesend / abwesend dans une grille de TROIS colonnes (.mx-pres) → ~49 px chacun,
//     texte qui déborde, pastille au-dessus du mot.
//  Le banc ouvre l'app ENTIÈRE en démo locale (`/ma/plan?dev=ma&welt=palette&mid=ma-13`, horloge fixée au 09.11.2026
//  07:30, MA-13 = Sakra de BS-014 ce jour-là — la sonde ma-sakra-zeitfeld), ouvre la fiche du jour et MESURE,
//  à 390 et 360 (toucher) et 1280 :
//    ① la carte n'est pas coupée (hauteur ≥ son contenu), son titre est dans la carte, rien ne la recouvre ;
//    ② chaque bouton anwesend / abwesend montre tout son texte (scrollWidth ≤ clientWidth), pastille et mot sur
//       une ligne, et rien ne dépasse la fiche.
//  Rouge sur f42bf423ec (28 px ; boutons de 49 px), vert avec. Rien ne sort de 127.0.0.1.
//  ③ (18.11 suite R9, M6 06:02Z) : dans la carte, AUCUN défilement vertical imbriqué — la table (.ze-tbl-wrap, plafond
//     .tbl-wrap min(64vh,600px)) défilait dans la fiche qui défile. Rouge sur 22589ef242 (hf/1129d), vert avec.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  browser = await chromium.launch();
}, 240000);
afterAll(async () => {
  if (browser) await browser.close();
  if (server) await server.close();
  expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
});

async function blattOeffnen(breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, timezoneId: "Europe/Berlin", ...(breite < 820 ? { hasTouch: true, isMobile: true } : {}) });
  const p = await ctx.newPage();
  await p.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto("http://127.0.0.1:" + server.httpServer.address().port + "/ma/plan?dev=ma&welt=palette&mid=ma-13");
  await p.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 180000 }); await p.waitForTimeout(2500);
  await p.locator('[data-anker="ma-tab-plan"]').first().click(); await p.waitForTimeout(1500);
  const karten = p.locator(".mx-pl-days button, .mx-pl-days article");
  for (let i = 0; i < Math.min(await karten.count(), 5); i++) { await karten.nth(i).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(800); if (await p.locator('[data-anker="ma-sakra-zeit"]').count()) break; }
  return { ctx, p };
}

const messe = (p) => p.evaluate(() => {
  const k = document.querySelector('[data-anker="ma-sakra-zeit"]');
  if (!k) return { karte: null };
  const kr = k.getBoundingClientRect(), titel = k.querySelector("h2"), tr = titel && titel.getBoundingClientRect();
  const links = document.querySelector(".mx-sd-links"), lr = links && links.getBoundingClientRect();
  const blatt = k.closest(".mx-sh-b"), br = blatt.getBoundingClientRect();
  const knoepfe = [...document.querySelectorAll('[data-anker="mitarbeiter-sakra-team"] .mx-pres button')].map((b) => {
    const r = b.getBoundingClientRect(), emo = b.firstElementChild, er = emo && emo.getBoundingClientRect();
    const rg = document.createRange(); rg.selectNodeContents(b); const zeilen = new Set([...rg.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top + x.height / 2) >> 3));
    return { text: b.textContent.trim(), voll: b.scrollWidth <= b.clientWidth + 1, eineZeile: zeilen.size === 1, drin: r.left >= br.left - 1 && r.right <= br.right + 1, breite: Math.round(r.width), emo: !!er };
  });
  const verschachtelt = [...k.querySelectorAll("*")].filter((e) => { const o = getComputedStyle(e).overflowY; return (o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight + 1; })
    .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(/\s+/).filter(Boolean).join(".")} ${e.clientHeight}/${e.scrollHeight}`);
  return { verschachtelt, karte: { hoehe: Math.round(kr.height), inhalt: k.scrollHeight, client: k.clientHeight, titelDrin: !!tr && tr.top >= kr.top - 1 && tr.bottom <= kr.bottom + 1, ueberdeckt: !!lr && lr.top < kr.bottom - 1 }, knoepfe };
});

describe("MA › Plan › fiche du Sakra : la Zeiterfassung de l'équipe se lit en entier, anwesend / abwesend aussi", () => {
  for (const breite of [390, 360, 1280]) {
    it(`${breite} px : ① carte entière, titre dedans, rien dessus ; ③ pas de défilement imbriqué ; ② boutons lisibles, pastille et mot sur une ligne`, async () => {
      const { ctx, p } = await blattOeffnen(breite);
      try {
        const m = await messe(p);
        expect(m.karte, "la carte « Zeiterfassung — mein Team » est dans la fiche (Sakra du jour)").not.toBeNull();
        expect(m.karte.client, `① pas coupée : ${m.karte.client} px visibles pour ${m.karte.inhalt} px de contenu`).toBeGreaterThanOrEqual(m.karte.inhalt - 2);
        expect(m.karte.titelDrin, "① le titre est dans la carte").toBe(true);
        expect(m.karte.ueberdeckt, "① « Problem auf dieser Baustelle melden » ne se pose pas sur la carte").toBe(false);
        expect(m.verschachtelt, "③ aucun défilement vertical imbriqué dans la carte (la fiche défile seule)").toEqual([]);
        expect(m.knoepfe.length, "② au moins une personne à annoncer").toBeGreaterThanOrEqual(2);
        for (const b of m.knoepfe) {
          expect(b.voll, `② « ${b.text} » (${b.breite} px) montre tout son texte`).toBe(true);
          expect(b.eineZeile, `② « ${b.text} » : pastille et mot sur une ligne`).toBe(true);
          expect(b.drin, `② « ${b.text} » reste dans la fiche`).toBe(true);
        }
      } finally { await ctx.close(); }
    }, 400000);
  }
});
