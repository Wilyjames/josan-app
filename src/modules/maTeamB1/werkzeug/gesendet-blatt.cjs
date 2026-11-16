#!/usr/bin/env node
// t-mateam · V-08 — SONDE RÉELLE de la feuille de détail « Gesendet » (app locale, démo ordinaire), 390 / 820 / 1440.
// Team › Für dich › Gesendet › première entrée : exigé ① la feuille s'ouvre DANS Team (l'onglet ne change pas) ;
// ② elle tient dans la fenêtre (aucun débordement horizontal, bas visible) ; ③ « Zurück » la ferme et Gesendet est encore là ;
// ④ aucune erreur de page. Sans entrée Gesendet dans la démo : « rien à ouvrir » (EXIT 2). Captures dans $OUT.
const { chromium } = require("playwright");
(async () => {
  const port = process.argv[2] || 5173, out = process.env.OUT || ".", fehler = [];
  const b = await chromium.launch(); let leer = 0;
  for (const [w, h] of [[390, 844], [820, 1180], [1440, 900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
    const pf = []; p.on("pageerror", (e) => pf.push(String(e && e.message)));
    await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`);
    await p.waitForSelector(".maapp", { timeout: 90000 }); await p.waitForTimeout(2500);
    await p.locator(".maapp nav button").filter({ hasText: "Team" }).first().click(); await p.waitForTimeout(2000);
    await p.locator('[data-a="w-tab"][data-v="todo"]').first().click(); await p.waitForTimeout(1500);
    await p.locator('[data-a="w-seg2"][data-v="sent"]').first().click(); await p.waitForTimeout(1500);
    const eintrag = p.locator('.mx-sub[data-a="w-open"]');
    if (!(await eintrag.count())) { leer++; console.log(w, "rien à ouvrir"); await p.close(); continue; }
    await eintrag.first().click(); await p.waitForTimeout(800);
    const m = await p.evaluate(() => {
      const s = document.querySelector('[data-anker="ma-team-b1.gesendet-blatt"] .mx-sheet'); if (!s) return null;
      const r = s.getBoundingClientRect();
      return { links: Math.round(r.left), rechts: Math.round(r.right - document.documentElement.clientWidth), unten: Math.round(r.bottom - innerHeight),
        ueber: s.scrollWidth - s.clientWidth, team: !!document.querySelector(".mx-team") };
    });
    if (!m) fehler.push(`${w}: ① feuille absente`);
    else {
      if (!m.team) fehler.push(`${w}: ① Team a été quitté`);
      if (m.links < 0 || m.rechts > 0 || m.ueber > 1) fehler.push(`${w}: ② déborde ${JSON.stringify(m)}`);
      if (m.unten > 1) fehler.push(`${w}: ② bas hors écran (${m.unten})`);
    }
    await p.screenshot({ path: `${out}/gesendet-blatt-${w}.png` });
    await p.locator('[data-a="w-gesendet-zurueck"]').click(); await p.waitForTimeout(500);
    if (await p.locator('[data-anker="ma-team-b1.gesendet-blatt"]').count()) fehler.push(`${w}: ③ Zurück ne ferme pas`);
    if (!(await p.locator('[data-a="w-seg2"][data-v="sent"][aria-pressed="true"]').count())) fehler.push(`${w}: ③ Gesendet n'est plus là`);
    if (pf.length) fehler.push(`${w}: ④ ${pf.slice(0, 3).join(" | ")}`);
    console.log(w, JSON.stringify(m));
    await p.close();
  }
  await b.close();
  if (fehler.length) { console.error(fehler.join("\n")); process.exit(1); }
  if (leer === 3) { console.log("gesendet-blatt : rien à ouvrir dans la démo"); process.exit(2); }
  console.log("gesendet-blatt : OK"); process.exit(0);
})();
