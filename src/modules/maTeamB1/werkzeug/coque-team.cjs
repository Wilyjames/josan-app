#!/usr/bin/env node
// B1 · LA COQUE ENTIÈRE de l'onglet Team (.maapp : en-tête de A1 + écran + barre du bas), comme ecrans/team.png.
// L'app réelle (?dev=ma&welt=palette, DEV), horloge figée par page.clock, onglet Team par la barre ;
// puis l'écran (.macontent) reçoit la vue B1 (composant __vorschau__) à la place de MaChat — App.jsx
// n'est pas monté sans jeton : c'est la seule différence avec la ligne de montage du RENDU.
// B1-r5 : vue=app → AUCUN montage : on photographie l'écran que App.jsx monte lui-même (jeton L663/L20012, repli ma.team=alt).
// Usage : node coque-team.cjs <sortie.png> [vue=/src/modules/maTeamB1/__vorschau__/VTeamChatsSeed.jsx]
//         [largeur=390] [dpr=530/390] [thema=hell|dunkel] [port=5173] [uhr=2026-11-09T09:00:00Z] [hauteur=900]
const { chromium } = require("playwright");
const [, , png, vue = "/src/modules/maTeamB1/__vorschau__/VTeamChatsSeed.jsx", w = "390", dpr = "530/390", thema = "hell", port = "5173", uhr = "2026-11-09T09:00:00Z", h0 = "900"] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h0 }, deviceScaleFactor: dpr.split("/").map(Number).reduce((x, y) => x / y), timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.clock.setFixedTime(new Date(uhr));
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  const base = `http://localhost:${port}`;
  await p.goto(`${base}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp", { timeout: 60000 });
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.waitForTimeout(2500);
  const knopf = p.locator('[data-anker="ma-tab-chat"]');
  if (await knopf.count()) await knopf.first().click(); else errs.push("onglet Team absent");
  await p.waitForTimeout(5000); // salut et avis passagers de l'en-tête
  await p.evaluate(() => document.querySelectorAll('.toast button, .toasts button, [data-anker*="toast"] button').forEach((x) => { try { x.click(); } catch { /* rien */ } }));
  const echt = vue === "app";
  if (!echt) {
  await p.addScriptTag({ type: "module", content: `
    import { monteIn } from "${base}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
    const c = document.querySelector(".maapp .macontent");
    for (const k of c.children) k.style.display = "none";
    const d = document.createElement("div"); d.id = "b1-vue"; c.appendChild(d);
    await monteIn(d, "${base}${vue}");
    window.__ok = 1;` });
  await p.waitForFunction(() => window.__ok === 1, null, { timeout: 60000 });
  } else await p.waitForSelector(".maapp .macontent .mx-team", { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready);
  if (!(await p.evaluate(() => document.fonts.check('16px "Inter"')))) { console.error("Inter fehlt"); process.exit(3); }
  await p.waitForTimeout(1200);
  // hauteur = bas de la vue + la barre du bas (fixe) : la page a un min-height en vh qui grandirait avec le viewport
  const mess = () => p.evaluate(() => { const v = document.getElementById("b1-vue") || document.querySelector(".maapp .macontent:has(.mx-team)") || document.querySelector(".maapp .macontent .mx-team"), t = document.querySelector(".maapp .tabbar"); return Math.ceil(v.getBoundingClientRect().bottom + window.scrollY + (t ? t.getBoundingClientRect().height : 0)); });
  let h = await mess();
  await p.setViewportSize({ width: +w, height: h }); await p.waitForTimeout(400);
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
  await p.screenshot({ path: png });
  console.log(png, w, h, errs.slice(0, 3).join(" | "));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
