#!/usr/bin/env node
// FIX-HEUTE · 08.11.2026 — deux sondes fermées par A (17:05Z), gardées comme bancs au navigateur.
//  ① n°12 « Diese Woche » à 320 px : chaque pastille PEINTE (cellule moins ses bords transparents) est dans la carte
//     (la règle des 44 px prime : bord contre bord est accepté) ;
//  ② cloche à 1440 pendant la bannière « Neue Benachrichtigung » : 0 px de déplacement (rect et pixels), avant/pendant.
// Usage : node scripts/fix-heute/sonde-woche-glocke.cjs [port=5173] [--mutant woche|glocke]
//  (serveur `npx vite` du même arbre, monde palette DEV). Code 0 = vert ; 1 = rouge. Le mutant DOIT rougir.
const { chromium } = require("playwright");
const { PNG } = require("pngjs");
const args = process.argv.slice(2);
const mi = args.indexOf("--mutant"); const mutant = mi >= 0 ? args.splice(mi, 2)[1] : "";
const port = args[0] || "5173";
const MUT = {
  // la pastille reprend toute la cellule (bords transparents ôtés) : elle déborde de la carte à 320
  woche: ".maapp .mx-day{border-width:0 !important}",
  // l'enveloppe de la cloche ne s'efface plus pendant la bannière et décale la cloche d'1 px
  glocke: ".maapp .mx-top .nbell-wrap:has(> .nbell-ruf){display:block !important;margin-top:1px}",
};
async function seite(b, w) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T06:40:00+01:00"));
  await p.goto(`http://localhost:${port}/ma/heute?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".maapp .nbell", { timeout: 90000 }); await p.waitForTimeout(2000);
  const k = p.locator(".mx-tabbar button, .mx-side nav button").filter({ hasText: /^\s*Heute/ }).last(); if (await k.count()) await k.click();
  await p.waitForSelector(".mx-week", { timeout: 30000 }); await p.waitForTimeout(1500);
  if (MUT[mutant]) await p.addStyleTag({ content: MUT[mutant] });
  return p;
}
(async () => {
  const b = await chromium.launch(); const rot = [];
  // ① n°12
  const p1 = await seite(b, 320);
  const w = await p1.evaluate(() => {
    const wk = document.querySelector(".mx-week"); const card = wk.closest(".mx-card").getBoundingClientRect();
    return { card: [card.left, card.right], pillen: [...wk.querySelectorAll(".mx-day")].map((d) => { const r = d.getBoundingClientRect(), c = getComputedStyle(d);
      return [r.left + parseFloat(c.borderLeftWidth), r.right - parseFloat(c.borderRightWidth)]; }), scroll: document.documentElement.scrollWidth - innerWidth };
  });
  for (const [l, r] of w.pillen) if (l < w.card[0] - 0.5 || r > w.card[1] + 0.5) rot.push(`n°12 : pastille ${l.toFixed(1)}–${r.toFixed(1)} hors de la carte ${w.card.map((x) => x.toFixed(1)).join("–")}`);
  if (w.scroll > 0) rot.push(`n°12 : défilement horizontal ${w.scroll} px`);
  await p1.close();
  // ② cloche
  const p2 = await seite(b, 1440);
  const mess = async () => ({ r: await p2.evaluate(() => Object.values(document.querySelector(".nbell").getBoundingClientRect().toJSON()).slice(0, 4).map((x) => Math.round(x * 100) / 100).join(",")),
    png: PNG.sync.read(await p2.locator(".nbell").screenshot()) });
  const vor = await mess();
  await p2.evaluate(() => { const d = document.createElement("div"); d.className = "nbell-ruf";
    d.innerHTML = '<button type="button" class="nbell-ruf-b"><span class="nbell-ruf-k">Neue Benachrichtigung</span><span class="nbell-ruf-t">Sonde</span></button><button type="button" class="nbell-ruf-x">×</button>';
    document.querySelector(".nbell-wrap").appendChild(d); });
  await p2.waitForTimeout(1500);
  const mit = await mess();
  if (vor.r !== mit.r) rot.push(`cloche : ${vor.r} → ${mit.r}`);
  else { let n = 0; for (let i = 0; i < vor.png.data.length; i += 4) if (Math.abs(vor.png.data[i] - mit.png.data[i]) + Math.abs(vor.png.data[i + 1] - mit.png.data[i + 1]) + Math.abs(vor.png.data[i + 2] - mit.png.data[i + 2]) > 30) n++;
    if (n) rot.push(`cloche : ${n} pixel(s) changé(s)`); }
  await b.close();
  console.log(JSON.stringify({ mutant: mutant || null, woche320: w, glocke: [vor.r, mit.r], rot }));
  process.exit(rot.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
