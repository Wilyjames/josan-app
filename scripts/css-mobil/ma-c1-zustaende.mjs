// ============================================================
//  08.11.2026 · B.c1-h · charte premium (A l34o) — les ÉTATS des champs et boutons du Profil (MA-C1), clair ET sombre, 390 et 1440 px.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5179`) — jamais prod ni staging. Rouges :
//   fokus-feld     un champ focalisé n'a pas d'anneau (box-shadow) ;   fokus-knopf  un bouton atteint au clavier n'a pas d'outline ;
//   fehler-fehlt   « Speichern » sans Bezeichnung ne pose pas aria-invalid sur #nwN ;
//   fehler-farbe   l'anneau d'erreur n'est pas --st-gefahr ;           fehler-bleibt  la saisie n'efface pas l'erreur ;
//   aus-knopf      un .mx-btn désactivé reste opaque ;                 aus-feld   un champ désactivé reste opaque ;   aus-kachel  une case de jour désactivée reste opaque.
//  Mutant (--mutant) : une règle injectée retire l'anneau d'erreur et le voile de l'état désactivé → ROUGE.
//  Usage : node scripts/css-mobil/ma-c1-zustaende.mjs [url] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv.find((a) => a.startsWith("http")) || "http://localhost:5179"; const MUT = process.argv.includes("--mutant");
const b = await chromium.launch(); let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const w of [390, 1440]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin" });
  const p = await ctx.newPage(); const R = [];
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/heute?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2000);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  const av = p.locator(".mx-avb");
  if (await av.first().isVisible()) { await av.first().click(); await p.waitForTimeout(500); await p.locator(".mx-sheet.on button").filter({ hasText: /Profil/ }).first().click(); }
  else { await p.locator('[data-anker="ma-tab-profil"]').first().click(); await p.waitForTimeout(500); await p.locator("button").filter({ hasText: /^MProfil$/ }).first().click(); }
  await p.waitForSelector(".mx-prof-page"); await p.waitForTimeout(800);
  await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf")) x.remove(); });
  if (MUT) await p.addStyleTag({ content: '.maapp .mx-prof-page [aria-invalid]{box-shadow:none!important}.maapp .mx-prof-page :disabled{opacity:1!important}' });
  // focus (champ puis bouton au clavier)
  await p.focus("#pdA"); const fk = await p.evaluate(() => getComputedStyle(document.getElementById("pdA")).boxShadow);
  if (!fk || fk === "none") R.push({ art: "fokus-feld", was: String(fk) });
  await p.keyboard.press("Tab");   // #pdA → le bouton « Speichern » voisin
  const fb = await p.evaluate(() => { const e = document.activeElement, c = getComputedStyle(e); return { tag: e.tagName, st: c.outlineStyle, w: c.outlineWidth }; });
  if (fb.tag !== "BUTTON" || fb.st === "none" || parseFloat(fb.w) < 2) R.push({ art: "fokus-knopf", was: JSON.stringify(fb) });
  // erreur
  await p.locator('[data-anker="mitarbeiter-nachweise"]').scrollIntoViewIfNeeded(); await p.click('[data-anker="mitarbeiter-nachweise"]'); await p.waitForTimeout(300);
  const fe = await p.evaluate(() => { const e = document.getElementById("nwN"), t = document.createElement("i"); t.style.color = "var(--st-gefahr)"; document.querySelector(".maapp").appendChild(t); const g = getComputedStyle(t).color; t.remove();
    return { inv: e.getAttribute("aria-invalid"), shadow: getComputedStyle(e).boxShadow, gefahr: g }; });
  if (fe.inv !== "true") R.push({ art: "fehler-fehlt", was: String(fe.inv) });
  else if (!fe.shadow.startsWith(fe.gefahr)) R.push({ art: "fehler-farbe", was: fe.shadow + " ≠ " + fe.gefahr });
  await p.fill("#nwN", "x"); if ((await p.getAttribute("#nwN", "aria-invalid")) === "true") R.push({ art: "fehler-bleibt", was: "aria-invalid reste" });
  // désactivé (état forcé : le vrai nurLesen est gardé par les bancs vitest du Profil)
  await p.evaluate(() => { document.querySelector(".mx-prof-page button.mx-btn.line.sm2").disabled = true; document.getElementById("pdT").disabled = true; document.querySelector(".mx-prof-page .mx-vd").disabled = true; });
  await p.waitForTimeout(600);   // la palette anime l'opacité : on lit la valeur d'arrivée
  const au = await p.evaluate(() => { const btn = document.querySelector(".mx-prof-page button.mx-btn.line.sm2"), inp = document.getElementById("pdT"), vd = document.querySelector(".mx-prof-page .mx-vd");
    return { btn: +getComputedStyle(btn).opacity, inp: +getComputedStyle(inp).opacity, vd: +getComputedStyle(vd).opacity }; });
  if (!(au.btn < 1)) R.push({ art: "aus-knopf", was: String(au.btn) }); if (!(au.inp < 1)) R.push({ art: "aus-feld", was: String(au.inp) }); if (!(au.vd < 1)) R.push({ art: "aus-kachel", was: String(au.vd) });
  rot += R.length;
  console.log(thema, w, `focus champ ${fk.slice(0, 40)} · focus bouton ${fb.st} ${fb.w} · erreur ${fe.inv} · désactivé bouton ${au.btn} champ ${au.inp} case ${au.vd}`, R.length ? JSON.stringify(R) : "");
  await ctx.close();
}
await b.close(); console.log(`ma-c1-zustaende${MUT ? " MUTANT" : ""} : ${rot} rouge(s)`); process.exit(rot ? 1 : 0);
