#!/usr/bin/env node
// FIX-TEAM (refus de C : « les pilules doivent faire ≥ 44 ») · SONDE AU DOIGT des pilules et petits boutons de Team,
//  méthode de 2b (scripts/css-mobil/ma-blatt-kreuz-44.mjs) : le dessin garde la taille de la maquette, la CIBLE fait --mx-ziel.
//  elementFromPoint aux 8 points du carré ±21,5 px autour du centre doit tomber sur le bouton (ou dedans) ; un axe
//  où le bouton dépasse déjà 44 px est sondé sur son propre bord. 390 et 1440, vraie app sur le serveur de dev LOCAL.
//  Usage : node pillen-44.cjs [port=5173]  → EXIT 0 si chaque cible tient, EXIT 1 sinon.
const { chromium } = require("playwright");
const ZIELE = [[".mx-tseg button", "onglet"], [".mx-team-push .mx-btn", "Einschalten"], [".mx-team-push .mx-ib0", "Später"],
  [".mx-team-held .mx-acts > .mx-btn", "héros"]];
(async () => {
  const port = process.argv[2] || 5173, fehler = [];
  const b = await chromium.launch();
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
    await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
    await p.goto(`http://localhost:${port}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
    await p.waitForSelector(".maapp"); await p.waitForTimeout(2500);
    await p.locator('[data-anker="ma-tab-chat"]').first().click();
    await p.waitForSelector(".maapp .macontent .mx-team"); await p.waitForTimeout(3500);
    const r = await p.evaluate((ZIELE) => {
      const out = [];
      for (const [sel, name] of ZIELE) {
        const els = [...document.querySelectorAll(".maapp .mx-team " + sel)].filter((e) => e.offsetParent);
        if (!els.length) { out.push(`${name} : absent`); continue; }
        for (const e of els) {
          e.scrollIntoView({ block: "center" });
          const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
          const hx = Math.max(21.5, q.width / 2 - 1), hy = Math.max(21.5, q.height / 2 - 1);
          // WCAG 2.5.5 : une cible de 44 × 44 qui touche le dessin — centrée, ou ancrée au bord haut / bas du dessin
          const mitten = [cy, q.top + 0.5 + hy, q.bottom - 0.5 - hy].filter((m) => m - hy >= q.top - 2 * hy && m + hy <= q.bottom + 2 * hy);
          const fehlt = (my) => [[-hx, -hy], [0, -hy], [hx, -hy], [-hx, 0], [hx, 0], [-hx, hy], [0, hy], [hx, hy]]
            .filter(([dx, dy]) => { const t = document.elementFromPoint(cx + dx, my + dy); return !(t && (t === e || e.contains(t))); });
          const versuche = mitten.map(fehlt), miss = versuche.reduce((a, b) => (b.length < a.length ? b : a));
          if (miss.length) out.push(`${name} « ${(e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 16)} » ${Math.round(q.width)}×${Math.round(q.height)} : ${miss.length}/8 points hors cible`);
        }
      }
      return out;
    }, ZIELE);
    console.log(w, r.length ? r.join("\n    ") : "toutes les cibles ≥ 44");
    for (const x of r) fehler.push(`${w} : ${x}`);
    await p.close();
  }
  await b.close();
  if (fehler.length) process.exitCode = 1;
})();
