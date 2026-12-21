// ============================================================
//  08.11.2026 · MA-DESIGN-2b (C.rel-css 9nzm ②) — Plan, feuille / panneau de la Schicht : la rangée « PSA & Sicherheit »
//  (summary du détail) est une cible de --mx-ziel (44 px) — zone invisible centrée de M20, le dessin ne bouge pas — et
//  rien n'y est rogné (leçon ti4p) : le titre tient dans la rangée, le titre n'est pas coupé (h4 : scrollHeight ≤ clientHeight
//  + 1), et le doigt la touche : elementFromPoint au centre et à ±21,5 px en y rend la rangée (règle de 1b, ziel-44).
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 46, lun. 10:00) — jamais prod.
//  Tailles : 320 / 360 / 390 (feuille) et 1024 / 1280 / 1440 (panneau du bureau).
//  `--mutant` : retire la zone (::after) — la rangée retombe à 20–23 px de cible : la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-plan-psa-summary.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-plan-psa-summary.json";
const G = [[320, 568], [360, 740], [390, 844], [1024, 768], [1280, 800], [1440, 900]];
const messen = () => {
  const R = []; const ss = [...document.querySelectorAll(".maapp details.mx-q-stretch > summary")].filter((x) => x.getClientRects().length && /PSA/.test(x.textContent));
  if (!ss.length) return [{ art: "fehlt" }];
  for (const s of ss) {
    s.scrollIntoView({ block: "center", behavior: "instant" });
    const r = s.getBoundingClientRect(); const h = Math.round(r.height * 10) / 10;
    // rognage : le TITRE (h4) ne doit pas être coupé (la zone ::after déborde exprès : le scrollHeight de la rangée ne dit rien)
    const t4 = s.querySelector("h4"); if (t4 && t4.scrollHeight > t4.clientHeight + 1) R.push({ art: "rogne", s: t4.scrollHeight, c: t4.clientHeight });
    const h4 = s.querySelector("h4"); if (h4) { const q = h4.getBoundingClientRect(); if (q.top < r.top - 1 || q.bottom > r.bottom + 1) R.push({ art: "titel-raus", t: [Math.round(q.top), Math.round(q.bottom)], r: [Math.round(r.top), Math.round(r.bottom)] }); }
    const cx = r.left + Math.min(60, r.width / 2), cy = r.top + r.height / 2;
    for (const y of [cy, cy - 21.5, cy + 21.5]) { const o = document.elementFromPoint(cx, y); if (!o || !(o === s || s.contains(o))) { R.push({ art: "daneben", dy: Math.round(y - cy), h }); break; } }
  }
  return R;
};
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: "*{scroll-behavior:auto!important}" });
  for (const x of await p.locator(".nbell-ruf-x").all()) await x.click().catch(() => {});
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(1800);
  if (!(await p.locator(".mx-sd-links").first().isVisible().catch(() => false))) { await p.locator('[data-anker="ma-plan-karte"]').first().click(); await p.waitForTimeout(1200); }
  if (MUTANT) await p.addStyleTag({ content: ".maapp details.mx-q-stretch > summary::after{display:none!important}" });
  await p.waitForTimeout(400);
  const r = await p.evaluate(messen); out.tailles[`${w}x${h}`] = r; rot += r.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.length}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
