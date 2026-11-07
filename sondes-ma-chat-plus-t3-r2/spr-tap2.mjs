// Sonde C.rel-dt — MJ-S1 re-contrôle : vrai tap au centre du 🎤, 📎 intact, aria-label, 4 tailles × clair/sombre.
import { chromium } from "playwright";
const B = process.argv[2], AUS = process.argv[3];
const b = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }); let rouge = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of [[320, 568], [375, 667], [768, 1024], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["microphone"] }); const p = await ctx.newPage();
  await p.goto(B + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1500);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
  await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  const r = {};
  r.rangee = await p.evaluate(() => { const row = document.querySelector(".chat-send-row"); const W = document.documentElement.clientWidth;
    return [...row.children].filter((e) => e.offsetWidth).map((e) => { const b = e.getBoundingClientRect(); return (e.getAttribute("data-anker") || String(e.className).split(" ")[0]).replace("ma-chat.", "") + "[" + Math.round(b.left) + "-" + Math.round(b.right) + (e.scrollWidth > e.clientWidth + 1 ? " DÉBORDE" : "") + (b.right > W + 1 ? " HORS" : "") + "]"; }).join(" "); });
  r.aria = await p.locator("[data-anker='ma-chat.anhaengen']").evaluate((e) => [e.getAttribute("aria-label"), e.getAttribute("title"), getComputedStyle(e.querySelector(".chat-anh-txt")).display].join(" | "));
  const tap = async (sel) => { const l = p.locator(sel); await l.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(200); const bb = await l.boundingBox(); await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.waitForTimeout(1200); };
  await tap("[data-anker='ma-chat.sprache']");
  r.mikro = (await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count()) ? "PRISE" : (await p.locator(".chat-anh-menu").count()) ? "MENU 📎" : "rien";
  if (r.mikro === "PRISE") { await p.locator("[data-anker='ma-chat.sprache.aufnahme'] .spr-knopf").first().click(); await p.waitForTimeout(800); }
  await tap("[data-anker='ma-chat.anhaengen']");
  r.trombone = (await p.locator(".chat-anh-menu").count()) ? "MENU 📎" : (await p.locator("[data-anker='ma-chat.sprache.aufnahme']").count()) ? "PRISE (faux)" : "rien";
  await p.screenshot({ path: `${AUS}/${theme}-${w}-rangee.png` });
  const ok = r.mikro === "PRISE" && r.trombone === "MENU 📎" && !/DÉBORDE|HORS/.test(r.rangee) && /^Anhängen \| .+ \| none$/.test(r.aria);
  if (!ok) rouge++; console.log(theme + "-" + w + "x" + h, ok ? "ok" : "ROUGE", JSON.stringify(r));
  await ctx.close();
}
await b.close(); console.log("ROUGE", rouge);
