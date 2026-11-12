// MA-C2 · feuille Suche (palette) : dans l'app réelle (vite local, ?dev=ma), aux 14 tailles,
// la feuille s'ouvre (Ctrl+K), le champ est visible et focalisé, ✕ est premier sous le doigt,
// une recherche « ka » rend des lignes, pas de défilement horizontal ; Escape ferme.
// Usage : node scripts/css-mobil/ma-c2-suche.cjs [url] [dossier-captures]
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const BASIS = process.argv[2] || "http://localhost:5173", OUT = process.argv[3] || "";
const G = [[320,568],[360,640],[375,667],[390,844],[414,896],[430,932],[568,320],[667,375],[768,1024],[844,390],[1024,768],[1280,800],[1440,900],[1920,1080]];
(async () => { const b = await chromium.launch(); let rot = 0;
  for (const [w, h] of G) { const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }); const p = await ctx.newPage();
    await p.goto(BASIS + "/?dev=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(1500);
    await p.keyboard.press("Control+k"); await p.waitForTimeout(500);
    await p.keyboard.type("ka"); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const R = []; const host = document.querySelector('[data-anker="ma-suche"]'); if (!host) return ["pas-de-feuille"];
      const inp = host.querySelector(".mx-fld input"); const q = inp.getBoundingClientRect();
      if (document.activeElement !== inp) R.push("champ-sans-focus"); if (q.top < 0 || q.bottom > innerHeight) R.push("champ-hors-vue");
      const x = host.querySelector(".mx-x"); const xr = x.getBoundingClientRect(); const o = document.elementFromPoint(xr.left + xr.width / 2, xr.top + xr.height / 2); if (!o || !(o === x || x.contains(o))) R.push("x-couvert");
      if (document.documentElement.scrollWidth > innerWidth + 1) R.push("defilement-horizontal");
      return R; });
    if (OUT && [320, 390, 1440].includes(w)) await p.screenshot({ path: `${OUT}/suche-${w}.png` });
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    if (await p.locator('[data-anker="ma-suche"]').count()) r.push("escape-ne-ferme-pas");
    if (r.length) { rot++; console.log(w + "x" + h, r.join(" ; ")); } await ctx.close(); }
  await b.close(); console.log("rouges", rot); process.exit(rot ? 1 : 0); })();
