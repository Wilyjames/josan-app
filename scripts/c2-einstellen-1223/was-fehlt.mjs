// C2-EINSTELLEN 8 — « Einstellungen: was fehlt » dans un vrai navigateur (données inventées). Usage : node scripts/c2-einstellen-1223/was-fehlt.mjs <dossier d'images>
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
import process from "node:process";
const OUT = path.resolve(process.argv[2] || "."); fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ configFile: path.resolve("vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}/src/modules/standardwerte/__tests__/browser/was-fehlt.html`;
const browser = await chromium.launch();
let n = 0; const ok = (b, m) => { assert.ok(b, m); n++; };
try {
  for (const [w, h] of [[1440, 900], [390, 844]]) for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
    await page.goto(`${basis}?theme=${theme}`);
    const stand = (k) => page.locator(`[data-key="${k}"]`).getAttribute("data-stand", { timeout: 60000 });
    await page.waitForSelector('[data-key="mailAbsender"], [data-key="mail"]', { timeout: 90000 });
    ok(await stand("mail") === "ungelesen", "source en panne : Nicht gelesen");
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${w} : débordement`);
    ok(await page.evaluate(() => [...document.querySelectorAll(".kf-item button")].every((b) => b.getBoundingClientRect().height >= 24)), "boutons trop petits");
    await page.screenshot({ path: `${OUT}/wf-${w}-${theme}.png`, fullPage: true });
    ok((await Promise.all(["betten", "vertrag", "nachweise", "tuev"].map(stand))).every((x) => x === "fehlt"), "données de base absentes");
    const nw = page.locator('[data-key="nachweise"]'); await nw.locator("summary").click(); ok(/Test Eins/.test(await nw.textContent()) && /Trägt ein: Verwaltung/.test(await nw.textContent()), "liste et profil");
    // téléphone : faux refusé, juste enregistré
    const tel = page.getByLabel("Telefon der Geschäftsführung"), zt = page.locator('[data-key="chefTel"]');
    await tel.fill("abc"); ok(await zt.getByRole("button", { name: "Speichern" }).isDisabled(), "saisie fausse");
    await tel.fill("+49 170 0000000"); await zt.getByRole("button", { name: "Speichern" }).click(); await zt.waitFor({ state: "detached" }); n++;
    // valeur standard : remplacer, puis remettre
    const nacht = page.locator('[data-key="sw:nacht"]'); await nacht.getByRole("button", { name: "Eigenen Wert eintragen" }).click();
    await nacht.locator("input").fill("42,50"); await nacht.getByRole("button", { name: "Speichern" }).click(); await nacht.waitFor({ state: "detached" });
    await page.getByRole("button", { name: /in Ordnung anzeigen/ }).click(); ok(/42,50/.test(await nacht.textContent()), "valeur propre");
    await nacht.getByRole("button", { name: "Standard übernehmen" }).click(); await page.waitForSelector('[data-key="sw:nacht"][data-stand="standard"]'); n++;
    // un autre écran
    await page.locator('[data-key="matPreis"]').getByRole("button").click(); ok((await page.evaluate(() => window.ziele)).join() === "material", "ouvre Material");
    ok(!fehler.length, fehler.join("\n")); await page.close();
  }
  console.log(`was fehlt : ${n} contrôles verts`);
} finally { await browser.close(); await server.close(); }
