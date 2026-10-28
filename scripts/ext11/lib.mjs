// EXT-11 — le navigateur de la sonde : Chromium du conteneur, 390×844 tactile,
// le réseau vers Supabase/Cloudflare coupé avant de partir.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ICI = dirname(fileURLToPath(import.meta.url));
export const warte = (ms) => new Promise((r) => setTimeout(r, ms));
export const demoMid = process.env.EXT11_MID || (() => { const m = readFileSync(resolve(ICI, "../../src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; })();

export async function telefon() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--headless", "--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const abgefangen = [];
  await ctx.route(/supabase\.(co|in)|workers\.dev|josan-cockpit\.de/, (r) => { abgefangen.push(r.request().url()); return r.abort(); });
  return { browser, ctx, abgefangen };
}

export async function maOeffnen(ctx, base) {
  const page = await ctx.newPage();
  await page.goto(`${base}/?dev=ma&mid=${encodeURIComponent(demoMid)}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector('[data-anker="ma-tab-heute"]', { timeout: 120000 });
  await warte(2500);
  return page;
}
