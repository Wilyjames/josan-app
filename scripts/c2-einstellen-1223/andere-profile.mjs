// C2-EINSTELLEN K1 — la vraie cloche dans un vrai navigateur (scène andere-profile.html, données inventées). Usage : node scripts/c2-einstellen-1223/andere-profile.mjs <dossier d'images>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
import process from "node:process";
const OUT = path.resolve(process.argv[2] || "."); fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ configFile: path.resolve("vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}/src/modules/notifications/__tests__/browser/andere-profile.html`;
const browser = await chromium.launch();
let n = 0; const ok = (b, m) => { assert.ok(b, m); n++; };
try {
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const q of ["", "&dark=1", "&alt=1"]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    await page.goto(`${basis}?x=1${q}`);
    await page.waitForFunction(() => document.querySelector(".nbell-badge")?.textContent === "10");
    await page.click(".nbell"); await page.click('.nc-ap-g[data-profil="fuhrpark"] .nc-ap-auf');
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => {
      const p = document.querySelector(".nbell-panel").getBoundingClientRect(), a = document.querySelector(".nc-ap"), b = document.querySelector(".nc-body").getBoundingClientRect();
      return { innen: p.left >= 0 && p.right <= innerWidth && p.bottom <= innerHeight + 1, quer: a.scrollWidth <= a.clientWidth + 1, eigene: b.height, zeilen: document.querySelectorAll(".nc-ap-m").length, erste: document.querySelector(".nc-ap-m b").textContent, ziele: [...document.querySelectorAll(".nc-ap button")].every((x) => x.getBoundingClientRect().height >= 40 || x.className === "linkbtn") };
    });
    await page.screenshot({ path: `${OUT}/k1-${w}${q.replace("&", "-").replace("=1", "")}.png` });
    ok(m.innen, `${w}${q} : panneau hors de l'écran`); ok(m.quer, `${w}${q} : la section déborde`); ok(m.eigene > 120, `${w}${q} : la liste du profil actif n'a que ${m.eigene} px`);
    ok(m.zeilen === 5 && m.erste === "TÜV abgelaufen", "cinq d'abord, la plus urgente en tête"); ok(m.ziele, "cibles trop petites");
    await page.click('.nc-ap-m:has-text("XX-AB 102")'); await page.waitForFunction(() => document.querySelector("[data-aktiv]").dataset.aktiv === "fuhrpark");
    await page.waitForFunction(() => document.querySelector(".nbell-badge")?.textContent === "9");
    assert.deepEqual(await page.evaluate(() => window.__gesten), [["gelesen", "fuhrpark", "f2"], ["wechsel", "fuhrpark", "f2"]]); n++;
    await page.waitForTimeout(300);
    ok(await page.evaluate(() => !document.querySelector(".nbell-ruf")), "changer de profil n'est pas une arrivée");
    await page.click(".nbell"); await page.click('.nc-ap-g[data-profil="kraftstoff"] .nc-akt');
    await page.waitForFunction(() => document.querySelector("[data-aktiv]").dataset.aktiv === "kraftstoff"); n++;
    ok(!fehler.length, fehler.join("\n")); await page.close();
  }
  const aus = await browser.newPage(); await aus.goto(`${basis}?aus=1`); await aus.waitForSelector(".nbell-badge"); await aus.waitForTimeout(500);
  ok(await aus.evaluate(() => document.querySelector(".nbell-badge").textContent) === "2", "clé AUS : la pastille d'hier");
  await aus.click(".nbell"); ok(await aus.evaluate(() => !document.querySelector(".nc-ap")), "clé AUS : rien dans le panneau");
  console.log(`K1 : ${n} contrôles verts`);
} finally { await browser.close(); await server.close(); }
