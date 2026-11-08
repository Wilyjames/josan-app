import { chromium } from "playwright";
const b = await chromium.launch(); const G = [[320, 568], [390, 844], [844, 390], [1280, 800]];
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(process.argv[2] + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.evaluate(() => { history.pushState({}, "", "/ma/profil" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const L = (c) => { let m = c.match(/[\d.]+/g).map(Number); if (/^color\(srgb/.test(c)) m = m.map((v) => v * 255); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]); };
    const bg = (e) => { while (e) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)/.test(c) && !/,\s*0\)$/.test(c)) return c; e = e.parentElement; } return "rgb(255,255,255)"; };
    const k = document.querySelector('[data-anker="profil.gruppen-nachweise"]'); if (!k) return "fehlt"; k.scrollIntoView({ block: "center", behavior: "instant" });
    const out = []; for (const e of k.querySelectorAll("*")) { if (!e.childNodes.length || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const a = L(getComputedStyle(e).color), c = L(bg(e)); out.push(e.className + ":" + ((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)).toFixed(2)); }
    return { quer: document.documentElement.scrollWidth > innerWidth + 1, k: [...new Set(out)] }; });
  console.log(theme, `${w}x${h}`, JSON.stringify(r));
  if (theme === "dark" && w === 390) await p.screenshot({ path: process.argv[3] + "/dark-390.png" });
  await p.context().close(); }
await b.close();
