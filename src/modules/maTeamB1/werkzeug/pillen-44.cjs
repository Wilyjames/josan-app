#!/usr/bin/env node
// FIX-TEAM (refus de C : « les pilules doivent faire ≥ 44 ») · SONDE AU DOIGT des pilules et petits boutons de Team,
//  méthode de 2b (scripts/css-mobil/ma-blatt-kreuz-44.mjs) : le dessin garde la taille de la maquette, la CIBLE fait --mx-ziel.
//  elementFromPoint aux 8 points du carré ±21,5 px autour du centre doit tomber sur le bouton (ou dedans) ; un axe
//  où le bouton dépasse déjà 44 px est sondé sur son propre bord. 390 et 1440, vraie app sur le serveur de dev LOCAL.
//  FIX-TEAM option (a) de A : la rangée .mx-tseg passe au-dessus de l'en-tête collant (z 6). Gardes : en clair ET en sombre,
//  les boutons de l'en-tête (cloche, menu…) restent atteignables au doigt (8 points, même règle), et une fois la page
//  défilée de 300 px, AUCUN point de l'en-tête ne tombe sur la rangée (elle glisse dessous, jamais par-dessus).
//  Usage : node pillen-44.cjs [port=5173]  → EXIT 0 si chaque cible tient, EXIT 1 sinon.
const { chromium } = require("playwright");
const ZIELE = [["header.mx-top button", "en-tête", true], [".mx-tseg button", "onglet"], [".mx-team-push .mx-btn", "Einschalten"], [".mx-team-push .mx-ib0", "Später"],
  [".mx-team-held .mx-acts > .mx-btn", "héros"]];
(async () => {
  const port = process.argv[2] || 5173, fehler = [];
  const b = await chromium.launch();
  for (const [w, thema] of [[390, "light"], [390, "dark"], [1440, "light"], [1440, "dark"]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin", colorScheme: thema });
    await p.clock.setFixedTime(new Date("2026-11-09T05:30:00Z"));
    await p.goto(`http://localhost:${port}/ma/team?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
    await p.waitForSelector(".maapp");
    if (thema === "dark") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await p.waitForTimeout(2500);
    await p.locator('[data-anker="ma-tab-chat"]').first().click();
    await p.waitForSelector(".maapp .macontent .mx-team"); await p.waitForTimeout(3500);
    const r = await p.evaluate((ZIELE) => {
      const out = [];
      for (const [sel, name, aussen] of ZIELE) {
        const els = [...document.querySelectorAll(aussen ? ".maapp " + sel : ".maapp .mx-team " + sel)].filter((e) => e.offsetParent);
        if (!els.length) { out.push(`${name} : absent`); continue; }
        for (const e of els) {
          if (!aussen) e.scrollIntoView({ block: "center" }); else window.scrollTo(0, 0);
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
      // défilé : l'en-tête collant reste au-dessus de la rangée
      const h = document.querySelector("header.mx-top");
      if (h && getComputedStyle(h).position === "sticky") {
        window.scrollTo(0, 300); const q = h.getBoundingClientRect(), seg = document.querySelector(".maapp .mx-team .mx-tseg");
        let n = 0;
        for (let x = q.left + 4; x < q.right; x += 12) for (let y = q.top + 2; y < q.bottom; y += 6) { const t = document.elementFromPoint(x, y); if (seg && t && seg.contains(t)) n++; }
        if (n) out.push(`défilé de 300 px : ${n} point(s) de l'en-tête tombent sur la rangée d'onglets`);
        window.scrollTo(0, 0);
      }
      return out;
    }, ZIELE);
    console.log(w, thema, r.length ? r.join("\n    ") : "toutes les cibles ≥ 44");
    for (const x of r) fehler.push(`${w} ${thema} : ${x}`);
    await p.close();
  }
  await b.close();
  if (fehler.length) process.exitCode = 1;
})();
