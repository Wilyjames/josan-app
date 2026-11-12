// ============================================================
//  07.11.2026 · T2-a — MJ-R1 / MJ-R2 (C.rel-dt oj0b) : le bouton flottant « Neue Nachricht »
//  (.chat-fab, onglet Team du MA) ne couvre ni le J (.jd-knopf) ni une modale.
//  App réelle, serveur de dev LOCAL (`npx vite`, ?demo=ma) — jamais prod ni staging.
//  Aux 8 tailles (320, 375, 414, 768, 1024, 1440, 568×320, 844×390) :
//   ① le centre du J est le J ; ② le centre du FAB est le FAB ; ③ leurs boîtes ne se touchent pas ;
//   ④ modale ouverte (Urlaub, par « Einreichen ») : le centre du FAB n'est plus le FAB ;
//   ⑤ les boutons de la barre du bas sont chacun premiers sous le doigt.
//  Usage : node scripts/css-mobil/t2a-team-fab.mjs [url] [sortie.json]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const BASIS = process.argv[2] || "http://localhost:5199", AUS = process.argv[3] || "t2a-team-fab.json";
const GROESSEN = [[320, 640], [375, 812], [414, 896], [768, 1024], [1024, 768], [1440, 900], [568, 320], [844, 390]];
const messen = () => {
  const R = []; const box = (e) => e && e.getBoundingClientRect();
  const mitte = (e) => { const r = box(e); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); };
  const sicht = (e) => { if (!e) return false; const r = box(e); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" && Number(cs.opacity) > 0.05; };
  const j = document.querySelector(".jd-knopf"), fab = document.querySelector(".chat-fab");
  if (!sicht(fab)) R.push({ art: "kein-fab" });
  if (sicht(j)) { const o = mitte(j); if (!o || !(o === j || j.contains(o))) R.push({ art: "J-verdeckt", was: o ? (o.className || o.tagName) : "rien" }); }
  if (sicht(fab)) { const o = mitte(fab); if (!o || !(o === fab || fab.contains(o))) R.push({ art: "FAB-verdeckt", was: o ? (o.className || o.tagName) : "rien" }); }
  if (sicht(j) && sicht(fab)) { const a = box(j), b = box(fab); if (!(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)) R.push({ art: "J×FAB", was: `J ${Math.round(a.top)}..${Math.round(a.bottom)} FAB ${Math.round(b.top)}..${Math.round(b.bottom)}` }); }
  for (const k of document.querySelectorAll(".tabbar button")) { if (!sicht(k)) continue; const o = mitte(k); if (!o || !(o === k || k.contains(o))) R.push({ art: "tabbar-verdeckt", was: k.textContent.trim() + " ← " + (o ? o.className : "rien") }); }
  return { R, j: sicht(j), fab: sicht(fab), zFab: fab ? getComputedStyle(fab).zIndex : null };
};
const b = await chromium.launch(); const erg = []; let rot = 0;
for (const [w, h] of GROESSEN) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 }); const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(2500);
  await p.click('[data-anker="ma-tab-chat"]'); await p.waitForTimeout(1500);
  await p.evaluate(() => { for (const x of document.querySelectorAll(".toast .x, .toast button, [data-anker=toast-zu]")) x.click(); });
  const m = await p.evaluate(messen);
  // ④ une modale ouverte depuis Team (« Einreichen » → Urlaub)
  let modal = null;
  const ein = p.locator('[data-anker="ma-einreichen"], button:has-text("Einreichen")').first();
  if (await ein.count()) {
    await ein.click().catch(() => {}); await p.waitForTimeout(700);
    const u = p.locator('[data-anker="ma-einreichen.urlaub"], .cak-zeile:has-text("Urlaub"), button:has-text("Urlaub")').first();
    if (await u.count()) { await u.click().catch(() => {}); await p.waitForTimeout(900); }
    modal = await p.evaluate(() => {
      const bg = document.querySelector(".modal-bg"); const fab = document.querySelector(".chat-fab");
      if (!bg) return { offen: false };
      if (!fab) return { offen: true, fabWeg: true };
      const r = fab.getBoundingClientRect(); const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { offen: true, fabOben: !!o && (o === fab || fab.contains(o)) };
    });
    if (modal.offen && modal.fabOben) m.R.push({ art: "FAB-über-Modal" });
    if (!modal.offen) m.R.push({ art: "kein-modal" });
  } else m.R.push({ art: "kein-einreichen" });
  erg.push({ w, h, ...m, modal }); rot += m.R.length; await ctx.close();
}
await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, groessen: GROESSEN, rot, erg }, null, 1));
console.log(`Team FAB : ${erg.length} mesures, ${rot} rouge(s)`); for (const e of erg) if (e.R.length) console.log(`${e.w}x${e.h} : ${e.R.map((r) => r.art + (r.was ? " (" + r.was + ")" : "")).join(" ; ")}`);
process.exit(rot ? 1 : 0);
