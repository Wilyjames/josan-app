import { createRequire } from "node:module"; const { chromium } = createRequire("/tmp/")("playwright");
const OUT = process.argv[2];
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an", "tagesbericht:datenschutz_angaben": "an", "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an", "ui:entete_modell_1123": "an", "ui:entete_alle_1123": "an" };
const b = await chromium.launch();
const log = [];
for (const [w, h, dunkel] of [[360, 780, false], [360, 780, true], [390, 844, false], [390, 844, true], [1500, 1000, true]]) for (const design of ["aus", "an"]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  p.on("pageerror", (e) => log.push(`${w}/${design}: ${e.message}`));
  await p.addInitScript(() => { try { localStorage.setItem("tb:ansicht", "tag"); } catch {} });
  await p.goto("http://localhost:5193/?demo=dispo&tagesbericht=an", { waitUntil: "networkidle", timeout: 120000 });
  if (dunkel) { await p.evaluate(async () => { const m = await import("/src/lib/ui-schrift.js"); m.lokaleAnzeigeSchreiben({ ...m.lokaleAnzeige(), theme: "dunkel" }); }); await p.reload({ waitUntil: "networkidle" }); }
  await p.getByText("Administrator", { exact: true }).first().click();
  await p.waitForSelector("[data-view]", { timeout: 60000 });
  await p.evaluate(async (k) => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank(k); }, { ...KEYS, "tagesbericht:design": design });
  await p.waitForTimeout(600);
  if (w < 1024) { await p.locator("button.burger").click().catch(() => {}); await p.waitForTimeout(600); }
  await p.locator('[data-view="tagesbericht"]').first().click().catch(() => log.push(`${w}: menu`));
  await p.waitForTimeout(1500);
  await p.locator('[data-ansicht="tag"]').first().click().catch(() => {});
  await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {
    const u = document.querySelector(".tb-uebergabe");
    const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]); };
    const bg = (el) => { while (el) { const c = getComputedStyle(el).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; el = el.parentElement; } return "rgb(255,255,255)"; };
    let minK = 99, klein = [];
    if (u) for (const el of u.querySelectorAll("*")) {
      if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const a = lum(getComputedStyle(el).color), c = lum(bg(el)); if (a == null || c == null) continue;
      const k = (Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05); if (k < minK) minK = k;
    }
    if (u) for (const el of u.querySelectorAll("button,textarea,input,a")) { const r = el.getBoundingClientRect(); if (r.width && (r.height < 44 || r.width < 44)) klein.push(`${el.tagName}:${Math.round(r.width)}x${Math.round(r.height)}`); }
    const r = u && u.getBoundingClientRect();
    return { da: !!u, theme: document.documentElement.getAttribute("data-theme"), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, breite: r ? Math.round(r.width) : null, rechts: r ? Math.round(r.right) : null, minK: Math.round(minK * 100) / 100, klein, selects: u ? u.querySelectorAll("select").length : 0, text: u ? u.innerText.slice(0, 80).replace(/\n/g, " | ") : "" };
  });
  log.push(`${w} ${dunkel ? "dunkel" : "hell"} design=${design} ${JSON.stringify(info)}`);
  const u = p.locator(".tb-uebergabe").first();
  if (await u.count()) { await u.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${OUT}/d4_${w}_${dunkel ? "dunkel" : "hell"}_${design}.png` }); }
  else await p.screenshot({ path: `${OUT}/d4_${w}_${dunkel ? "dunkel" : "hell"}_${design}_ohne.png`, fullPage: true });
  await p.close();
}
await b.close();
console.log(log.join("\n"));
