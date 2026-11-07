// 07.11.2026 · d-1 « Stunden v5 » (B.dispo, jetons gt6m/mzcc) — MA · Stunden, 14 tailles. Deux passes : app réelle (dev `npx vite`, ?demo=ma, jamais prod/staging) et banc .probe/stunden.html (lignes ERFUNDEN, non versionné : la démo locale n a pas de Schicht pour ce MA).
// Contrôles : quer, hors-écran, déborde, colonnes alignées, compteurs rognés, cibles ≥ 32 px, premier sous le doigt, feuille du jour dans l écran et au-dessus.
// Usage : node scripts/css-mobil/ma-stunden-v5-responsive.mjs <url> <sortie.json> [images] [harnais]
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const G = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch(); const out = []; let rot = 0;
for (const [w, h] of G) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 })).newPage();
  const fe = []; p.on("pageerror", (e) => fe.push(e.message));
  const H = process.argv[5] === "harnais";
  if (H) { await p.goto(process.argv[2] + "/.probe/stunden.html", { waitUntil: "networkidle" }); await p.waitForTimeout(1500); }
  else { await p.goto(process.argv[2] + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle" }); await p.waitForTimeout(2500);
  await p.evaluate(() => { history.pushState({}, "", "/ma/stunden" + location.search); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }); await p.waitForTimeout(1800); }
  for (const x of await p.locator(".nbell-ruf .nbell-ruf-x").all()) await x.click({ timeout: 1000 }).catch(() => {});
  await p.waitForTimeout(400);
  const R = await p.evaluate(() => {
    const R = []; const W = innerWidth;
    if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth });
    const k = document.querySelector(".std5");
    if (!k) return [{ art: "fehlt" }];
    const kr = k.getBoundingClientRect();
    if (kr.left < -1 || kr.right > W + 1) R.push({ art: "hors-ecran", was: `${Math.round(kr.left)}..${Math.round(kr.right)}` });
    for (const e of k.querySelectorAll("*")) { if (e.closest("svg") && e.tagName !== "svg") continue; const r = e.getBoundingClientRect(); if (r.width > 2 && (r.right > kr.right + 1 || r.left < kr.left - 1)) { R.push({ art: "deborde", wo: e.className?.baseVal ?? e.className }); break; } }
    // les blocs de chaque colonne alignés
    for (const col of [k, ...k.querySelectorAll(".s5-col")]) { const kids = [...col.children].filter((c) => c.tagName !== "STYLE" && !c.classList.contains("s5-col") && !c.classList.contains("modal-bg")); const L0 = kids[0]?.getBoundingClientRect(); for (const c of kids) { const r = c.getBoundingClientRect(); if (L0 && (Math.abs(r.left - L0.left) > 2 || Math.abs(r.right - L0.right) > 2)) R.push({ art: "aligne", wo: c.className }); } }
    // texte rogné dans les compteurs
    for (const e of k.querySelectorAll(".s5-kpi b, .s5-kpi small")) if (e.scrollWidth > e.clientWidth + 1) R.push({ art: "rogne", wo: e.textContent });
    // cibles tactiles
    for (const e of k.querySelectorAll("button")) { const r = e.getBoundingClientRect(); if (r.width && r.height < 32) R.push({ art: "cible", wo: e.textContent.slice(0, 20), h: Math.round(r.height) }); }
    // premier sous le doigt : héros, compteurs, Verlauf
    for (const sel of [".s5-hero", ".s5-kpis", '[data-anker="mitarbeiter-stunden-verlauf"]', '[data-anker="mitarbeiter-stunden-urlaub"]']) { const e = k.querySelector(sel); if (!e) { R.push({ art: "fehlt", wo: sel }); continue; } e.scrollIntoView({ behavior: "instant", block: "center" }); const r = e.getBoundingClientRect(); const y = Math.min(r.bottom - 4, Math.max(r.top + 10, innerHeight / 2)); const o = document.elementFromPoint(r.left + 12, y); if (!o || !e.contains(o)) R.push({ art: "verdeckt", wo: sel + " ← " + (o ? o.className : "rien") }); }
    return R; });
  // la feuille du jour : ouverte, dans l'écran, au-dessus de tout
  const z = p.locator('[data-testid="ma-stunden-tag-zeile"]').first();
  if (await z.count()) { await z.scrollIntoViewIfNeeded(); await z.click({ timeout: 2000 }).catch(() => R.push({ art: "zeile-klick" })); await p.waitForTimeout(400);
    const S = await p.evaluate(() => { const s = document.querySelector('[data-testid="ma-stunden-tagblatt"]'); if (!s) return [{ art: "blatt-fehlt" }]; const r = s.getBoundingClientRect(); const out = []; if (r.left < -1 || r.right > innerWidth + 1) out.push({ art: "blatt-hors-ecran" }); const o = document.elementFromPoint(r.left + r.width / 2, r.top + 12); if (!o || !s.contains(o)) out.push({ art: "blatt-verdeckt", wo: o ? o.className : "rien" }); return out; });
    R.push(...S); if (process.argv[4]) await p.screenshot({ path: `${process.argv[4]}/st${H ? "h" : ""}-blatt-${w}x${h}.png` }); await p.keyboard.press("Escape"); }
  else if (H) R.push({ art: "keine-zeile" });
  if (fe.length) R.push({ art: "pageerror", was: fe[0].slice(0, 90) });
  out.push({ w, h, R }); rot += R.length;
  if (process.argv[4]) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${process.argv[4]}/st${H ? "h" : ""}-${w}x${h}.png`, fullPage: true }); }
  await p.context().close();
}
await b.close(); writeFileSync(process.argv[3], JSON.stringify({ rot, out }, null, 1));
console.log(`MA · Stunden v5 (${process.argv[5] || "app"}) : ${G.length} tailles, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.w + "x" + e.h, JSON.stringify(e.R).slice(0, 300));
