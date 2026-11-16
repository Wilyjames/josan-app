#!/usr/bin/env node
// ============================================================
//  08.11.2026 · B1-r8 (css B1-m2) — AU BUREAU, le FAB « Neue Nachricht » ne recouvre AUCUNE pastille de non-lus VISIBLE.
//  App réelle ?dev=ma&welt=palette (seed de team.png : la liste dépasse la colonne), onglet Team ; liste en haut, puis défilée
//  au bout. Le rect de chaque .mx-ub est rogné par la zone visible de .mx-tl (ce qui est sous le bord, coupé, ne compte pas) ;
//  rouge si l'un recoupe le rect du FAB, ou si FAB/liste sont absents. Usage : node fab-pastille.cjs [basis] ; EXIT=0 si vert.
//  Mutant : FAB sticky DANS la liste (règle d'origine, sans bande réservée) → ROUGE à 1440 (pastille sous le FAB).
// ============================================================
const { chromium } = require("playwright");
const B = process.argv[2] || "http://localhost:5173";
const G = process.env.GR ? process.env.GR.split(",").map((x) => x.split("x").map(Number)) : [[1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
(async () => {
  const b = await chromium.launch(); let rot = 0;
  for (const [w, h] of G) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    try {
      await p.goto(B + "/ma/team?dev=ma&welt=palette&mid=ma-13", { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
      const k = p.locator('[data-anker="ma-tab-chat"]'); if (await k.count()) await k.first().click(); await p.waitForTimeout(4500);
      for (const wo of ["oben", "unten"]) {
        const r = await p.evaluate((u) => { const l = document.querySelector(".mx-team-dk > .mx-tl"), f = document.querySelector(".mx-team-dk .mx-team-fab");
          if (!l || !f) return null; l.scrollTop = u === "unten" ? l.scrollHeight : 0;
          const L = l.getBoundingClientRect(), F = f.getBoundingClientRect();
          const ub = [...l.querySelectorAll(".mx-ub")].map((e) => e.getBoundingClientRect()).map((q) => ({ l: Math.max(q.left, L.left), t: Math.max(q.top, L.top), r: Math.min(q.right, L.right), b: Math.min(q.bottom, L.bottom) }))
            .filter((q) => q.r > q.l && q.b > q.t);
          return { n: ub.length, hit: ub.filter((q) => q.l < F.right && F.left < q.r && q.t < F.bottom && F.top < q.b).map((q) => Math.round(q.t)), fab: [Math.round(F.top), Math.round(F.bottom)] }; }, wo);
        await p.waitForTimeout(300);
        if (!r) { rot++; console.log(`${w}x${h} ${wo}: FAB ou liste absents`); continue; }
        if (r.hit.length) rot++;
        console.log(`${w}x${h} ${wo}: ${r.n} pastilles visibles, FAB y ${r.fab.join("–")}${r.hit.length ? " — RECOUVRE la pastille à y " + r.hit.join(",") : ""}`);
      }
    } catch (e) { rot++; console.log(`${w}x${h} fehler ${String(e.message).slice(0, 120)}`); }
    await p.close();
  }
  await b.close(); console.log(rot ? "ROUGE " + rot : "VERT"); process.exit(rot ? 1 : 0);
})();
