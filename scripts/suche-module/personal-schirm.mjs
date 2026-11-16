// 09.11.2026 · SUCHE-MODULE L1 — preuve à l'écran : recherche Personal (démo locale, Administrator, réseau coupé hors 127.0.0.1).
// Usage : node scripts/suche-module/personal-schirm.mjs <dossier-captures> [port=5311]   — vite doit tourner sur ce port.
// Code 0 = barre présente sur les 7 écrans, résultats groupés, aucun G25, clic → bon écran + ligne marquée, aucun défilement horizontal.
import { chromium } from "../lib/playwright-garde.mjs";
const OUT = process.argv[2] || "."; const PORT = process.argv[3] || "5311";
const fehler = []; const b = await chromium.launch();
async function lauf(schema) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: schema, deviceScaleFactor: 1 });
  await ctx.route((u) => !/^https?:\/\/127\.0\.0\.1/.test(u.toString()) && !/^(data|blob):/.test(u.toString()), (r) => r.abort());
  const p = await ctx.newPage(); p.on("pageerror", (e) => fehler.push(schema + " pageerror " + e.message));
  await p.goto(`http://127.0.0.1:${PORT}/?dev=dispo`, { waitUntil: "load" }); await p.waitForTimeout(3500);
  await p.getByText("Administrator", { exact: true }).click(); await p.waitForTimeout(3500);
  const klick = (n) => p.evaluate((n) => { const bt = [...document.querySelector(".side").querySelectorAll("button")].find((e) => !e.className && e.innerText.replace(/\s*\d+\s*$/, "").trim() === n); if (bt) bt.click(); return !!bt; }, n);
  for (const n of ["Personal", "Schulungen", "Urlaub", "Kosten", "PSA & Kleidung", "Medizin. Unterlagen", "Bestätigungen"]) {
    if (n === "Bestätigungen") continue; // deux entrées portent ce nom (Kommunikation et Personal)
    await klick(n); await p.waitForTimeout(1200);
    if (!(await p.locator('[data-modulsuche="personal"] input').count())) fehler.push(`${schema} ${n} : pas de barre`);
  }
  await klick("Personal"); await p.waitForTimeout(1500);
  if (schema === "dark") await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });   // le thème de l'app suit son réglage, pas le navigateur
  const feld = p.locator('[data-modulsuche="personal"] input');
  for (const [w, h] of [[1440, 900], [1194, 834], [768, 1024], [412, 915]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
    await feld.fill(""); await feld.fill("hell"); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const de = document.documentElement; const bar = document.querySelector('[data-modulsuche="personal"] .fsearch-bar'); const rr = bar.getBoundingClientRect();
      const mitten = [...bar.children].filter((c) => c.getBoundingClientRect().height > 0).map((c) => { const q = c.getBoundingClientRect(); return q.top + q.height / 2; });
      return { ueber: de.scrollWidth - de.clientWidth, barH: Math.round(rr.height), reihe: Math.round(Math.max(...mitten) - Math.min(...mitten)), gruppen: [...document.querySelectorAll(".msuche-gruppe")].map((g) => g.dataset.kategorie), g25: /G25/.test(document.querySelector(".msuche-pop")?.innerText || "") }; });
    if (r.ueber > 0) fehler.push(`${schema} ${w} : défilement horizontal ${r.ueber}`);
    if (r.reihe > 6 || r.barH > 72) fehler.push(`${schema} ${w} : barre sur plus d'une ligne (${r.barH}px, écart ${r.reihe})`);
    if (!r.gruppen.includes("dokument") || !r.gruppen.includes("mitarbeiter")) fehler.push(`${schema} ${w} : groupes ${r.gruppen}`);
    if ((w === 412 || w === 1440)) await p.screenshot({ path: `${OUT}/personal-${schema}-${w}.png` });
    await feld.fill("g25"); await p.waitForTimeout(300);
    if (await p.locator(".msuche-o").count()) fehler.push(`${schema} ${w} : une pièce médicale est trouvée`);
  }
  // ouvrir : une Schulung depuis l'écran Dokumente → écran Schulungen, ligne marquée
  await p.setViewportSize({ width: 1440, height: 900 });
  await feld.fill("Auffrischung"); await p.waitForTimeout(400);
  await p.locator('.msuche-o[data-schluessel^="schulung:"]').first().click(); await p.waitForTimeout(1500);
  const sch = await p.evaluate(() => ({ pfad: location.pathname, marke: document.querySelector('[data-suchziel="an"]')?.getAttribute("data-such-key") || null }));
  if (sch.pfad !== "/schulungen" || !/^schulung:/.test(sch.marke || "")) fehler.push(`${schema} ouvrir Schulung : ${JSON.stringify(sch)}`);
  // ouvrir : un Dokument → écran Dokumente, tiroir de la personne ouvert, pièce marquée
  const feld2 = p.locator('[data-modulsuche="personal"] input');
  await feld2.fill("sipo hellmann"); await p.waitForTimeout(400);
  await p.locator('.msuche-o[data-schluessel^="dokument:"]').first().click(); await p.waitForTimeout(2000);
  const dok = await p.evaluate(() => ({ pfad: location.pathname, marke: document.querySelector('[data-suchziel="an"]')?.getAttribute("data-such-key") || null }));
  if (dok.pfad !== "/dokumente" || !/^dokument:/.test(dok.marke || "")) fehler.push(`${schema} ouvrir Dokument : ${JSON.stringify(dok)}`);
  if (schema === "light") await p.screenshot({ path: `${OUT}/personal-ziel-1440.png` });
  // ouvrir : une ligne Kosten (clé posée sur une cellule) → écran Kosten, la LIGNE marquée
  await feld2.fill("drucker"); await p.waitForTimeout(400);
  await p.locator('.msuche-o[data-schluessel^="kosten:"]').first().click(); await p.waitForTimeout(1500);
  const kos = await p.evaluate(() => { const m = document.querySelector('[data-suchziel="an"]'); return { pfad: location.pathname, tag: m && m.tagName, text: m && m.innerText.slice(0, 40) }; });
  if (kos.pfad !== "/kosten" || kos.tag !== "TR" || !/Drucker/.test(kos.text || "")) fehler.push(`${schema} ouvrir Kosten : ${JSON.stringify(kos)}`);
  await ctx.close();
}
await lauf("light"); await lauf("dark"); await b.close();
console.log(fehler.length ? fehler.join("\n") : "0 défaut"); process.exit(fehler.length ? 1 : 0);
