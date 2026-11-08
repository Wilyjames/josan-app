import { chromium } from "playwright";
const b = await chromium.launch();
for (const [vw, vh, theme] of [[568, 320, "light"], [844, 390, "light"], [896, 414, "light"], [568, 320, "dark"], [667, 375, "dark"], [844, 390, "dark"], [896, 414, "dark"]]) for (const base of [process.argv[2]]) {
const p = await (await b.newContext({ viewport: { width: vw, height: vh }, timezoneId: "Europe/Berlin" })).newPage();
await p.goto(base + "/ma/stunden?dev=ma&mid=bertil-bornemann", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme); await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Stunden/ }).first().click(); await p.waitForTimeout(1500);
await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
const sel = ".s5-seg button";
const w = p.locator(sel).filter({ hasText: /^Woche$/ });
await w.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(300);
const info = await w.evaluate((e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); const hdr = document.querySelector("header.mahead")?.getBoundingClientRect(); const tb = document.querySelector("[data-anker=ma-tabbar]").getBoundingClientRect();
  let chain = []; for (let x = h; x && chain.length < 5; x = x.parentElement) chain.push((x.getAttribute("data-anker") || String(x.className).split(" ")[0] || x.tagName)); return { r: [r.left, r.top, r.right, r.bottom].map(Math.round), innerH: innerHeight, header: hdr && [Math.round(hdr.top), Math.round(hdr.bottom)], tabbar: [Math.round(tb.top), Math.round(tb.bottom)], hit: chain.join(" < ") }; });
let real = "ok"; try { await w.click({ timeout: 3000 }); } catch (x) { real = "KO " + String(x.message).split("\n").find((s) => /intercept/.test(s)); }
console.log(vw + "x" + vh + " " + theme, JSON.stringify(info), "clic réel:", real, "pressed:", await w.getAttribute("aria-pressed").catch(() => "-"), await w.getAttribute("class"));
await p.screenshot({ path: process.argv[4] + "/" + (base.endsWith("5321") ? "v5" : "prod") + "-" + vw + "-" + theme + "-woche.png" }); await p.context().close(); }
await b.close();
