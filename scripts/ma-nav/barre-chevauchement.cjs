#!/usr/bin/env node
// 08.11.2026 · LAUF 4 · B2 — banc « la barre MA ne se laisse recouvrir par rien » (C.rel-css B1/M1).
// Dans l'app réelle (vite, ?dev=ma), à 390×844, 768×1024 et 844×390 :
//   ① aucun recouvrement entre .mx-tabbar et .jd-knopf / .chat-fab (rectangles visibles) ;
//   ② le point au centre de l'onglet Material appartient à l'onglet Material, et le tap l'ouvre.
// Usage : node scripts/ma-nav/barre-chevauchement.cjs [port=5173]  → EXIT=0 si tout passe, 1 sinon.
const { chromium } = require("playwright");
const port = process.argv[2] || "5173";
const TAILLES = [[390, 844], [768, 1024], [844, 390]];
const ONGLETS_FAB = ["chat", "stunden"]; // .chat-fab n'est pas monté sur heute / plan

const recouvre = (a, b) => !!(a && b) && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

(async () => {
  const b = await chromium.launch();
  let rot = 0;
  for (const [w, h] of TAILLES) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:${port}/?dev=ma&mid=dorian-hellmann`);
    await p.waitForSelector(".mx-tabbar", { timeout: 30000 });
    await p.waitForTimeout(600);
    const rect = (sel) => p.evaluate((s) => {
      const e = document.querySelector(s);
      if (!e) return null;
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      if (!r.width || !r.height || cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return null;
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    }, sel);
    const pruefe = async (wo) => {
      const bar = await rect(".mx-tabbar");
      for (const sel of [".jd-knopf", ".chat-fab"]) {
        const r = await rect(sel);
        const schlecht = recouvre(bar, r);
        if (schlecht) rot++;
        console.log(`${w}x${h} ${wo} ${sel}: ${r ? `bas ${Math.round(r.y + r.h)} / barre haut ${Math.round(bar.y)}` : "absent"} → ${schlecht ? "RECOUVRE" : "ok"}`);
      }
    };
    await pruefe("heute");
    for (const id of ONGLETS_FAB) {
      await p.click(`.mx-tabbar button[data-anker="ma-tab-${id}"]`);
      await p.waitForTimeout(400);
      await pruefe(id);
    }
    // ② le tap au centre de l'onglet Material
    const m = await p.evaluate(() => {
      const btns = [...document.querySelectorAll(".mx-tabbar button")];
      const t = btns.find((x) => /Material/.test(x.textContent));
      const r = t.getBoundingClientRect(); const cx = r.x + r.width / 2; const cy = r.y + r.height / 2;
      const oben = document.elementFromPoint(cx, cy);
      return { cx, cy, eigen: !!(oben && t.contains(oben)), oben: oben ? oben.className && String(oben.className).slice(0, 40) : null };
    });
    await p.mouse.click(m.cx, m.cy);
    await p.waitForTimeout(400);
    const offen = await p.evaluate(() => {
      const t = [...document.querySelectorAll(".mx-tabbar button")].find((x) => /Material/.test(x.textContent));
      return t && t.getAttribute("aria-current") === "page";
    });
    const gut = m.eigen && offen;
    if (!gut) rot++;
    console.log(`${w}x${h} tap Material : point sur l'onglet=${m.eigen}${m.eigen ? "" : ` (dessus : ${m.oben})`}, ouvert=${offen} → ${gut ? "ok" : "ROUGE"}`);
    await p.close();
  }
  await b.close();
  console.log(rot ? `ROUGE : ${rot}` : "VERT");
  process.exit(rot ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
