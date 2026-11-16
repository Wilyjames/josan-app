#!/usr/bin/env node
// MA-13 · 09.11.2026 — LA PHOTO D'UN FIL DE TEAM MA DANS LA VRAIE COQUE (.maapp), À N'IMPORTE QUELLE LARGEUR.
// coque-team.cjs monte la vue dans un nœud de hauteur libre : un fil (.mx-chat, flex colonne, .mx-msgs en
// flex:1) s'y réduit à zéro. Ici le nœud de montage prend la hauteur de la fenêtre, donc le fil se voit.
// Sert aux captures avant|après du rendu des messages (VDispoFadenPlan : le plan de semaine de la Dispo).
// Usage : node fil-premium.cjs <sortie.png> <vue> [largeur=1440] [thema=hell|dunkel] [port=5291] [hauteur=1000]
const { chromium } = require("playwright");
const [, , png, vue = "/src/modules/maTeamB1/__vorschau__/VDispoFadenPlan.jsx", w = "1440", thema = "hell", port = "5291", h = "1000"] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const base = `http://127.0.0.1:${port}`;
  await p.goto(`${base}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp", { timeout: 60000 });
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.waitForTimeout(4000);
  await p.addScriptTag({ type: "module", content: `
    import { monteIn } from "${base}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
    const c = document.querySelector(".maapp .macontent");
    for (const k of c.children) k.style.display = "none";
    const d = document.createElement("div"); d.id = "b1-vue";
    d.style.height = (window.innerHeight - c.getBoundingClientRect().top) + "px";
    d.style.minHeight = "0"; c.appendChild(d);
    await monteIn(d, "${base}${vue}");
    window.__ok = 1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1500);
  await p.screenshot({ path: png });
  console.log(png, w, thema, errs.slice(0, 2).join(" | "));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
