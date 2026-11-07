// Sonde C.rel-dt — B.ma3 t-1 (puces Material) + t-2 (pastille), 14 tailles, clair et sombre.
import { chromium } from "playwright";
import fs from "node:fs";
const BASIS = process.argv[2], AUS = process.argv[3];
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const kontrast = () => {
  const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const v = m.slice(0, 3).map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const bg = (e) => { for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p).backgroundColor; const a = c.match(/[\d.]+/g); if (a && (a.length < 4 || Number(a[3]) > 0.5)) return c; } return "rgb(255,255,255)"; };
  return (e) => { const f = lum(getComputedStyle(e).color), b = lum(bg(e)); return Math.round(((Math.max(f, b) + 0.05) / (Math.min(f, b) + 0.05)) * 100) / 100; };
};
const b = await chromium.launch(); const res = {}; let rouge = 0;
for (const theme of ["light", "dark"]) for (const [w, h] of G) {
  const k = theme + "-" + w + "x" + h; const R = res[k] = {};
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
  await p.goto(BASIS + "/ma/material?dev=ma&mid=fabian-nack", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp [data-anker=ma-tabbar]", { timeout: 60000 }); await p.waitForTimeout(1500);
  const sp = p.getByText(/Später einrichten/); if (await sp.count()) { await sp.first().evaluate((e) => e.click()).catch(() => {}); await p.waitForTimeout(800); }
  await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Material/ }).first().click().catch(() => {}); await p.waitForTimeout(1200);
  const puce = p.locator("[data-anker^='material-ma-puce-']").first();
  if (!(await puce.count())) { R.puces = "aucune puce (pas de carte Noch bei mir ?)"; rouge++; await p.screenshot({ path: `${AUS}/${k}-mat-absent.png` }); }
  else {
    await puce.scrollIntoViewIfNeeded();
    R.puces = await p.evaluate((ks) => { const K = eval(ks)(); const W = document.documentElement.clientWidth;
      return { quer: document.scrollingElement.scrollWidth - W, liste: [...document.querySelectorAll("[data-anker^='material-ma-puce-']")].slice(0, 2).map((e) => { const bb = e.getBoundingClientRect(); const carte = e.closest(".ma-mat-karte, .mcard, li, article") || e.parentElement.parentElement; const cb = carte.getBoundingClientRect();
        return { anker: e.getAttribute("data-anker").replace("material-ma-puce-", ""), hors: bb.right > W + 1 || bb.right > cb.right + 1 || bb.left < cb.left - 1, coupe: e.scrollWidth > e.clientWidth + 1, kontrast: K(e) }; }) }; }, `(${kontrast.toString()})`);
    await p.screenshot({ path: `${AUS}/${k}-mat.png` });
  }
  // pastille : bulle d'un collègue injectée dans un fil réel, avec le balisage exact de MitgliedPastille
  await p.locator("[data-anker=ma-tabbar] button, [data-anker=ma-tabbar] a").filter({ hasText: /^\s*Team/ }).first().click().catch(() => {}); await p.waitForTimeout(800);
  await p.locator("[data-anker^='ma-chat.fil.a_verwaltung']").first().click().catch(() => {}); await p.waitForTimeout(1000);
  R.pastille = await p.evaluate((ks) => { const K = eval(ks)(); const mine = document.querySelector("[data-anker^='ma-chat.nachricht.']"); if (!mine) return "pas de bulle";
    const bub = mine.closest(".bub") || mine; const out = [];
    for (const [name, col] of [["Carla Feldmann", "#c87fd5"], ["Anna-Lena Beispielname-Langhausen", "#00897b"]]) {
      const n = document.createElement("div"); n.className = bub.className.replace(/\bmine\b|\bme\b|\beigen\b/g, "");
      n.innerHTML = `<div class="bub-n"><span aria-hidden="true" class="csk-ini" style="width:20px;height:20px;font-size:8px;background:${col};border-color:transparent;color:#fff">${name.split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase()}</span>${name}</div><div class="bub-t">Morgen 6 Uhr am Tor 3?</div>`;
      bub.parentElement.insertBefore(n, bub);
      const ini = n.querySelector(".csk-ini"); const ib = ini.getBoundingClientRect(); const W = document.documentElement.clientWidth; const nb = n.getBoundingClientRect();
      out.push({ col, w: Math.round(ib.width), h: Math.round(ib.height), hors: nb.right > W + 1 || ib.right > nb.right, coupe: ini.scrollWidth > ini.clientWidth + 1, kontrast: K(ini), quer: document.scrollingElement.scrollWidth - W });
    }
    return out; }, `(${kontrast.toString()})`).catch((e) => String(e).slice(0, 100));
  await p.screenshot({ path: `${AUS}/${k}-pastille.png` });
  const ko = (typeof R.puces === "object" && (R.puces.quer > 0 || R.puces.liste.some((x) => x.hors || x.coupe))) || (Array.isArray(R.pastille) && R.pastille.some((x) => x.hors || x.coupe || x.quer > 0));
  if (ko) rouge++;
  await p.context().close();
}
await b.close(); fs.writeFileSync(`${AUS}/resultat.json`, JSON.stringify(res, null, 1));
for (const [k, R] of Object.entries(res)) console.log(k, JSON.stringify(R.puces && R.puces.liste ? { quer: R.puces.quer, puces: R.puces.liste.map((x) => `${x.anker}:${x.kontrast}${x.hors ? " HORS" : ""}${x.coupe ? " COUPE" : ""}`) } : R.puces), JSON.stringify(Array.isArray(R.pastille) ? R.pastille.map((x) => `${x.col}:${x.kontrast} ${x.w}x${x.h}${x.hors ? " HORS" : ""}${x.coupe ? " COUPE" : ""}${x.quer ? " QUER" : ""}`) : R.pastille));
console.log("ROUGE", rouge); process.exit(rouge ? 1 : 0);
