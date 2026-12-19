// ============================================================
//  19.12 (PLANSPIEL, captures ; COORD 02:32) — l'intérieur Signale dans Chromium (scène ?innen=1, ville générée, couche de l'hôte) :
//   ① le compteur « Abläufe laufen » ne dit jamais « 0 » quand le compte des Abläufe n'est pas lu (« nicht gelesen ») ;
//   ② un lien vers un Ablauf dit son NOM (jamais « Ablauf » seul) ;
//   à 360 et 1280 : aucun défilement horizontal, aucune erreur.  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../..");
const SEITE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const RELEVES = process.env.RELEVES || "";
let server, browser, basis;
beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ innen = true, breite = 1280, hoehe = 900, dark = false, query = "p=chefin&an=1&bau=1&design=1", skala = 1, warten = 900 } = {}) => {
  const context = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: skala });
  const page = await context.newPage();
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?${query}${innen ? "&innen=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 });
  await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.einstellen), null, { timeout: 90000 });
  await page.waitForTimeout(warten);
  return { context, page, fehler };
};
// un clic au clavier sur un élément de la ville (le même chemin que la souris : K.an("klick"))
const klick = async (page, id) => { await page.focus(`.ps1215 .o[data-o="${id}"]`); await page.keyboard.press("Enter"); };
const ersteBau = (page) => page.evaluate(() => [...document.querySelectorAll(".ps1215 .o[data-o^='bau.']")].map((e) => e.dataset.o).find((id) => id !== "bau.ohne-name"));
// la couche est là et son niveau est lu : la vue est montée, ou l'état dit autre chose que « Wird gelesen … »
const geladen = (page) => page.waitForFunction(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); }, null, { timeout: 20000 });
const zustand = (page) => page.evaluate(() => {
  const pl = document.querySelector(".ps1215 .pl"), s = document.querySelector(".ps1215 .pl-innen .pli");
  const b = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, o: r.top, w: r.width, h: r.height }; };
  return {
    schicht: !!s, dialog: s ? s.getAttribute("role") : null, dataInnen: pl.hasAttribute("data-innen"),
    pfad: s ? [...s.querySelectorAll(".pi-pfad .pi-krumel, .pli-pfad li")].map((e) => e.textContent.trim()) : [],
    h1: s && s.querySelector("h1") ? s.querySelector("h1").childNodes[0].textContent.trim() : null,
    text: s ? s.textContent : "", fokus: document.activeElement ? (document.activeElement.dataset.o || document.activeElement.textContent.trim().slice(0, 30)) : null,
    seite: !document.querySelector(".ps1215 .pl-seite").hidden,
    reiter: (document.querySelector(".ps1215 .pl-reiter button[aria-selected='true']") || {}).dataset?.reiter || null,
    boxPl: b(pl), boxSchicht: b(s), scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    rumpfX: s ? s.querySelector(".pli-rumpf").scrollWidth - s.querySelector(".pli-rumpf").clientWidth : null,
  };
});


// une maison de Signal de la ville (canevas) dont l'intérieur est celui des Signale, et un point de l'écran où le clic l'atteint
const signalHaus = (page) => page.evaluate(async () => {
  const I = window.PL_APP.innen, K = window.PL.karte, svg = K.svg();
  let ueber; K.an("ueber", (oid, e, z) => { ueber = oid || (z && z.id) || null; });
  for (const id of window.PL.ids().filter((x) => /^sig\./.test(x))) {
    let w = null; try { w = I.was(id); } catch { /* */ } if (!w || w.art !== "innen") continue;
    const r = await I.lesen(w.ref); if (!r || r.domaene !== "signale" || r.art !== "innen") continue;
    const z = K.haus(id); if (!z) continue;
    K.fliegen({ x: z.x, y: z.y - z.h / 2, k: 2.4 }, 0); await new Promise((f) => requestAnimationFrame(f));
    for (const [fx, fy] of [[0, 0.5], [0, 0.2], [0, 0.8], [-0.3, 0.5], [0.3, 0.5]]) {
      const p = K.zuSchirm(z.x + fx * 20, z.y - z.h * fy), t = document.elementFromPoint(p.x, p.y); if (!t || !svg.contains(t)) continue;
      ueber = undefined; t.dispatchEvent(new PointerEvent("pointermove", { pointerId: 9, pointerType: "mouse", isPrimary: true, clientX: p.x, clientY: p.y, bubbles: true }));
      if (ueber === id) return { id, x: p.x, y: p.y, ablaeufe: (r.modell.ablaeufe || []).map((a) => [a.ablaufId, a.laufend]) };
    }
  }
  return null;
});

describe("19.12 · intérieur Signale : Abläufe nommés, jamais 0 pour une lecture tombée", () => {
  for (const breite of [360, 1280]) {
    it(`${breite}`, async () => {
      const { context, page, fehler } = await oeffnen({ breite, hoehe: breite < 600 ? 844 : 900 });
      try {
        const p = await signalHaus(page);
        expect(p).toBeTruthy();
        await page.mouse.click(p.x, p.y); await geladen(page); await page.waitForTimeout(300);
        const m = await page.evaluate(() => { const s = document.querySelector(".ps1215 .pl-innen .pli");
          const z = [...s.querySelectorAll(".pi-zahl")].find((e) => /Abläufe laufen/.test(e.textContent));
          return { zahl: z ? z.querySelector("b").textContent : null, links: [...s.querySelectorAll(".pi-link")].map((e) => e.textContent.replace("↗", "").trim()),
            scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth, rumpfX: s.querySelector(".pli-rumpf").scrollWidth - s.querySelector(".pli-rumpf").clientWidth }; });
        const nichtGelesen = p.ablaeufe.length > 0 && p.ablaeufe.every(([, l]) => typeof l !== "number" || l === 0) && p.ablaeufe.some(([, l]) => typeof l !== "number");
        if (nichtGelesen) expect(m.zahl).toBe("nicht gelesen");
        expect(m.zahl).not.toBe(nichtGelesen ? "0" : "__");
        expect(m.links.length).toBeGreaterThan(0);
        expect(m.links.filter((t) => t === "Ablauf")).toEqual([]);
        expect(m.scrollX).toBeLessThanOrEqual(0); expect(m.rumpfX).toBeLessThanOrEqual(1);
        expect(fehler).toEqual([]);
        if (RELEVES) { fs.mkdirSync(RELEVES, { recursive: true }); await page.screenshot({ path: path.join(RELEVES, `signale-${breite}.png`) }); }
      } finally { await context.close(); }
    }, 300000);
  }
});
