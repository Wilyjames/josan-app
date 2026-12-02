// ============================================================
//  M9 (02.12) Stundenkonto erklärt (hier : le VRAI écran Stunden dans Chromium, 320 et 1280 px, clair et sombre, clé AUS et AN).
//  Même chemin que buerotage-r9-browser / netz-echt-text-1202-chromium : le composant assemblé (rolldown), monté (createRoot)
//  dans .maapp avec la feuille de la maison (`css` de styles.js + MQ2_CSS posée par l'écran), mode démo, monde INVENTÉ
//  (_kontoErklaerungWelt.js : 3 semaines closes avant aujourd'hui, la dernière partielle, un jour sans Ist, constat chargé).
//   AUS : ni « Gerechnet », ni « Welche Wochen? », la phrase Urlaub reste sous le Stundenkonto ;
//   AN  : la ligne « Gerechnet … Noch nicht gezählt … » ; « Welche Wochen? » a une cible ≥ 44 px ; un clic ouvre la feuille :
//         trois lundis, Soll / Ist / différence, Σ + Gutschrift = Stundenkonto ;
//   les deux : 0 erreur de page, aucun défilement horizontal, rien hors de l'écran (feuille ouverte comprise).
//  Sans Chromium : le banc le dit et se tait. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/data/queryClient.js";
import { setDemo } from "src/lib/storage.js";
import { setDurchfuehrung } from "src/lib/woche.js";
import { kontoErklaerungSetzen } from "src/modules/maDesign2/stunden/kontoErklaerung.js";
import { Stunden } from "src/modules/maDesign2/stunden/Stunden.jsx";
import { kontoWelt, WELT_NAME } from "src/modules/maDesign2/__tests__/_kontoErklaerungWelt.js";
const p2 = (n) => String(n).padStart(2, "0");
window.__zeigen = ({ an, dunkel }) => {
  document.documentElement.setAttribute("data-theme", dunkel ? "dark" : "light");
  setDemo(true); kontoErklaerungSetzen(an); setDurchfuehrung({});
  const w = kontoWelt(new Date(), { offen: true });
  window.__montage = w.montage.map((d) => p2(d.getDate()) + "." + p2(d.getMonth() + 1) + "." + d.getFullYear());
  createRoot(document.getElementById("wurzel")).render(h(QueryClientProvider, { client: queryClient }, h("div", { className: "maapp" },
    h(Stunden, { data: w.data, name: WELT_NAME, befund: w.befund, onUrlaub: () => {} }))));
};
`;

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".stunden-erkl-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { if (/\?url$/.test(id)) return "\0leer-url"; return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return id === "\0leer-url" || /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const MESSEN = () => ({ doc: [document.documentElement.scrollWidth, window.innerWidth],
  raus: [...document.querySelectorAll("#wurzel *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest(".mx-sheet:not(.on)") && (r.right > window.innerWidth + 0.5 || r.left < -0.5); }).map((e) => String(e.className || e.tagName).slice(0, 50)) });
const URLAUB_SATZ = "Stand aus der Urlaubs-Verwaltung, nicht neu berechnet.";

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("M9 (02.12) · Stundenkonto erklärt — Chromium 320 / 1280, clair / sombre", () => {
  for (const breite of [320, 1280]) for (const dunkel of [false, true]) for (const an of [false, true]) {
    it(`${breite} px, ${dunkel ? "sombre" : "clair"}, clé ${an ? "AN" : "AUS"}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await c.seite(skript, { breite, hoehe: 900, css });
      await page.evaluate((x) => window.__zeigen(x), { an, dunkel });
      await page.getByText("Urlaub & Stundenkonto").first().waitFor({ timeout: 20000 });
      await page.waitForTimeout(500);
      const karte = await page.evaluate(() => { const h3 = [...document.querySelectorAll("h3")].find((x) => x.textContent === "Urlaub & Stundenkonto"); return h3.closest("section").innerText; });
      const link = page.locator('[data-anker="ma-stunden-konto-wochen"]');
      const iU = karte.indexOf(URLAUB_SATZ), iK = karte.indexOf("Stundenkonto ·");
      expect(iU).toBeGreaterThan(-1); expect(iK).toBeGreaterThan(-1);
      if (!an) {
        expect(await link.count()).toBe(0);
        expect(karte).not.toContain("Gerechnet");
        expect(iU, "AUS : la phrase Urlaub reste sous le Stundenkonto").toBeGreaterThan(iK);
      } else {
        expect(iU, "AN : la phrase Urlaub avant le Stundenkonto").toBeLessThan(iK);
        expect(karte).toContain("Gerechnet: 3 Wochen mit Einsatz × 40 h = Soll 120:00 h · geleistet 88:00 h · Gutschrift 0:00 h. Noch nicht gezählt: 8:00 h (wartet auf Prüfung) · 1 Tag ohne Ist-Zeit.");
        expect(karte).toContain("−32:00 h");
        const box = await link.boundingBox();
        const ziel = await link.evaluate((el) => { const r = el.getBoundingClientRect(); const a = getComputedStyle(el, "::after"); const ah = a.content && a.content !== "none" ? parseFloat(a.height) || 0 : 0; return Math.max(r.height, ah); });
        expect(ziel, "cible du lien ≥ 44 px").toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThan(0); expect(box.height, "boîte du lien elle-même ≥ 44 px").toBeGreaterThanOrEqual(44);
        await link.click();
        const liste = page.locator('[data-anker="ma-stunden-konto-wochenliste"]');
        await liste.waitFor({ timeout: 5000 });
        await page.waitForTimeout(400);
        const zeilen = await liste.locator('[data-testid="stundenkonto-woche"]').allInnerTexts();
        const montage = await page.evaluate(() => window.__montage);
        expect(zeilen.length).toBe(3);
        const flach = zeilen.map((z) => z.replace(/\s+/g, " ").trim());
        expect(flach[0]).toBe(`Mo. ${montage[0]} Soll 40:00 h · Ist 40:00 h +0:00 h`);
        expect(flach[1]).toBe(`Mo. ${montage[1]} Soll 40:00 h · Ist 40:00 h +0:00 h`);
        expect(flach[2]).toBe(`Mo. ${montage[2]} Soll 40:00 h · Ist 8:00 h · wartet auf Prüfung 8:00 h −32:00 h`);
        const fuss = (await liste.innerText()).replace(/\s+/g, " ");
        expect(fuss).toContain("Summe der Wochen −32:00 h");
        expect(fuss).toContain("Gutschrift (Urlaub/Krank/Feiertag) +0:00 h");
        expect(fuss).toMatch(/Stundenkonto · seit \d\d\.\d\d\.\d\d −32:00 h/);
      }
      const m = await page.evaluate(MESSEN);
      expect(m.doc[0], "pas de défilement horizontal").toBeLessThanOrEqual(m.doc[1]);
      expect(m.raus, "rien ne sort de l'écran").toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 90000);
  }
});
