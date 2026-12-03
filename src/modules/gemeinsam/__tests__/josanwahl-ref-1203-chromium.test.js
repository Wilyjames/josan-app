// ============================================================
//  M13 (03.12.2026, revue M3 de 17939f96f5) — JosanWahl ET UN `ref` DE L'APPELANT.
//  Sous React 19, `ref` arrive en prop. Il tombait dans `...reste`, posé APRÈS ref={knopf} sur le bouton : le ref de
//  l'appelant gagnait, `knopf` restait null — le clic à côté ne fermait plus la feuille, la feuille n'était pas
//  mesurée, le focus ne revenait pas au bouton. Premier appelant : GespraechTermin2Dialog (ref={ersterRef}, focus).
//  Prouvé dans Chromium sur la scène josanwahl-ref-buehne.jsx (vite build, 127.0.0.1, tout autre réseau coupé) :
//  ref objet, ref fonction, et sans ref (témoin : le comportement d'hier).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
let server, browser, basis;

beforeAll(async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "jw-ref-"));
  const HTML = `.jw-ref-${process.pid}-${path.basename(out)}.html`;
  const html = path.join(ICI, HTML);
  try {
    fs.writeFileSync(html, '<!doctype html><html data-theme="light"><head><meta charset="utf-8"></head><body><div id="root"></div><script type="module" src="./josanwahl-ref-buehne.jsx"></script></body></html>');
    const { build } = await import("vite");
    const react = (await import("@vitejs/plugin-react")).default;
    await build({ configFile: false, root: ICI, base: "./", logLevel: "error", plugins: [react()],
      build: { outDir: out, emptyOutDir: true, chunkSizeWarningLimit: 1e9, rollupOptions: { input: html } } });
  } finally { try { fs.rmSync(html); } catch { /* déjà parti */ } }
  server = http.createServer((q, r) => {
    let f = path.join(out, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!f.startsWith(out) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(out, HTML);
    r.writeHead(200, { "content-type": f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : "text/html" });
    r.end(fs.readFileSync(f));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  basis = `http://127.0.0.1:${server.address().port}/`;
  const { chromium } = await import("playwright");
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) server.close(); });

async function seite() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(basis) ? r.continue() : r.abort()));
  const p = await ctx.newPage();
  const fehler = [];
  p.on("pageerror", (e) => fehler.push(String(e)));
  await p.goto(basis);
  await p.waitForSelector('.jw-knopf[data-t="ohne"]');
  return { p, fehler };
}
const offen = (p, t) => p.getAttribute(`.jw-knopf[data-t="${t}"]`, "aria-expanded");

describe("JosanWahl : un ref de l'appelant ne prend plus la place du bouton interne", () => {
  it("le ref objet et le ref fonction reçoivent le BOUTON", async () => {
    const { p, fehler } = await seite();
    expect(await p.evaluate(() => window.__objRef.current && window.__objRef.current.matches('.jw-knopf[data-t="obj"]'))).toBe(true);
    expect(await p.evaluate(() => window.__fnRef.filter(Boolean).every((e) => e.matches('.jw-knopf[data-t="fn"]')) && window.__fnRef.some(Boolean))).toBe(true);
    expect(fehler).toEqual([]);
    await p.context().close();
  }, 60000);

  for (const t of ["obj", "fn", "ohne"]) {
    it(`${t} : le clic à côté ferme la feuille`, async () => {
      const { p } = await seite();
      await p.click(`.jw-knopf[data-t="${t}"]`);
      expect(await offen(p, t)).toBe("true");
      await p.mouse.click(5, 880);   // loin du bouton et de la feuille
      expect(await offen(p, t)).toBe("false");
      await p.context().close();
    }, 60000);

    it(`${t} : choisir une ligne ferme la feuille, rend la valeur et le focus au bouton`, async () => {
      const { p } = await seite();
      await p.click(`.jw-knopf[data-t="${t}"]`);
      await p.getByRole("option", { name: "Gamma" }).click();
      expect(await offen(p, t)).toBe("false");
      expect(await p.textContent(`.jw-knopf[data-t="${t}"] .jw-wert`)).toBe("Gamma");
      expect(await p.evaluate((x) => document.activeElement && document.activeElement.matches(`.jw-knopf[data-t="${x}"]`), t)).toBe(true);
      await p.context().close();
    }, 60000);
  }
});
