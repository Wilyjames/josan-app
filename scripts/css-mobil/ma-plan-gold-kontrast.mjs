// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A, inventaire MA M16) — PLAN : contraste de « 150 SA » (.mx-fnc.v) et de « vorbei »
//  (KW passée, .mx-wk-c b i ; carte passée, .mx-stc.p), en clair ET en sombre (data-theme="dark"), ≥ 4,5:1.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 45 — la semaine passée montre « vorbei »).
//  Couleur du texte mêlée au fond par l'opacité des parents ; fond = 1er parent opaque.
//  `--mutant` : remet --mx-gold-tief sur les deux libellés (l'état d'avant) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-plan-gold-kontrast.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-plan-gold-kontrast.json";
const messen = () => {
  const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const zahl = (c) => c.match(/[\d.]+/g).map(Number);
  const bg = (e) => { for (let x = e; x; x = x.parentElement) { const c = zahl(getComputedStyle(x).backgroundColor); if ((c[3] ?? 1) > 0.5) return c; } return [0, 0, 0]; };
  const o = []; const w = document.createTreeWalker(document.querySelector(".maapp"), NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.textContent.trim(); if (t !== "vorbei" && t !== "150 SA") continue;
    const e = n.parentElement; if (!e.getClientRects().length) continue;
    let op = 1; for (let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity;
    const f = zahl(getComputedStyle(e).color), g = bg(e); const m = [0, 1, 2].map((i) => f[i] * op + g[i] * (1 - op));
    const a = lum(m), d = lum(g); o.push({ t, wo: e.tagName + "." + e.className, k: Math.round(((Math.max(a, d) + 0.05) / (Math.min(a, d) + 0.05)) * 100) / 100 });
  }
  return o;
};
const b = await chromium.launch(); const out = { mutant: MUTANT, faelle: {} }; let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const w of [390, 1269]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 });
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  await p.waitForTimeout(2000);
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Vorherige Woche" }).first().click(); await p.waitForTimeout(1200);
  if (MUTANT) await p.addStyleTag({ content: ".maapp :is(.mx-fnc.v,.mx-wk-c b i){color:var(--mx-gold-tief)!important}" });
  const r = await p.evaluate(messen);
  const fall = { n: r.length, min: Math.min(...r.map((x) => x.k)), texte: [...new Set(r.map((x) => x.t))], unter: r.filter((x) => x.k < 4.5) };
  if (!fall.texte.includes("vorbei") || !fall.texte.includes("150 SA")) fall.unter.push({ fehlt: true });
  out.faelle[`${thema}-${w}`] = fall; rot += fall.unter.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.faelle).map(([k, v]) => `${k}:min ${v.min}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
