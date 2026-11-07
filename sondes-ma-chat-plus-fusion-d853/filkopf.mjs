import { chromium } from "playwright";
const AUS = process.argv[2]; const b = await chromium.launch();
for (const [nom, base] of [["prod d853e899c1", "http://127.0.0.1:5332"], ["avant 28e81fc140", "http://127.0.0.1:5333"], ["(b) 3f75cbe94", "http://127.0.0.1:5330"], ["(a) c4832d03e", "http://127.0.0.1:5331"]]) {
  const p = await (await b.newContext({ viewport: { width: 320, height: 568 }, deviceScaleFactor: 2 })).newPage();
  await p.goto(base + "/ma/chat?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 120000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(800); }
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Team/ }).first().click(); await p.waitForTimeout(1200);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click(); await p.waitForTimeout(1500);
  await p.waitForSelector(".nbell-ruf", { state: "detached", timeout: 20000 }).catch(() => {});
  const r = await p.evaluate(() => { const t = [...document.querySelectorAll("*")].find((e) => e.childNodes.length && [...e.childNodes].some((x) => x.nodeType === 3 && /nur sie und die/.test(x.textContent))); if (!t) return "pas de texte"; const b = t.getBoundingClientRect(); const par = t.parentElement; const pb = par.getBoundingClientRect();
    return { el: t.tagName + "." + String(t.className).split(" ")[0], largeur: Math.round(b.width), hauteur: Math.round(b.height), parent: String(par.className).slice(0, 60) + " " + Math.round(pb.width) + "px " + getComputedStyle(par).display + "/" + getComputedStyle(par).flexWrap, freres: [...par.children].map((c) => String(c.className).split(" ")[0] + ":" + Math.round(c.getBoundingClientRect().width)).join(" ") }; });
  console.log(nom, JSON.stringify(r));
  const t = p.getByText(/nur sie und die/).first(); if (await t.count()) { await t.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${AUS}/kopf-${nom.split(" ")[0].replace(/[()]/g, "")}.png` }); }
  await p.context().close(); }
await b.close();
