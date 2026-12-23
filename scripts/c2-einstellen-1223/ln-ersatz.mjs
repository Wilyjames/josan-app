// C2-EINSTELLEN W10 — l'onglet « Absender » dans un vrai navigateur (données inventées). Usage : node scripts/c2-einstellen-1223/ln-ersatz.mjs <dossier d'images>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
import process from "node:process";
const OUT = path.resolve(process.argv[2] || "."); fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ configFile: path.resolve("vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}/src/modules/projekte/__tests__/browser/projekt-detail-lnversand.html`;
const browser = await chromium.launch();
let n = 0; const ok = (b, m) => { assert.ok(b, m); n++; };
try {
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const q of ["ersatz=1&theme=light", "ersatz=1&theme=dark", "theme=light"]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    await page.goto(`${basis}?${q}`);
    await page.locator("section.zentrale .zentrale-glied").filter({ hasText: "LN-Versand" }).first().click({ timeout: 90000 });
    await page.waitForSelector(".lnv .lnv-liste");
    const m = await page.evaluate(() => { const l = document.querySelector(".lnv"), e = l.querySelector('[data-anker="ln-versand.ersatz"]');
      return { satz: e && e.textContent, chips: [...l.querySelectorAll(".lnv-chip")].map((c) => c.textContent), quer: l.scrollWidth <= l.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth }; });
    if (q.startsWith("ersatz")) { ok(m.satz === "Die zuständige Adresse ist heute abwesend. Es sendet das LN-Management: ln.management@example.com", m.satz); ok(m.chips.includes("heute abwesend") && m.chips.includes("LN-Management"), m.chips.join()); }
    else ok(!m.satz && !m.chips.includes("heute abwesend"), "clé AUS : l'écran d'hier");
    ok(m.quer, `${w} ${q} : débordement`); ok(!fehler.length, fehler.join("\n"));
    await page.locator(".lnv").first().screenshot({ path: `${OUT}/w10-${w}-${q.replace(/[^a-z]/g, "")}.png` });
    await page.close();
  }
  console.log(`W10 : ${n} contrôles verts`);
} finally { await browser.close(); await server.close(); }
