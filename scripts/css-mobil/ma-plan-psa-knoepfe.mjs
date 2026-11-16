// ============================================================
//  08.11.2026 · MA-DESIGN-2b (C.rel-k4 ti4p) — LA RANGÉE DU PANNEAU DU JOUR (Plan, bureau) : « Problem auf dieser
//  Baustelle melden » / « Kann nicht — Einsatzleitung informieren » / « Notfall » (.mx-sd-links).
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 46, lundi 09.11 11:30) — jamais prod.
//  Rouge si un bouton de la rangée a du TEXTE hors de sa boîte (une ligne au-dessus ou rognée en bas, ou trop large) :
//   — chaque rectangle de ligne du texte (Range.getClientRects) doit tenir dans la boîte du bouton (±1 px) ;
//   — scrollHeight/scrollWidth ≤ client + 1.
//  `--mutant` : remet la hauteur fixe d'origine de la coque (height:40px) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-plan-psa-knoepfe.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-plan-psa-knoepfe.json";
const G = [[1024, 768], [1280, 800], [1440, 900]];
const messen = () => {
  const R = []; const rows = [...document.querySelectorAll(".mx-sd-links")].filter((r) => r.getBoundingClientRect().width);
  if (!rows.length) return [{ art: "fehlt", was: ".mx-sd-links" }];
  for (const row of rows) for (const b of row.querySelectorAll("button")) {
    const bb = b.getBoundingClientRect(); const was = b.textContent.trim().slice(0, 40);
    if (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1) R.push({ art: "scroll", was, s: [b.scrollWidth, b.scrollHeight], c: [b.clientWidth, b.clientHeight] });
    const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.top < bb.top - 1 || r.bottom > bb.bottom + 1 || r.left < bb.left - 1 || r.right > bb.right + 1)
        R.push({ art: "deborde", was, ligne: [Math.round(r.top), Math.round(r.bottom)], boite: [Math.round(bb.top), Math.round(bb.bottom)] });
    }
  }
  return R;
};
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T11:30:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab]").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(2000);
  // À 1024 le panneau du jour ne s'ouvre qu'au clic : on ouvre la Schicht du Mi. 11.11 (celle des images dk-plan), sinon la 1re.
  if (!(await p.locator(".mx-sd-links").first().isVisible().catch(() => false))) {
    const k = p.locator('[data-anker="ma-plan-karte"]'); const mi = k.filter({ hasText: "Hafenblock" });
    await ((await mi.count()) ? mi.first() : k.first()).click(); await p.waitForTimeout(1200);
  }
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-sd-links.mx-q-links button{height:40px}" });
  await p.waitForTimeout(500);
  const r = await p.evaluate(messen); out.tailles[`${w}x${h}`] = r; rot += r.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.length}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
