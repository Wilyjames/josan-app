import { chromium } from "playwright";
import { karte } from "./karte.mjs";
const PAIE = /lohn|gehalt|abrechnung|abwesen|urlaub|krank|zeitkonto|stunden|minijob|vorschuss|kosten|abschluss|personal_?akte/i;
const [prof, url] = [process.argv[2] || "Administrator", process.argv[3] || "?dev=dispo"];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
await ctx.route(/.*/, (r) => r.request().url().startsWith("http://127.0.0.1:5199/") ? r.continue() : r.abort());
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
await p.goto("http://127.0.0.1:5199/" + url, { waitUntil: "networkidle", timeout: 120000 });
await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, karte());
if (prof !== "-") await p.getByText(prof, { exact: true }).first().click();
await p.waitForTimeout(4000);
const views = await p.$$eval("[data-view]", (es) => [...new Map(es.map((e) => [e.dataset.view, (e.getAttribute("aria-label") || e.innerText || "").trim()])).entries()]);
const out = [];
for (const [v, l] of views) {
  if (PAIE.test(v) || PAIE.test(l)) { out.push(`${v} (${l}) : übersprungen`); continue; }
  await p.evaluate((v) => document.querySelector(`[data-view="${v}"]`)?.click(), v);
  await p.waitForTimeout(1800);
  const n = await p.evaluate(() => ({ neu: document.querySelectorAll("[data-v2-neu]").length, v2: document.querySelectorAll("[class^=v2],[class*=' v2']").length, ps: document.querySelectorAll("[class*=ps1215]").length }));
  if (n.neu || n.v2 || n.ps) out.push(`${v} (${l}) : neu=${n.neu} v2=${n.v2} ps=${n.ps}`);
}
console.log(out.join("\n")); console.log("views", views.length, "errs", errs.length, errs.slice(0, 3).join(" | ").slice(0, 300));
await b.close();
