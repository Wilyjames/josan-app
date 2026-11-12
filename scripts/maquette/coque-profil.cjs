// variante de scripts/maquette/coque-schirm.cjs pour le Profil (ouvert par l'avatar), horloge figée
require("../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../lib/playwright-garde.mjs");
const [, , png, uhr, w = "390", port = "5179"] = process.argv;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
  if (uhr) await p.clock.setFixedTime(new Date(uhr));
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/ma/heute?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp", { timeout: 60000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(2500);
  // THEME=dark : le sombre de la maison (html[data-theme=dark]) — pour les relecteurs (beauté, 390 et 1440, clair et sombre)
  if (process.env.THEME === "dark") { await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); await p.waitForTimeout(600); }
  // < 1024 px : l'avatar de l'en-tête ; ≥ 1024 px : .mx-avb est caché, le bouton « me » de la colonne latérale (ma-tab-profil) ouvre la même feuille.
  const auf = +w < 1024 ? p.locator('[data-anker="ma-avatar"], .mx-avb').first() : p.locator('[data-anker="ma-tab-profil"]').first();
  await auf.click({ timeout: 5000 }); await p.waitForTimeout(600);
  // coque d'A1 (3869d1c000) : la feuille ouverte a « Profil » pour premier choix
  const menu = p.locator('.mx-sheet.on button').filter({ hasText: /Profil/ }).first();
  if (await menu.count()) await menu.click();
  await p.waitForSelector(".mx-prof-page", { timeout: 15000 }).catch(() => errs.push("pas de .mx-prof-page"));
  await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelectorAll('.toast button, .toasts button, [data-anker*="toast"] button').forEach((x) => { try { x.click(); } catch { /* rien */ } }));
  // bannière d'appel de la cloche (« N neue Benachrichtigungen ») : un avis passager, absent des images palette — masqué dans le HARNAIS seulement
  await p.addStyleTag({ content: ".nbell-ruf{display:none!important}" });
  await p.waitForTimeout(600);
  const info = await p.evaluate(() => {
    const pg = document.querySelector(".mx-prof-page"); const r = (e) => e && (({ x, width }) => [Math.round(x), Math.round(width)])(e.getBoundingClientRect());
    const fixe = [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" && e.offsetParent !== undefined && e.getBoundingClientRect().height > 0).map((e) => (e.className || e.tagName).toString().slice(0, 50) + " " + (e.textContent || "").trim().slice(0, 30));
    const sib = []; let n = pg; while (n && (n = n.nextElementSibling)) sib.push((n.className || n.tagName) + " " + JSON.stringify(r(n)) + " " + (n.textContent || "").trim().slice(0, 40));
    const dates = [...document.querySelectorAll("input")].filter((i) => /date/.test(i.type)).length;
    return { page: r(pg), parent: pg && pg.parentElement.className, sib, fixe, dates, sw: document.documentElement.scrollWidth };
  });
  console.log(JSON.stringify(info, null, 1));
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.setViewportSize({ width: +w, height: h }); await p.waitForTimeout(500);
  if (png) await p.screenshot({ path: png });
  console.log(png, w, h, errs.slice(0, 3).join(" | "));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
