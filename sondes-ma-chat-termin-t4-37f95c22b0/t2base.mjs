import { chromium } from "playwright";
const b = await chromium.launch();
for (const PORT of [5382, 5381]) for (const [w, h] of [[320, 568], [390, 844], [414, 896]]) {
const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
await p.goto(`http://127.0.0.1:${PORT}/ma/chat?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1200);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1000);
await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
await p.locator("[data-anker^='ma-chat.fil.']").last().evaluate((e) => e.click()); await p.waitForTimeout(2000);
await p.evaluate(() => window.scrollTo({ top: 1e6, behavior: "instant" })); await p.waitForTimeout(400);
const r = await p.evaluate(() => { const e = document.querySelector(".chat-send-row .sendbtn"); const q = e.getBoundingClientRect(); const h = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
  return { send: [Math.round(q.top), Math.round(q.bottom)], hit: h === e || e.contains(h) ? "ok" : (h.closest("[data-anker]")?.getAttribute("data-anker") || h.className) }; });
console.log(PORT === 5382 ? "88a4a3ed5a" : "37f95c22b0", `${w}x${h}`, "page en bas :", JSON.stringify(r));
await p.context().close(); }
await b.close();
