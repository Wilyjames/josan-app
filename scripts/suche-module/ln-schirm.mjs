// 09.11.2026 · SUCHE-MODULE L2 — preuve à l'écran : recherche LN (démo locale, Administrator, réseau coupé hors 127.0.0.1).
// Usage : node scripts/suche-module/ln-schirm.mjs <dossier-captures> [port=5311]   — vite doit tourner sur ce port. Code 0 = 0 défaut.
import { chromium } from "../lib/playwright-garde.mjs";
const OUT = process.argv[2] || "."; const PORT = process.argv[3] || "5311";
const fehler = []; const b = await chromium.launch();
for (const schema of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route((u) => !/^https?:\/\/127\.0\.0\.1/.test(u.toString()) && !/^(data|blob):/.test(u.toString()), (r) => r.abort());
  const p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(schema + " pageerror " + e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?dev=dispo`, { waitUntil: "load" }); await p.waitForTimeout(3500);
  await p.getByText("Administrator", { exact: true }).click(); await p.waitForTimeout(3500);
  await p.evaluate(() => { const bt = [...document.querySelector(".side").querySelectorAll("button")].find((e) => !e.className && e.innerText.replace(/\s*\d+\s*$/, "").trim() === "Leistungsnachweise"); bt && bt.click(); });
  await p.waitForTimeout(2500);
  if (schema === "dark") await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  const feld = p.locator('[data-modulsuche="ln"] input');
  if (!(await feld.count())) { fehler.push(`${schema} : pas de barre LN`); await ctx.close(); continue; }
  // un mot du titre de la première box de la semaine
  const wort = await p.evaluate(() => { const t = document.querySelector('[data-such-key^="box:"] .ln-card-t, [data-such-key^="tag:"] .ln-card-t'); return t ? t.innerText.replace(/[^\p{L}\d ]/gu, " ").trim().split(/\s+/).find((w) => w.length > 3) : null; });
  if (!wort) { fehler.push(`${schema} : aucune carte LN marquée data-such-key`); await ctx.close(); continue; }
  for (const [w, h] of [[1440, 900], [1194, 834], [768, 1024], [412, 915]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300);
    await feld.fill(""); await feld.fill(wort); await p.waitForTimeout(400);
    const r = await p.evaluate(() => { const de = document.documentElement; const bar = document.querySelector('[data-modulsuche="ln"] .fsearch-bar');
      const mitten = [...bar.children].filter((c) => c.getBoundingClientRect().height > 0).map((c) => { const q = c.getBoundingClientRect(); return q.top + q.height / 2; });
      return { ueber: de.scrollWidth - de.clientWidth, reihe: Math.round(Math.max(...mitten) - Math.min(...mitten)), n: document.querySelectorAll(".msuche-o").length }; });
    if (r.ueber > 0) fehler.push(`${schema} ${w} : défilement horizontal ${r.ueber}`);
    if (r.reihe > 6) fehler.push(`${schema} ${w} : barre sur plus d'une ligne`);
    if (!r.n) fehler.push(`${schema} ${w} : aucun résultat pour « ${wort} »`);
    if (w === 412 || w === 1440) await p.screenshot({ path: `${OUT}/ln-${schema}-${w}.png` });
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  // ouvrir depuis un autre onglet : on passe d'abord sur « Verlauf », puis on clique le premier résultat
  await p.evaluate(() => { const bt = [...document.querySelectorAll(".ln-reiter button")].find((e) => /Verlauf/.test(e.innerText)); bt && bt.click(); }); await p.waitForTimeout(500);
  await feld.fill(wort); await p.waitForTimeout(400);
  const k = await p.locator(".msuche-o").first().getAttribute("data-schluessel");
  await p.locator(".msuche-o").first().click(); await p.waitForTimeout(1500);
  const m = await p.evaluate(() => document.querySelector('[data-suchziel="an"]')?.getAttribute("data-such-key") || null);
  if (m !== k) fehler.push(`${schema} ouvrir : attendu ${k}, marqué ${m}`);
  if (schema === "light") await p.screenshot({ path: `${OUT}/ln-ziel-1440.png` });
  await ctx.close();
}
await b.close();
console.log(fehler.length ? fehler.join("\n") : "0 défaut"); process.exit(fehler.length ? 1 : 0);
