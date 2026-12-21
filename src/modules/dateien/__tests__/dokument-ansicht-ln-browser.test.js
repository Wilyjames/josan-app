// ============================================================
//  M12 · V-C2-3 (M10-C2, transmis par M3 le 04.12) — le document LN (DokumentAnsicht) : 8 à 9 boutons préfixés d'emoji
//  et TROIS boutons dorés en concurrence (unterschreiben, freigeben, In der App senden). Désormais : icônes au trait de
//  la maison (LinienIcon), UN SEUL geste plein (l'étape suivante du chemin). Scène : browser/dokument-ansicht-ln.html
//  (VRAI DokumentAnsicht, VRAIE feuille, cadre de App, clés de PROD, données INVENTÉES, aucun réseau).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/dateien/__tests__/browser/dokument-ansicht-ln.html";
let server, browser, basis;
const fremd = [];
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

describe("V-C2-3 · le document LN : icônes de la maison, un seul geste plein (390 / 1280, clair / sombre)", () => {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    it(`${width} px · ${theme}`, async () => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
      await page.goto(`${basis}${SEITE}?theme=${theme}`);
      await page.waitForSelector("[data-anker='dokument.aktionen']", { timeout: 90000 });
      const m = await page.evaluate(() => {
        const emo = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FF0B}]/u;
        const kn = [...document.querySelectorAll(".dka-akt > button")].filter((b) => b.getBoundingClientRect().height > 0);
        return {
          n: kn.length,
          prim: kn.filter((b) => b.classList.contains("btn-prim")).map((b) => b.textContent.trim()),
          emoji: kn.filter((b) => emo.test(b.textContent)).map((b) => b.textContent.trim()),
          ohneIkone: kn.filter((b) => !b.querySelector("svg.dka-ik")).map((b) => b.textContent.trim()),
          ikoneAbseits: kn.filter((b) => { const s = b.querySelector("svg.dka-ik"); if (!s) return false; const a = s.getBoundingClientRect(), t = b.getBoundingClientRect(); return Math.abs((a.top + a.height / 2) - (t.top + t.height / 2)) > 4; }).map((b) => b.textContent.trim()),
          klein: kn.filter((b) => b.getBoundingClientRect().height < 44).map((b) => b.textContent.trim()),
          ueber: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          kopf: document.querySelectorAll("header.mod-kopf").length,
        };
      });
      await page.close();
      expect(fehler).toEqual([]);
      expect(m.n, "la rangée la plus chargée (c2-04 / c2-06)").toBeGreaterThanOrEqual(9);
      expect(m.prim, "UN seul geste plein : l'étape suivante (libérer)").toEqual(["Zur Unterschrift freigeben"]);
      expect(m.emoji, "aucun bouton préfixé d'emoji").toEqual([]);
      expect(m.ohneIkone, "chaque geste porte son icône au trait").toEqual([]);
      expect(m.ikoneAbseits, "l'icône est sur la ligne du libellé").toEqual([]);
      expect(m.klein, "cibles ≥ 44 px").toEqual([]);
      expect(m.ueber, "aucun débordement horizontal").toBe(0);
      expect(m.kopf, "aucun ModulKopf (clés de prod)").toBe(0);
      expect(fremd).toEqual([]);
    }, 240000);
  }
});
