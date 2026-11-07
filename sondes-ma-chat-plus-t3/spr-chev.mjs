// 🎤 vs 📎 : chevauchement et cible réelle du tap, 14 tailles.
import { chromium } from "playwright";
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["microphone"] }); const p = await ctx.newPage();
  await p.goto(process.argv[2] + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1500);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
  await p.locator("[data-anker='ma-chat.sprache']").evaluate((e) => { e.scrollIntoView({ block: "center" }); });
  const r = await p.evaluate(() => { const R = (s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return { b: [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)], e }; };
    const m = R("[data-anker='ma-chat.sprache']"), a = R("[data-anker='ma-chat.anhaengen']"); const cx = (m.b[0] + m.b[2]) / 2, cy = (m.b[1] + m.b[3]) / 2; const hit = document.elementFromPoint(cx, cy);
    const cs = getComputedStyle(a.e); return { mikro: m.b, anh: a.b, centreMikro: hit === m.e || m.e.contains(hit) ? "🎤" : (!hit ? "hors écran" : ((hit.closest("[data-anker]") || hit).getAttribute("data-anker") || String(hit.className))), anhPos: cs.position + "/" + cs.marginLeft + "/z" + cs.zIndex, rangee: getComputedStyle(m.e.parentElement).display + "/" + getComputedStyle(m.e.parentElement).flexWrap }; });
  await p.mouse.click((r.mikro[0] + r.mikro[2]) / 2, (r.mikro[1] + r.mikro[3]) / 2); await p.waitForTimeout(1200);
  r.tapVrai = (await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count()) ? "PRISE" : (await p.locator(".chat-anh-menu").count()) ? "MENU 📎" : "rien";
  console.log(w + "x" + h, JSON.stringify(r)); if (w === 375) await p.screenshot({ path: process.argv[3] + "/chev-375.png" });
  await ctx.close();
}
await b.close();
