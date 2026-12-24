// ============================================================
//  T45.3 · P60 (b) client — R9 VISUEL LOCAL, 390 et 1280 px, clé AUS et AN.
//  Le VRAI écran Stunden (profil MA, maDesign2), assemblé et posé dans Chromium, mode démo (MEM),
//  monde « palette » des bancs mq2 (MA-13), feuille réelle (styles.js + MQ2_CSS posée par l'écran).
//  state:buero planté : deux jours CONFIRMÉS de MA-13, un jour non confirmé, un jour d'un collègue.
//   AUS : aucun bloc « Bestätigte Bürotage » (l'écran d'aujourd'hui) ;
//   AN  : le bloc montre SES deux dates confirmées, rien d'autre ; 0 erreur de page ; rien hors écran.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../styles.js";
import { chromiumOeffnen, einSkript } from "../mod-gemeinsam-1111/_chromium.js"; import { dynStatisch } from "../mod-gemeinsam-1111/_dynStatisch.js";   // rouges-1202 : rolldown 1.1.x, voir le fichier import { dynStatisch } from "../mod-gemeinsam-1111/_dynStatisch.js";   // rouges-1202 : rolldown 1.1.x, voir le fichier

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".t45p60-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3c : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [...zusatz, dynStatisch(), { name: "leer", resolveId(id) { return /[?&]url(&|$)/.test(id) ? "\0leer-url" : null; }, load(id) { return id === "\0leer-url" || /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "src/data/queryClient.js";
import { setDemo, sSet } from "src/lib/storage.js";
import { buerotageAnzeigeSetzen } from "src/lib/buerotageAnzeige.js";
import { Stunden } from "src/modules/maDesign2/stunden/Stunden.jsx";
import { stundenPalette } from "src/modules/maDesign2/seedPalette.stunden.js";
window.__zeigen = async (an) => {
  setDemo(true); buerotageAnzeigeSetzen(an);
  const w = stundenPalette(); const id = w.mitarbeiter.id;
  await sSet("state:buero", [
    { id: "b1", maId: id, datum: "2026-11-03", geprueft: true, stunden: 8, projekt: "P-GEHEIM" },
    { id: "b2", maId: id, datum: "2026-11-05", geprueft: true, stunden: 4 },
    { id: "b3", maId: id, datum: "2026-11-06", geprueft: false, stunden: 8 },
    { id: "b4", maId: "kollege-x", datum: "2026-11-04", geprueft: true, stunden: 8 },
  ]);
  const root = createRoot(document.getElementById("wurzel"));
  root.render(h(QueryClientProvider, { client: queryClient }, h("div", { className: "maapp" },
    h(Stunden, { data: { weeks: w.weeks, stammdaten: { mitarbeiter: [w.mitarbeiter] } }, name: w.mitarbeiter.name, befund: null, onUrlaub: () => {} }))));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("T45.3 · R9 visuel local : le bloc Bürotage du profil MA", () => {
  for (const breite of [390, 1280]) {
    for (const an of [false, true]) {
      it(`${breite} px, clé ${an ? "AN" : "AUS"}`, async (ctx) => {
        if (!c.browser) return ctx.skip(c.grund);
        const page = await c.seite(skript, { breite, hoehe: 900, css });
        await page.evaluate((x) => window.__zeigen(x), an);
        await page.getByText("Urlaub & Stundenkonto").first().waitFor({ timeout: 20000 });
        await page.waitForTimeout(800);
        const block = page.locator('[data-anker="ma-stunden-buerotage"]');
        expect(await block.count()).toBe(an ? 1 : 0);
        if (an) {
          const t = await block.innerText();
          expect(t).toContain("05.11.2026"); expect(t).toContain("03.11.2026");
          expect(t, "jour non confirmé").not.toContain("06.11.2026");
          expect(t, "jour du collègue").not.toContain("04.11.2026");
          expect(t, "date seule").not.toMatch(/P-GEHEIM|\b8 h|4 h/);
          expect(t.indexOf("05.11.2026"), "le plus récent d'abord").toBeLessThan(t.indexOf("03.11.2026"));
        }
        const m = await page.evaluate(() => ({ doc: [document.documentElement.scrollWidth, window.innerWidth],
          raus: [...document.querySelectorAll("#wurzel *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > window.innerWidth + 0.5 || r.left < -0.5); }).map((e) => String(e.className || e.tagName).slice(0, 50)) }));
        expect(m.doc[0]).toBeLessThanOrEqual(m.doc[1]);
        expect(m.raus, "rien ne sort de l'écran").toEqual([]);
        expect(page.fehler).toEqual([]);
        await page.context().close();
      }, 90000);
    }
  }
});
