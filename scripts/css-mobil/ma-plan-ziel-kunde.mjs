// ============================================================
//  08.11.2026 · MA-DESIGN-2b (C.rel-css 1l5g) — PLAN, TÉLÉPHONE : P2 et P3.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, KW 46 « 09. – 15. Nov. », lun. 10:00) — jamais prod.
//   P2  les flèches de semaine (« Vorherige / Nächste Woche ») : boîte ≥ 44 × 44 ET le doigt la touche
//       (elementFromPoint au centre et à ±21 px en x/y rend le bouton) ;
//   P3  le numéro d'Auftrag (« A-2291 ») des cartes : chaque rectangle de son texte tient dans la ligne .mx-sc-k
//       (pas de coupe), et la ligne ne déborde pas (scrollWidth ≤ clientWidth + 1).
//  `--mutant` : remet la coque d'avant (flèches 40 px, ligne en nowrap) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-plan-ziel-kunde.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-plan-ziel-kunde.json";
const G = [[320, 568], [360, 740], [390, 844]];
const messen = () => {
  const R = [];
  for (const lbl of ["Vorherige Woche", "Nächste Woche"]) {
    const b = document.querySelector(`.maapp .mx-wk button[aria-label="${lbl}"]`);
    if (!b) { R.push({ p: "P2", art: "fehlt", was: lbl }); continue; }
    b.scrollIntoView({ block: "center" });
    const r = b.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) R.push({ p: "P2", art: "klein", was: lbl, gr: [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10] });
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (const [x, y] of [[cx, cy], [cx - 21, cy], [cx + 21, cy], [cx, cy - 21], [cx, cy + 21]]) {
      const o = document.elementFromPoint(x, y);
      if (!o || !(o === b || b.contains(o))) { R.push({ p: "P2", art: "daneben", was: lbl, punkt: [Math.round(x - cx), Math.round(y - cy)] }); break; }
    }
  }
  const zeilen = [...document.querySelectorAll(".maapp .mx-sc-k")].filter((z) => /\bA-\d{3,}\b/.test(z.textContent));
  if (!zeilen.length) R.push({ p: "P3", art: "fehlt", was: "A-Nr." });
  for (const z of zeilen) {
    z.scrollIntoView({ block: "center" });
    const zr = z.getBoundingClientRect(); const was = z.textContent.trim().slice(0, 50);
    if (z.scrollWidth > z.clientWidth + 1) R.push({ p: "P3", art: "scroll", was, s: z.scrollWidth, c: z.clientWidth });
    const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const m = /A-\d{3,}/.exec(n.textContent); if (!m) continue;
      const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
      for (const r of rg.getClientRects()) if (r.right > zr.right + 1 || r.left < zr.left - 1 || r.bottom > zr.bottom + 1 || r.top < zr.top - 1)
        R.push({ p: "P3", art: "gekappt", was: m[0], text: [Math.round(r.left), Math.round(r.right)], zeile: [Math.round(zr.left), Math.round(zr.right)] });
    }
  }
  return R;
};
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp nav a, .maapp [role=tab]").filter({ hasText: "Plan" }).first().click(); await p.waitForTimeout(1500);
  for (let i = 0; i < 12 && !(await p.locator(".maapp").innerText()).includes("09. – 15. Nov."); i++) await p.getByRole("button", { name: "Nächste Woche" }).first().click();
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-wk .mx-ib.mx-q-wkziel{width:40px;height:40px;border:0;margin:0}.maapp .mx-sc-k.mx-q-kunde{flex-wrap:nowrap;white-space:nowrap}" });
  await p.waitForTimeout(800);
  const r = await p.evaluate(messen); out.tailles[`${w}x${h}`] = r; rot += r.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.length}`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
