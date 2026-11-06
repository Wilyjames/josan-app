import { chromium } from "/home/user/josan-app/node_modules/playwright/index.mjs";
const BASE = process.argv[2]; const MODE = process.argv[3] || "set"; const b = await chromium.launch(); const ctx = await b.newContext(); const p = await ctx.newPage(); const L = [];
await ctx.route("**/*", (r) => (/^https?:\/\/(127\.0\.0\.1|localhost)/.test(r.request().url()) ? r.continue() : r.abort()));
p.on("console", (m) => L.push(m.type() + " " + m.text().slice(0, 200))); p.on("pageerror", (e) => L.push("PAGEERR " + e.message.slice(0, 200)));
await p.addInitScript(() => { Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }); });
await p.goto(BASE + "/zz-harness.html", { waitUntil: "load" }); await p.waitForTimeout(2500); await ctx.setOffline(true);
await p.getByRole("button", { name: "Meine Version als Datei sichern" }).first().click(); await p.waitForTimeout(800); const dl = await p.evaluate(() => window.__dl);
await p.evaluate((MODE) => { window.__stack = [];
  if (MODE === "set") { const h = Set.prototype.has; Set.prototype.has = function (v) { if (v === "kollision" && window.__stack.length === 0) { window.__stack.push(new Error().stack.split("\n").slice(1, 6).join(" / ")); throw new Error("panne forcée"); } return h.call(this, v); }; }
  if (MODE === "korb") { const s = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { window.__stack.push("setItem " + k); throw new DOMException("quota", "QuotaExceededError"); }; }
}, MODE);
await p.locator("textarea, input[type=text]").last().fill("sonde T8");
await p.getByRole("dialog").getByRole("button", { name: "Version des Kollegen behalten" }).click();
const snap = []; for (const t of [100, 400, 1000, 2500]) { await p.waitForTimeout(t); snap.push(await p.evaluate(() => { const t = document.body.innerText; return { nichts: t.includes("Nichts wurde verworfen"), satz: (t.match(/(Deine Version ist als Datei gesichert — nichts wurde verworfen|Deine Version ist als Datei gesichert[^\n]*|Nichts wurde verworfen|Eingabe verworfen[^\n]*|Verlauf nicht[^\n]*|Kein Platz[^\n]*|Datei konnte[^\n]*)/) || [null])[0], dialog: !!document.querySelector("[role=dialog]"), file: (localStorage.getItem("ausstand:schreiben")||"").includes("state:t7") }; })); }
console.log(JSON.stringify({ dl, snap, stack: await p.evaluate(() => window.__stack), L: L.filter((x) => !/Supabase|storage était/.test(x)).slice(0, 8) }, null, 1)); await b.close();
