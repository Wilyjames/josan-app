import { chromium } from "playwright";
const b = await chromium.launch();
for (const mid of [...(process.env.MAS || "bertil-bornemann,milan-alder,dorian-hellmann").split(",")]) for (const theme of ["light", "dark"]) {
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin" })).newPage();
  await p.goto(process.argv[2] + "/ma/stunden?dev=ma&mid=" + mid, { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()); await p.waitForTimeout(600); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme); await p.waitForTimeout(400);
  await p.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^\s*Stunden/ }).first().click().catch(() => {}); await p.waitForSelector(".std5"); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const L = (c) => { let m = c.match(/[\d.]+/g).map(Number); if (/^color\(srgb/.test(c)) m = m.map((v) => v * 255); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
    const bg = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)/.test(c) && !/,\s*0\)$/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
    return [...document.querySelectorAll(".std5 [style*=color], .std5 .s5-kpi.g b, .std5 .s5-kpi.r b, .std5 .s5-kpi b, .std5 .s5-kpi.r span, .std5 .s5-mst.r, .std5 .s5-ur b.rt, .s5-info.warn")].map((e) => { const a = L(getComputedStyle(e).color), c = L(bg(e)); return e.innerText.trim().slice(0, 22) + " " + getComputedStyle(e).color + " k=" + ((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)).toFixed(2); }); });
  console.log(mid, theme, JSON.stringify([...new Set(r)]));
  await p.context().close(); }
await b.close();
