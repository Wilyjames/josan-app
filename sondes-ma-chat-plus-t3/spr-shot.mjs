import { chromium } from "playwright";
const b = await chromium.launch();
for (const [w, h, base] of [[375, 667, process.argv[2]], [1440, 900, process.argv[2]], [375, 667, process.argv[4]], [1440, 900, process.argv[4]]]) {
const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage();
await p.goto(base + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1500);
await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(6000);
const row = p.locator(".chat-send-row").first(); await row.scrollIntoViewIfNeeded();
const tag = (base === process.argv[2] ? "t3" : "prod") + "-" + w;
console.log(tag, await row.evaluate((r) => [...r.children].filter((e) => e.offsetWidth).map((e) => { const b = e.getBoundingClientRect(); return (e.getAttribute("data-anker") || e.className).slice(0, 18) + "[" + Math.round(b.left) + "-" + Math.round(b.right) + "] sw=" + e.scrollWidth; }).join("  ")));
await row.screenshot({ path: `${process.argv[3]}/rangee-${tag}.png` }); await p.context().close(); }
await b.close();
