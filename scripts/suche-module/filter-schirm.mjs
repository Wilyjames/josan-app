// 09.11.2026 · SUCHE-MODULE (reprise, choix « a ») — preuve à l'écran d'un FILTRE au dessin de la barre (démo locale, Administrator, réseau coupé hors 127.0.0.1).
// Usage : node scripts/suche-module/filter-schirm.mjs <dossier> <entrée du menu | /adresse> <aria-label du champ> <frappe> <nom> [port=5311]
// Code 0 = barre `.fsearch-bar` présente, une ligne, aucun défilement horizontal (412/768/1194/1440, clair + sombre), la frappe RÉDUIT le texte de l'écran, « × » vide.
import { chromium } from "../lib/playwright-garde.mjs";
const [OUT = ".", MENU, LABEL, FRAGE, NAME = "filter", PORT = "5311"] = process.argv.slice(2);
const fehler = []; const b = await chromium.launch();
for (const schema of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route((u) => !/^https?:\/\/127\.0\.0\.1/.test(u.toString()) && !/^(data|blob):/.test(u.toString()), (r) => r.abort());
  const p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(schema + " pageerror " + e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?dev=dispo`, { waitUntil: "load" }); await p.waitForTimeout(3500);
  await p.getByText("Administrator", { exact: true }).click(); await p.waitForTimeout(3500);
  await p.evaluate((m) => { if (m.startsWith("/")) { history.pushState(null, "", m + "?dev=dispo"); dispatchEvent(new PopStateEvent("popstate")); return; } const bt = [...document.querySelector(".side").querySelectorAll("button")].find((e) => !e.className && e.innerText.replace(/\s*\d+\s*$/, "").trim() === m); bt && bt.click(); }, MENU);
  await p.waitForTimeout(3500);
  if (schema === "dark") await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  const feld = p.locator(`.fsearch-bar input[aria-label="${LABEL}"]`);
  if (!(await feld.count())) { fehler.push(`${schema} : pas de barre « ${LABEL} »`); await ctx.close(); continue; }
  for (const [w, h] of [[1440, 900], [1194, 834], [768, 1024], [412, 915]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300);
    await feld.first().fill(""); await p.waitForTimeout(300);
    const vor = await p.evaluate(() => document.querySelector("main")?.innerText.length || 0);
    await feld.first().fill(FRAGE); await p.waitForTimeout(500);
    const r = await p.evaluate((lab) => { const de = document.documentElement; const i = [...document.querySelectorAll(".fsearch-bar input")].find((x) => x.getAttribute("aria-label") === lab); const bar = i.closest(".fsearch-bar"); i.scrollIntoView({ block: "center" });
      const mitten = [...bar.children].filter((c) => c.getBoundingClientRect().height > 0).map((c) => { const q = c.getBoundingClientRect(); return q.top + q.height / 2; });
      return { ueber: de.scrollWidth - de.clientWidth, reihe: Math.round(Math.max(...mitten) - Math.min(...mitten)), breit: Math.round(i.getBoundingClientRect().width), x: !!bar.querySelector(".fsearch-x"), nach: document.querySelector("main")?.innerText.length || 0 }; }, LABEL);
    if (r.ueber > 0) fehler.push(`${schema} ${w} : défilement horizontal ${r.ueber}`);
    if (r.reihe > 6) fehler.push(`${schema} ${w} : barre sur plus d'une ligne`);
    if (r.breit < 80) fehler.push(`${schema} ${w} : champ trop étroit (${r.breit}px)`);
    if (!r.x) fehler.push(`${schema} ${w} : pas de « × »`);
    if (!(r.nach < vor)) fehler.push(`${schema} ${w} : la frappe « ${FRAGE} » ne réduit pas l'écran (${vor} → ${r.nach})`);
    if (w === 412 || w === 1440) await p.screenshot({ path: `${OUT}/${NAME}-${schema}-${w}.png` });
  }
  await p.locator(".fsearch-bar .fsearch-x").first().click(); await p.waitForTimeout(300);
  if ((await feld.first().inputValue()) !== "") fehler.push(`${schema} : « × » ne vide pas`);
  await ctx.close();
}
await b.close();
console.log(fehler.length ? fehler.join("\n") : "0 défaut"); process.exit(fehler.length ? 1 : 0);
