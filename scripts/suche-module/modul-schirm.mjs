// 09.11.2026 · SUCHE-MODULE — preuve à l'écran d'une recherche de module (démo locale, Administrator, réseau coupé hors 127.0.0.1).
// Usage : node scripts/suche-module/modul-schirm.mjs <dossier> <entrée du menu> <modulId> <frappe> [port=5311]
//   ex. node scripts/suche-module/modul-schirm.mjs /tmp/x Unterkunft unterkunft milan
// Code 0 = barre présente, une ligne (412/768/1194/1440), résultats, aucun défilement horizontal, clair + sombre,
//          et le 1er résultat ouvre son écran, positionné sur une ligne de la même catégorie.
import { chromium } from "../lib/playwright-garde.mjs";
const [OUT = ".", MENU, MODUL, FRAGE, PORT = "5311"] = process.argv.slice(2);
const fehler = []; const b = await chromium.launch();
for (const schema of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route((u) => !/^https?:\/\/127\.0\.0\.1/.test(u.toString()) && !/^(data|blob):/.test(u.toString()), (r) => r.abort());
  const p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(schema + " pageerror " + e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?dev=dispo`, { waitUntil: "load" }); await p.waitForTimeout(3500);
  await p.getByText("Administrator", { exact: true }).click(); await p.waitForTimeout(3500);
  // Une entrée qui commence par « / » est une ADRESSE (écran sans entrée de menu propre, ex. /qmcockpit) : même porte que la recherche.
  await p.evaluate((m) => { if (m.startsWith("/")) { history.pushState(null, "", m + "?dev=dispo"); dispatchEvent(new PopStateEvent("popstate")); return; } const bt = [...document.querySelector(".side").querySelectorAll("button")].find((e) => !e.className && e.innerText.replace(/\s*\d+\s*$/, "").trim() === m); bt && bt.click(); }, MENU);
  await p.waitForTimeout(3000);
  if (schema === "dark") await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  const sel = `[data-modulsuche="${MODUL}"]`; const feld = p.locator(`${sel} input`);
  if (!(await feld.count())) { fehler.push(`${schema} : pas de barre ${MODUL}`); await ctx.close(); continue; }
  for (const [w, h] of [[1440, 900], [1194, 834], [768, 1024], [412, 915]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(300);
    await feld.fill(""); await feld.fill(FRAGE); await p.waitForTimeout(400);
    const r = await p.evaluate((sel) => { const de = document.documentElement; const bar = document.querySelector(`${sel} .fsearch-bar`); const top = bar.getBoundingClientRect().top + window.scrollY;
      const mitten = [...bar.children].filter((c) => c.getBoundingClientRect().height > 0).map((c) => { const q = c.getBoundingClientRect(); return q.top + q.height / 2; });
      return { ueber: de.scrollWidth - de.clientWidth, reihe: Math.round(Math.max(...mitten) - Math.min(...mitten)), n: document.querySelectorAll(`${sel} .msuche-o`).length, top: Math.round(top) }; }, sel);
    if (r.ueber > 0) fehler.push(`${schema} ${w} : défilement horizontal ${r.ueber}`);
    if (r.reihe > 6) fehler.push(`${schema} ${w} : barre sur plus d'une ligne`);
    if (!r.n) fehler.push(`${schema} ${w} : aucun résultat pour « ${FRAGE} »`);
    if (w === 412 || w === 1440) await p.screenshot({ path: `${OUT}/${MODUL}-${schema}-${w}.png` });
  }
  await p.setViewportSize({ width: 1440, height: 900 });
  await feld.fill(FRAGE); await p.waitForTimeout(400);
  const k = await p.locator(`${sel} .msuche-o`).first().getAttribute("data-schluessel");
  await p.locator(`${sel} .msuche-o`).first().click(); await p.waitForTimeout(1800);
  const m = await p.evaluate(() => document.querySelector('[data-suchziel="an"]')?.getAttribute("data-such-key") || null);
  if (!m || m.split(":")[0] !== String(k).split(":")[0]) fehler.push(`${schema} ouvrir : résultat ${k}, marqué ${m}`);
  if (schema === "light") await p.screenshot({ path: `${OUT}/${MODUL}-ziel-1440.png` });
  await ctx.close();
}
await b.close();
console.log(fehler.length ? fehler.join("\n") : "0 défaut"); process.exit(fehler.length ? 1 : 0);
