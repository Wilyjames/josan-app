import { chromium } from "playwright";
import fs from "node:fs";
const [AUS, MK] = process.argv.slice(2); const M = JSON.parse(fs.readFileSync(MK, "utf8")); const b = await chromium.launch();
for (const [w, h] of [[320, 568], [375, 667]]) {
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
await p.goto("http://127.0.0.1:5330/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 90000 }); await p.waitForTimeout(1500);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1200);
await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
await p.evaluate((M) => { const mine = document.querySelector("[data-anker^='ma-chat.nachricht.']"); const bub = mine.closest(".bub");
  M.forEach((html, i) => { const n = document.createElement("div"); n.id = "zz" + i; n.className = bub.className.replace(/\bme\b/g, ""); n.innerHTML = html + '<div class="bub-t">Morgen 6 Uhr am Tor 3?</div>'; bub.parentElement.insertBefore(n, bub); }); }, M);
const info = await p.evaluate(() => { const e = document.querySelector("#zz0 .csk-ini"); const cs = getComputedStyle(e); const b = e.getBoundingClientRect(); return { rect: [b.left, b.top, b.width, b.height].map(Math.round), display: cs.display, vis: cs.visibility, op: cs.opacity, bg: cs.backgroundColor, h: e.offsetHeight }; });
console.log(w, JSON.stringify(info));
await p.locator("#zz0").scrollIntoViewIfNeeded(); await p.locator("#zz0").screenshot({ path: `${AUS}/zoom-b-${w}-bulle0.png` }); await p.locator("#zz1").screenshot({ path: `${AUS}/zoom-b-${w}-bulle1.png` });
await p.context().close(); }
await b.close();
