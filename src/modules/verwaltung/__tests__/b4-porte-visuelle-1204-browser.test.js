// ============================================================
//  04.12.2026 · M40-BV2 — PORTE VISUELLE du lot B4 (personal-rechte), ordre de la propriétaire
//  (travail/M10/PORTE-VISUELLE-1204.md). Écrans que le lot touche : Plansperre je Funktion (#2 retour d'écriture, #3
//  compte), Personalakte → Dokumente (#1 changement de personne), Urlaub — Änderung beantragt (#4 double clic).
//  Les deux clés du lot (rechte:rt_wieder_lesen_1204, verwaltung:nicht_planbar_rueckzug_1204) n'ont pas d'écran : elles
//  sont AN dans la carte de la scène. Chromium, vraie feuille de l'app, carte des clés de PROD, 390 et 1280, clair et
//  sombre, DONNÉES INVENTÉES, réseau bloqué hors 127.0.0.1.
//  Bornes : 0 erreur JS, 0 débordement horizontal de page, case à cocher sur la ligne de son libellé, au plus 2 graisses
//  de TEXTE par carte (.sec ; graisse des boutons mesurée à part, CSS commun), le toast reste dans la fenêtre. Captures : $B4_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/verwaltung/__tests__/browser-b4/porte-visuelle.html";
const BILDER = process.env.B4_BILDER || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async (s, breite, dark) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.__fehler = []; page.on("pageerror", (e) => page.__fehler.push(e.message));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?s=${s}&dark=${dark ? 1 : 0}${s === "plansperre" ? "&offline=1" : ""}`, { timeout: 120000 });
  await page.waitForFunction(() => window.__bereit === true);
  await page.waitForTimeout(200);
  if (s === "plansperre") {   // poste hors ligne : une case réglée → le retour d'écriture (#2)
    await page.locator('[data-testid="plansperre-stufe-t-unterw"]').click();
    await page.getByRole("option", { name: "Hinweis" }).first().click();
  }
  if (s === "dokumente") {   // ✎ sur la pièce de la 1re personne, puis la 3e personne (#1)
    await page.locator('[data-anker="verwaltung.dokument"] button', { hasText: "✎" }).first().click();
    await page.waitForSelector('[data-anker="verwaltung.dokument-form"]');
    await page.click("[data-wahl='ma-c']");
  }
  await page.waitForTimeout(400);
  return page;
};
const messen = () => {
  const d = document.documentElement; const m = document.querySelector("main") || document.body;
  const sichtbar = (e) => e.offsetParent !== null || getComputedStyle(e).position === "fixed";
  const mitText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  // Graisses du TEXTE de la carte (titres, lignes, méta, puces). Les boutons sont les 3 variantes du design system, dont la
  // graisse vient du CSS commun (intouchable : .btn 800, .btn-ghost 600) — mesurées à part (knoepfe), non bornées ici.
  const imKnopf = (e) => !!e.closest("button");
  const karten = [...m.querySelectorAll(".sec")].filter(sichtbar).map((k) => [...new Set([...k.querySelectorAll("*")].filter((e) => sichtbar(e) && mitText(e) && !imKnopf(e)).map((e) => getComputedStyle(e).fontWeight))].sort());
  const knoepfe = [...new Set([...m.querySelectorAll(".sec button")].filter(sichtbar).map((e) => getComputedStyle(e).fontWeight))].sort();
  const kaesten = [...m.querySelectorAll("input[type=checkbox]")].filter(sichtbar).map((c) => { const l = c.closest("label") || (c.id && document.querySelector(`label[for='${c.id}']`)); if (!l) return null;
    const rc = c.getBoundingClientRect(); const t = [...l.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!t) return null; const rg = document.createRange(); rg.selectNodeContents(t); const rt = rg.getBoundingClientRect();
    return Math.abs((rc.top + rc.bottom) / 2 - (rt.top + rt.bottom) / 2) < rt.height; }).filter((x) => x !== null);
  const toasts = [...document.querySelectorAll(".toast")].map((t) => { const r = t.getBoundingClientRect(); return { text: t.textContent, typ: t.dataset.typ, drin: r.left >= 0 && r.right <= innerWidth + 0.5 }; });
  return { scroll: d.scrollWidth - d.clientWidth, karten, knoepfe, kaestenNebenLabel: kaesten.every(Boolean), toasts, text: m.innerText.slice(0, 400) };
};
const SZENEN = ["plansperre", "dokumente", "urlaub"];
const BERICHT = [];

describe("B4 · porte visuelle — écrans du lot sous la carte de prod", () => {
  for (const s of SZENEN) it(`${s} : 390/1280 × clair/sombre — 0 erreur, 0 débordement, cases sur leur ligne, ≤ 2 graisses par carte`, async () => {
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const page = await oeffnen(s, breite, dark);
      const m = await page.evaluate(messen);
      BERICHT.push({ s, breite, dark, scroll: m.scroll, gewichte: m.karten.map((g) => g.join("/")), knoepfe: m.knoepfe.join("/"), toasts: m.toasts });
      if (BILDER) await page.screenshot({ path: path.join(BILDER, `${s}-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: true });
      expect.soft(page.__fehler, `${s} ${breite} ${dark}`).toEqual([]);
      expect.soft(m.text.length, `${s} : la scène rend quelque chose`).toBeGreaterThan(10);
      expect.soft(m.scroll, `${s} ${breite} ${dark} : débordement horizontal`).toBeLessThanOrEqual(0);
      expect.soft(m.kaestenNebenLabel, `${s} ${breite} : case à cocher hors de la ligne de son libellé`).toBe(true);
      for (const g of m.karten) expect.soft(g.length, `${s} ${breite} ${dark} : graisses ${g.join("/")}`).toBeLessThanOrEqual(2);
      for (const t of m.toasts) expect.soft(t.drin, `${s} ${breite} : toast hors de la fenêtre`).toBe(true);
      if (s === "plansperre") expect.soft(m.toasts.map((t) => t.typ), "hors ligne : l'avis ⚠ de la file, pas « ✓ »").toEqual(["warn"]);
      if (s === "dokumente") expect.soft(await page.locator('[data-anker="verwaltung.dokument-form"]').count(), "formulaire de la personne précédente fermé").toBe(0);
      await page.close();
    }
  }, 300000);
  it("mesures écrites (graisses par carte)", () => { if (BILDER) fs.writeFileSync(path.join(BILDER, "messung.json"), JSON.stringify(BERICHT, null, 1)); expect(BERICHT.length).toBe(SZENEN.length * 4); });
});
