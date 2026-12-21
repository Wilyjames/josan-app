// MA-DESIGN-2b · LA COQUE ENTIÈRE (.maapp : en-tête + écran + barre), comme les images palette.
// La vraie app servie par vite, monde de démo « palette » (DEV + ?dev=ma&welt=palette, jamais en prod),
// horloge figée au lundi 09.11.2026 10:00 Berlin, police Inter vérifiée, page entière.
// node app-uhr.cjs <reiter (Text der Leiste, z. B. "Plan")> <sortie.png> [port=5179] [largeur=390] [dpr=1] [thema=hell|dunkel] [woche=Text der Wochenzeile, z. B. "09. – 15. Nov."]
//   [uhr=2026-11-09T09:00:00Z] [hauteur=900] — FIX-TEAM : l'horloge de l'image (scripts/maquette/portes-geometrie.mjs, UHR) et la
//   hauteur de fenêtre du protocole bureau (hauteur du PNG / DPR) ; par défaut, l'heure et la fenêtre d'avant.
// La démo ouvre la 2e semaine du monde (App.jsx) : `woche` avance par « Nächste Woche » jusqu'au texte voulu.
require("../../sondes-garde/nur-vitest.cjs");   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
const { chromium } = require("../../lib/playwright-garde.mjs");
const [, , reiter, png, port = "5179", w = "390", dpr = "1", thema = "hell", woche = "", uhr = "2026-11-09T09:00:00Z", hauteur = "900"] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +hauteur }, deviceScaleFactor: +dpr, timezoneId: "Europe/Berlin", colorScheme: thema === "dunkel" ? "dark" : "light" });
  await p.clock.setFixedTime(new Date(uhr));
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`http://localhost:${port}/?dev=ma&welt=palette&mid=ma-13`);
  await p.waitForSelector(".maapp", { timeout: 60000 });
  await p.waitForTimeout(2500);
  // ↑ paletteVersen (App.jsx, après les seedeDemo*) verse le monde au magasin de façon asynchrone : on ouvre l'onglet ensuite
  // PROBE_MARGE=1 (mesure seulement, jamais une correction) : la marge unique de la palette appliquée comme si
  // `.maapp .macontent:has(.mx-page)` (ma-app.js, 1b) l'emportait sur maPremium.js:22 — chiffre l'effet de la correction.
  if (process.env.PROBE_MARGE === "1") await p.addStyleTag({ content: ".maapp .macontent:has(.mx-page){padding-left:0!important;padding-right:0!important}" });
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  if (reiter) { const t = p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab]").filter({ hasText: reiter }).first(); if (await t.count()) await t.click(); else errs.push("reiter fehlt: " + reiter); }
  for (let i = 0; woche && i < 12 && !(await p.locator(".maapp").innerText()).includes(woche); i++) await p.getByRole("button", { name: "Nächste Woche" }).first().click();
  if (woche && !(await p.locator(".maapp").innerText()).includes(woche)) errs.push("woche fehlt: " + woche);
  await p.waitForTimeout(5000); // Begrüßung und Hinweise des Kopfes verschwinden von selbst
  await p.evaluate(() => document.fonts.ready);
  if (!(await p.evaluate(() => document.fonts.check('16px "Inter"')))) { console.error("Inter fehlt"); process.exit(3); }
  await p.waitForTimeout(1200);
  const h = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.querySelector(".maapp").scrollHeight)); await p.setViewportSize({ width: +w, height: h }); await p.waitForTimeout(400);
  await p.screenshot({ path: png }); console.log(png, w, h, errs.slice(0, 4)); await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
