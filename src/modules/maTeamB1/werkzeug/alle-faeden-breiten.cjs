#!/usr/bin/env node
// t-mateam · revue en profondeur (CSS) — chaque fil de la liste Team s'ouvre sans déborder, aux trois tailles (390 / 820 / 1440).
// Pour chaque ligne (.mx-trow[data-a=w-open]) : ouvrir ; exigé : aucune barre horizontale de page, l'écran ouvert (fil, groupe,
// Brett, Sakra) tient dans la largeur, sa saisie (s'il en a une) aussi, « Zurück » ramène la liste ; aucune erreur de page.
// Usage : node alle-faeden-breiten.cjs [port=5173]  → EXIT 0 / 1.
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 5173, fehler = [];
  const b = await chromium.launch();
  for (const [w, h] of [[390, 844], [820, 1180], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
    const pf = []; p.on("pageerror", (e) => pf.push(String(e && e.message)));
    await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`);
    await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2500);
    await p.locator(".maapp nav button").filter({ hasText: "Team" }).first().click(); await p.waitForTimeout(2000);
    const n = await p.locator(".mx-trow[data-a=w-open]").count();
    const gesehen = [];
    for (let i = 0; i < n; i++) {
      const zeile = p.locator(".mx-trow[data-a=w-open]").nth(i);
      if (!(await zeile.count())) break;
      const name = ((await zeile.innerText()).split("\n")[0] || "").slice(0, 30);
      await zeile.click(); await p.waitForTimeout(1200);
      const m = await p.evaluate(() => {
        const doc = document.documentElement;
        const sel = '[data-anker="ma-team-b1.fil"], [data-anker="ma-team-b1.dispo"], .mx-team-gruppe, .mx-team-sakra, .mx-team-brett, .mx-chat';
        const offen = [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0);
        const raus = offen.map((e) => { const r = e.getBoundingClientRect(); return Math.round(Math.max(0, r.right - doc.clientWidth, -r.left)); });
        const comp = offen.map((e) => e.querySelector(".mx-comp")).filter(Boolean).map((c) => c.scrollWidth - c.clientWidth);
        return { seite: doc.scrollWidth - doc.clientWidth, raus: Math.max(0, ...raus), comp: Math.max(0, ...comp), offen: offen.length };
      });
      gesehen.push([name, m]);
      if (m.seite > 1) fehler.push(`${w} « ${name} » : barre horizontale de page (${m.seite})`);
      if (m.raus > 1) fehler.push(`${w} « ${name} » : écran ouvert hors largeur (${m.raus})`);
      if (m.comp > 1) fehler.push(`${w} « ${name} » : saisie déborde (${m.comp})`);
      const zurueck = p.locator('.mx-ch-h [aria-label="Zurück"], .mx-ch-h [data-a="w-back"]').first();
      if (w < 1024) { if (await zurueck.count()) { await zurueck.click(); await p.waitForTimeout(800); } else fehler.push(`${w} « ${name} » : pas de Zurück`); }
      if (!(await p.locator(".mx-trow[data-a=w-open]").count())) { fehler.push(`${w} « ${name} » : la liste ne revient pas`); break; }
    }
    if (pf.length) fehler.push(`${w}: erreurs de page : ${pf.slice(0, 3).join(" | ")}`);
    console.log(w, n, "lignes", JSON.stringify(gesehen));
    await p.close();
  }
  await b.close();
  if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
  console.log("alle-faeden-breiten : OK"); process.exit(0);
})();
