#!/usr/bin/env node
// druck.mjs --json f.json [--profil X] : chaque vue en média « print » (page.emulateMedia), fenêtre 1280 × 800, thème clair puis sombre posé
// (le print doit ramener le papier blanc). Mesure : débordement horizontal, contraste, texte coupé. Local seulement.
import fs from "node:fs";
import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
import { messen } from "./balayage.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const B = "http://127.0.0.1:5195", PROFIL = arg("profil", "Administrator");
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const page = await (await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin" })).newPage();
await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
await page.goto(B + "/?dev=dispo"); const b = page.getByRole("button").filter({ hasText: new RegExp("^" + PROFIL) }).first(); await b.waitFor({ timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached" }); await page.waitForTimeout(1500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; } .toast, .toasts { display: none !important; }" });
const views = await page.evaluate(() => [...document.querySelectorAll("[data-anker^='menue-eintrag-']")].map((e) => e.dataset.view));
const aus = [];
for (const v of views) {
  await page.emulateMedia({ media: "screen" });
  const ok = await page.evaluate((v) => { const e = document.querySelector(`[data-anker='menue-eintrag-${v}']`); if (e) e.click(); return !!e; }, v); if (!ok) continue; await page.waitForTimeout(1400);
  await page.emulateMedia({ media: "print" }); await page.waitForTimeout(300);
  const z = { wo: "print › " + v };
  for (const t of ["light", "dark"]) { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(200); z[t] = await page.evaluate(messen); }
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  const n = (m) => `q=${m.querscroll} k=${m.kontrast.length} s=${m.schnitt.length}`; console.log(`  ${z.wo.padEnd(30)} clair ${n(z.light)} | sombre posé ${n(z.dark)}`); aus.push(z);
}
await br.close(); fs.writeFileSync(arg("json"), JSON.stringify({ profil: PROFIL, aus }, null, 1));
