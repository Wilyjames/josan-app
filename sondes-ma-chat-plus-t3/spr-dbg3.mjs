import { chromium } from "playwright";
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
for (const [w, h] of [[375, 667], [1280, 800]]) {
const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["microphone"] });
const p = await ctx.newPage(); p.on("console", (m) => { if (m.text().startsWith("ZZ")) console.log(" ", m.text()); });
await p.goto(process.argv[2] + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1500);
await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(6000);
await p.evaluate(() => { const d = (e) => { const t = e.target; const m = document.querySelector("[data-anker='ma-chat.sprache']"); const r = m && m.getBoundingClientRect(); console.log("ZZ " + e.type + " sur " + (t.getAttribute && (t.getAttribute("data-anker") || t.className) || t.nodeName) + " @" + Math.round(e.clientX) + "," + Math.round(e.clientY) + " 🎤=" + (r ? Math.round(r.left) + "," + Math.round(r.top) : "—") + " y=" + Math.round(scrollY)); };
  for (const t of ["pointerdown", "mousedown", "focusout", "mouseup", "click"]) document.addEventListener(t, d, true); });
const btn = p.locator("[data-anker='ma-chat.sprache']");
console.log(w + "x" + h, "avant", await btn.evaluate((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }));
await btn.click(); await p.waitForTimeout(1500);
console.log(w + "x" + h, "résultat:", await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count() ? "PRISE LANCÉE" : "rien");
await p.screenshot({ path: process.argv[3] + `/dbg-${w}.png` });
await ctx.close(); }
await b.close();
