import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const out = {};
for (const sens of ["online→offline", "offline→online"]) {
  const ctx = await b.newContext(); const p = await ctx.newPage(); const logs = [];
  p.on("console", (m) => { if (m.type() === "error") logs.push(m.text().slice(0, 200)); });
  p.on("pageerror", (e) => logs.push("pageerror " + e.message.slice(0, 200)));
  await ctx.route("**/*", (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.request().url()) ? r.continue() : r.abort()));
  if (sens.startsWith("offline")) await p.addInitScript(() => { Object.defineProperty(navigator, "onLine", { get: () => window.__on === true, configurable: true }); });
  await p.goto("http://127.0.0.1:5199/zz-harness.html", { waitUntil: "load", timeout: 120000 });
  await p.waitForFunction(() => window.__gerendert === true, null, { timeout: 120000 }); await p.waitForTimeout(1500);
  const avant = await p.evaluate(() => ({ log: (window.__log||[]).slice(),  err: document.getElementById("err")?.textContent || null, html: document.getElementById("r").innerHTML.length }));
  if (sens.startsWith("online")) await ctx.setOffline(true);
  else await p.evaluate(() => { window.__on = true; window.dispatchEvent(new Event("online")); });
  await p.waitForTimeout(2500);
  const apres = await p.evaluate(() => ({ log: (window.__log||[]).slice(-3),  err: document.getElementById("err")?.textContent || null, html: document.getElementById("r").innerHTML.length }));
  out[sens] = { avant, apres, onl: await p.evaluate(() => navigator.onLine), logs: logs.slice(0, 6) };
  await ctx.close();
}
console.log(JSON.stringify(out, null, 1)); await b.close();
