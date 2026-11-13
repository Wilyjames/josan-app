// ============================================================
//  11.11.2026 · M3.perf-rendu — LA BANDE DU RESSORT NE MESURE PLUS PENDANT LE COMMIT.
//
//  CE QUE LA MESURE A VU (profil CPU par écran, boot-bank, prod 32m, CPU ×4, 10 s après le menu) :
//  `zeigeAktiv` (ZentraleBand.jsx) est un ref callback. React l'appelle DANS le commit,
//  c'est-à-dire juste après avoir muté le DOM de l'écran qu'on vient d'ouvrir et AVANT
//  la première peinture. Elle y lit `getBoundingClientRect`, `scrollWidth` et `clientWidth` :
//  chacune force le navigateur à refaire la mise en page de TOUT l'écran, à l'instant où
//  elle est la plus chère (rien n'est encore mesuré, le style vient de changer).
//     Stammdaten GF   : 337 ms de temps propre dans `zeigeAktiv` (2572 nœuds)
//     Wochenplan Dispo: 238 ms          Lohn GF : 114 ms
//     sonde de lecture de géométrie (Stammdaten GF) : 8 lectures forcées, 262 ms, dont 6 ici.
//  Le travail lui-même est utile (au téléphone, ramener le module ouvert dans la bande qui
//  défile) mais il n'est pas urgent : il n'a aucune raison de retarder la première peinture.
//
//  LA RÈGLE, JUGÉE SUR UN COMPTE (pas sur un temps : une course a ±200 ms de bruit).
//  Un compteur de frames (`__raf`) tourne pendant toute la mesure. On note le frame où la
//  bande apparaît dans le DOM (MutationObserver, donc la microtâche qui suit le commit),
//  puis le frame de CHAQUE lecture de géométrie dont la pile passe par ZentraleBand.
//     ROUGE : une lecture au MÊME frame que l'apparition  → elle est dans le commit.
//     VERT  : toutes les lectures à un frame PLUS TARD    → l'écran est peint d'abord.
//  Et il en faut au moins une : le geste du téléphone n'est pas supprimé, il est déplacé.
//
//  Aucune requête hors 127.0.0.1 (monde local `?dev=dispo`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
let server, browser, basis;
const fremd = [];

// M3 (12.11, règle navigateur …8eg9) : la machine porte les vraies clés Supabase dans son environnement ;
// ce serveur de dev ne doit JAMAIS les voir. Clés bidon avant createServer.
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]); });

/** La sonde : un compteur de frames, et le frame de chaque lecture de géométrie passée par ZentraleBand. */
const SONDE = () => {
  window.__raf = 0;
  (function boucle() { requestAnimationFrame(() => { window.__raf++; boucle(); }); })();
  window.__zb = [];            // frames des lectures venues de ZentraleBand
  window.__alle = 0;           // toutes les lectures forcées, pour le contexte
  window.__bande = null;       // frame où la bande est entrée dans le DOM
  const note = (nom) => {
    window.__alle++;
    const pile = new Error().stack || "";
    if (pile.includes("ZentraleBand")) window.__zb.push({ nom, raf: window.__raf });
  };
  for (const nom of ["getBoundingClientRect", "getClientRects"]) {
    const o = Element.prototype[nom];
    Element.prototype[nom] = function (...a) { note(nom); return o.apply(this, a); };
  }
  for (const nom of ["scrollWidth", "clientWidth", "scrollHeight", "clientHeight", "offsetWidth", "offsetHeight"]) {
    const cible = Object.getOwnPropertyDescriptor(Element.prototype, nom) ? Element.prototype : HTMLElement.prototype;
    const d = Object.getOwnPropertyDescriptor(cible, nom);
    if (!d || !d.get) continue;
    Object.defineProperty(cible, nom, { ...d, get() { note(nom); return d.get.call(this); } });
  }
  new MutationObserver(() => {
    if (window.__bande === null && document.querySelector("section.zentrale")) window.__bande = window.__raf;
  }).observe(document.body, { childList: true, subtree: true });
};

async function start() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  // Tout WebSocket est coupé (realtime compris) et compté comme étranger s'il ne vise pas 127.0.0.1.
  await ctx.routeWebSocket(/.*/, (ws) => { const u = new URL(ws.url()); if (u.hostname !== "127.0.0.1") fremd.push(u.href); ws.close(); });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Geschäftsführung", { exact: true }).first().click();
  await page.waitForSelector("nav.side-nav [data-view], .side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  return page;
}

/** Ouvre une vue du menu, la sonde posée juste avant le clic. */
async function oeffne(page, view) {
  // On quitte d'abord la bande en place : la mesure porte sur une bande qui NAÎT.
  await page.evaluate(SONDE);
  await page.evaluate((v) => { const el = document.querySelector(`[data-view="${v}"]`); if (el) el.click(); }, view);
  await page.waitForSelector("section.zentrale", { state: "attached", timeout: 60000 });
  await page.waitForTimeout(2500);
  return page.evaluate(() => ({ bande: window.__bande, zb: window.__zb, alle: window.__alle, raf: window.__raf }));
}

describe("M3.perf-rendu · la bande du Ressort ne mesure plus pendant le commit", () => {
  for (const view of ["stamm", "plan"]) {
    it(`view:${view} — aucune lecture de géométrie de ZentraleBand au frame du commit`, async () => {
      const page = await start();
      const r = await oeffne(page, view);
      await page.context().close();

      expect(r.bande, "la bande du Ressort est bien apparue").not.toBeNull();
      expect(r.raf, "le compteur de frames a tourné").toBeGreaterThan(r.bande);
      expect(r.zb.length, "zeigeAktiv fait toujours son travail (le geste n'est pas supprimé)").toBeGreaterThan(0);

      const imCommit = r.zb.filter((x) => x.raf <= r.bande);
      expect(imCommit.map((x) => x.nom),
        `lectures de géométrie forcées par ZentraleBand DANS le commit (frame ${r.bande}) : `
        + `elles refont la mise en page de l'écran avant sa première peinture`).toEqual([]);
    }, 300000);
  }
});
