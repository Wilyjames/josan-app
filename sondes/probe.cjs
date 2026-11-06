// Sonde adverse design — build prod, aucune requête hors localhost.
const { chromium } = require("playwright");
const PORT = process.argv[2], TAG = process.argv[3];
const URL0 = `http://localhost:${PORT}/`;
const lum = (r, g, b) => { const f = (c) => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
(async () => {
  const b = await chromium.launch();
  const out = { tag: TAG, runs: [] };
  for (const w of [320, 390, 1440]) for (const theme of ["light", "dark"]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 1440 ? 900 : 760 }, colorScheme: theme, deviceScaleFactor: 1, serviceWorkers: "block" });
    const ext = [];
    await ctx.route("**/*", (r) => { const u = r.request().url(); if (u.startsWith(`http://localhost:${PORT}`)) return r.continue(); ext.push(u); return r.abort(); });
    const p = await ctx.newPage(); const reqs = []; p.on("request", (r) => reqs.push(r.url()));
    await p.addInitScript((t) => { document.documentElement.dataset.theme = t; }, theme);
    await p.goto(URL0, { waitUntil: "load" }); await p.waitForSelector(".jg-desktop-credit", { timeout: 20000 }); await p.waitForTimeout(3500);
    const r = await p.evaluate(() => {
      const vis = (el) => { if (!el) return { ok: false, why: "absent" }; const bb = el.getBoundingClientRect(); const cs = getComputedStyle(el);
        if (bb.width < 1 || bb.height < 1 || cs.visibility === "hidden" || cs.display === "none") return { ok: false, why: "invisible" };
        el.scrollIntoView({ block: "center" }); const b2 = el.getBoundingClientRect(); const hit = document.elementFromPoint(b2.x + b2.width / 2, b2.y + b2.height / 2);
        return { ok: !!hit && (el === hit || el.contains(hit)), hit: hit && (hit.className || hit.tagName), x: Math.round(b2.x), w: Math.round(b2.width), h: Math.round(b2.height) }; };
      const byTxt = (sel, t) => [...document.querySelectorAll(sel)].find((e) => e.textContent.includes(t));
      const o = {
        impressum: vis(byTxt("a.jg-recht", "Impressum")), datenschutz: vis(byTxt("a.jg-recht", "Datenschutz")), app: vis(byTxt("a.jg-recht", "App installieren")),
        credit: vis(document.querySelector(".jg-desktop-credit")), creditTxt: /Entwickelt von\s*Romuald Wilfrid Nya/.test(document.querySelector(".jg-desktop-credit")?.textContent || ""),
        hinweis: vis(document.querySelector(".jg-hinweis")), anmelden: vis(document.querySelector(".jg-btn")), vergessen: vis(document.querySelector(".jg-link")),
        video: !!document.querySelector(".jg-video"), logo: !!document.querySelector(".jg-marke svg[role=img]"), img: document.querySelectorAll(".jg-root img").length,
        hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, rootScroll: (() => { const r = document.querySelector(".jg-root"); return r.scrollWidth - r.clientWidth; })(),
      };
      window.scrollTo(0, 0); document.querySelector(".jg-root").scrollTop = 0; return o; });
    // contraste tagline : fond réel = capture avec le texte rendu transparent
    const tl = p.locator("p.jg-in2").nth(1); await tl.scrollIntoViewIfNeeded(); const bb = await tl.boundingBox();
    let contrast = null;
    if (bb) {
      await p.addStyleTag({ content: "*{animation-play-state:paused!important}" });
      await tl.evaluate((e) => { e.dataset.c = getComputedStyle(e).color; e.style.setProperty("color", "transparent", "important"); e.style.textShadow = "none"; });
      const png = await p.screenshot({ clip: bb });
      const col = await tl.evaluate((e) => e.dataset.c);
      const m = col.match(/\d+/g).map(Number); const Lt = lum(m[0], m[1], m[2]);
      const { PNG } = (() => { try { return require("pngjs"); } catch { return {}; } })();
      if (PNG) { const im = PNG.sync.read(png); let worst = 99, sum = 0, n = 0;
        for (let i = 0; i < im.data.length; i += 4) { const L = lum(im.data[i], im.data[i + 1], im.data[i + 2]); const c = (Math.max(L, Lt) + .05) / (Math.min(L, Lt) + .05); worst = Math.min(worst, c); sum += c; n++; }
        contrast = { worst: +worst.toFixed(2), mean: +(sum / n).toFixed(2), color: col, y: Math.round(bb.y) }; }
    }
    if (w === 390 && theme === "dark") await p.screenshot({ path: `${__dirname}/shot-${TAG}-${w}.png`, fullPage: false });
    if (w === 1440 && theme === "dark") await p.screenshot({ path: `${__dirname}/shot-${TAG}-${w}.png` });
    out.runs.push({ w, theme, ...r, contrast, logoReq: reqs.filter((u) => /logo/i.test(u)), ext: ext.length });
    await ctx.close();
  }
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
