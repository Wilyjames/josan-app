#!/usr/bin/env node
// 08.11.2026 · LAUF 4 · B2 — réserve C.rel-css (tmcd) : « Gelesen & verstanden » n'est jamais recouvert par le pied
// (.mx-comp / .mx-ro) des sous-écrans Team MA, à 320×568, 844×390 et 390×844. Vite sur 5173. EXIT=0 si vert.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch(); let rot = 0;
  for (const [w, h] of [[320, 568], [844, 390], [390, 844]]) for (const v of ["VGruppeB", "VBrettB"]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const base = "http://localhost:5173"; await p.goto(base + "/__x").catch(() => {});
    await p.setContent("<!doctype html><html><head><meta charset=utf-8></head><body></body></html>");
    await p.addScriptTag({ type: "module", content: `import {monte} from "${base}/scripts/maquette/vorschau-mount.jsx";await monte("${base}/src/modules/maTeamB2/__vorschau__/${v}.jsx", null, {});window.__ok=1;` });
    await p.waitForFunction(() => window.__ok === 1); await p.waitForTimeout(400);
    // fait défiler jusqu'au bout : la dernière carte et son bouton sont au plus bas
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const r = await p.evaluate(() => {
      const fuss = document.querySelector(".mx-comp, .mx-ro"); const f = fuss.getBoundingClientRect();
      const cs = getComputedStyle(fuss).position;
      return [...document.querySelectorAll('[data-a="w-todo"]')].map((k) => { const q = k.getBoundingClientRect();
        const ueber = q.bottom > f.top && q.top < f.bottom; // recouvrement vertical
        const mitte = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
        return { ueber, frei: !!(mitte && k.contains(mitte)), pos: cs };
      });
    });
    const schlecht = r.filter((x) => x.ueber || !x.frei).length; rot += schlecht;
    console.log(`${w}x${h} ${v}: boutons ${r.length}, recouverts ${schlecht}, pied position=${r[0] ? r[0].pos : "-"}`);
    await p.close();
  }
  await b.close(); console.log(rot ? "ROUGE " + rot : "VERT"); process.exit(rot ? 1 : 0);
})();
