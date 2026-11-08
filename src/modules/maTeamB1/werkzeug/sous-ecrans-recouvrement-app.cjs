#!/usr/bin/env node
// ============================================================
//  08.11.2026 · B1-r4 — le banc sous-ecrans-recouvrement de B2 (claude/ma-design-b2 eb4c056640, scripts/ma-nav/) rejoué
//  DANS L'APP (réserve tmcd de C.rel-css) : app réelle ?demo=ma, onglet Team par la barre, conteneur TeamMaB1 monté dans
//  .macontent (comme tap-team.cjs), VRAI tap sur la ligne (gruppe / brett) → sous-écran de B2 par import statique.
//  Rouge : un bouton « Gelesen & verstanden » ([data-a="w-todo"]) recoupe le pied .mx-comp / .mx-ro, ou n'est pas libre
//  en son centre, après défilement jusqu'au bout. 320×568, 568×320, 844×390 (paysage), 390×844. Rouge aussi si AUCUN
//  bouton n'a été vu (banc vide). Usage : node sous-ecrans-recouvrement-app.cjs [basis]. EXIT=0 si vert.
// ============================================================
const { chromium } = require("playwright");
const B = process.argv[2] || "http://localhost:5173";
const G = [[320, 568], [568, 320], [844, 390], [390, 844]], ZEILEN = ["gruppe:demo-g1", "gruppe:demo-g2", "brett"];
(async () => {
  const b = await chromium.launch(); let rot = 0, gesehen = 0;
  for (const [w, h] of G) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); const p = await ctx.newPage();
    try {
      await p.goto(B + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
      const k = p.locator('[data-anker="ma-tab-chat"]'); if (await k.count()) await k.first().click(); await p.waitForTimeout(1500);
      for (const z of ZEILEN) {
        await p.evaluate(() => { const a = document.getElementById("b1-vue"); if (a) a.remove(); window.__ok = 0; });
        await p.addScriptTag({ type: "module", content: `import { monteIn } from "${B}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
          const c = document.querySelector(".maapp .macontent"); for (const k of c.children) k.style.display = "none";
          const d = document.createElement("div"); d.id = "b1-vue"; c.appendChild(d); window.__b1d = d;
          const halte = () => { const n = window.__b1d, cc = document.querySelector(".maapp .macontent"); if (!n || !cc) return;
            if (n.parentNode !== cc) cc.appendChild(n); for (const k of cc.children) if (k !== n && k.style.display !== "none") k.style.display = "none"; };
          new MutationObserver(halte).observe(document.body, { childList: true, subtree: true });
          await monteIn(d, "${B}/src/modules/maTeamB1/__vorschau__/VTeamMaB1.jsx?" + Date.now()); window.__ok = 1;` });
        await p.waitForFunction(() => window.__ok === 1 && document.querySelector('#b1-vue [data-a="w-tab"]'), null, { timeout: 60000 });
        await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf, .toast, .toasts")) x.style.display = "none"; });
        const sel = `#b1-vue [data-a="w-open"][data-v="${z}"]`;
        const m = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" });
          const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
        if (!m) { rot++; console.log(`${w}x${h} ${z}: ligne absente`); continue; }
        await p.touchscreen.tap(m.x, m.y); await p.waitForTimeout(2000);
        await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf, .toast, .toasts")) x.style.display = "none";
          window.scrollTo(0, document.documentElement.scrollHeight); for (const e of document.querySelectorAll("#b1-vue *")) if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = e.scrollHeight; });
        await p.waitForTimeout(400);
        // (a) défilé jusqu'au bout, SANS bouger : tout bouton visible ne recoupe pas le pied et est libre (réserve tmcd) ;
        // (b) chaque bouton amené au centre (le geste réel) : libre en son centre (ni pied, ni en-tête, ni barre).
        const r = await p.evaluate(() => {
          const fuss = document.querySelector("#b1-vue .mx-comp, #b1-vue .mx-ro");
          const pruef = (k, wo) => { const ff = fuss ? fuss.getBoundingClientRect() : null; const q = k.getBoundingClientRect();
            const ueber = !!ff && q.bottom > ff.top && q.top < ff.bottom && q.right > ff.left && q.left < ff.right;
            const o = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2);
            const was = o ? [o, o.parentElement].filter(Boolean).map((x) => x.tagName + "." + String(x.className || "").slice(0, 30) + (x.dataset.anker ? "[" + x.dataset.anker + "]" : "")).join(" < ") : "rien";
            return { wo, ueber, frei: !!(o && k.contains(o)), was, y: Math.round(q.top) }; };
          const ks = [...document.querySelectorAll('#b1-vue [data-a="w-todo"]')];
          // « visible au bout » = centre entre le bas de l'en-tête collant (header.mx-top) et le bas de l'écran ; un bouton à demi
          // passé sous l'en-tête EN HAUT est un défilement normal (la réserve vise le pied, en bas) — son recoupement avec le pied
          // reste contrôlé sans exception.
          const hd = document.querySelector(".maapp header.mx-top"); const top = hd ? hd.getBoundingClientRect().bottom : 0;
          const aus = ks.filter((k) => { const q = k.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight; }).map((k) => {
            const q = k.getBoundingClientRect(), m = q.top + q.height / 2, x = pruef(k, "bout"); if (m <= top || m >= innerHeight) x.frei = true; return x; });
          for (const k of ks) { k.scrollIntoView({ block: "center", behavior: "instant" }); aus.push(pruef(k, "centre")); }
          return aus;
        });
        const schlecht = r.filter((x) => x.ueber || !x.frei); rot += schlecht.length; gesehen += r.filter((x) => x.wo === "centre").length;
        console.log(`${w}x${h} ${z}: boutons ${r.filter((x) => x.wo === "centre").length} (${r.filter((x) => x.wo === "bout").length} visibles au bout), recouverts ${schlecht.length}${schlecht.length ? " " + JSON.stringify(schlecht) : ""}`);
      }
    } catch (e) { rot++; console.log(`${w}x${h} fehler ${String(e.message).slice(0, 120)}`); }
    await ctx.close();
  }
  await b.close(); if (!gesehen) { rot++; console.log("aucun bouton « Gelesen & verstanden » vu : banc vide"); }
  console.log(rot ? "ROUGE " + rot : "VERT (" + gesehen + " boutons)"); process.exit(rot ? 1 : 0);
})();
