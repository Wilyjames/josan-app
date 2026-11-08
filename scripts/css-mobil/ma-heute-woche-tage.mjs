// ============================================================
//  08.11.2026 · MA-DESIGN-2b (C.rel-css 9nzm ①, jeton CSS A 12:58Z sur la coque : ma-app.js L141-144) — Heute,
//  « Diese Woche » : chaque jour (.mx-day) est une cible d'au moins 44 × 44 (la cellule entière), aucune cellule n'en
//  chevauche une autre, la page ne défile pas en largeur (scrollWidth = clientWidth), et la pastille visible garde sa
//  taille d'avant, (largeur − 96)/7 ; les cellules tiennent dans la rangée et dans l'écran.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 10:00) — jamais prod. 320/360/390/430.
//  `--mutant` : remet l'écart de 6 px de la coque d'avant — la sonde DOIT voir rouge.
//  `--modul=<fichier>` : sert ce ma-app.js à la place de la coque (le mutant du générateur : sortie SANS le bloc 2b).
//  Usage : node scripts/css-mobil/ma-heute-woche-tage.mjs [url] [sortie.json] [--mutant] [--modul=<fichier>]
// ============================================================
import { createRequire } from "node:module"; import { writeFileSync, readFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const MODUL = (args.find((a) => a.startsWith("--modul=")) || "").slice(8) || null;
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-heute-woche-tage.json";
const G = [[320, 568], [360, 740], [390, 844], [430, 932]];
const messen = () => {
  const R = []; const tage = [...document.querySelectorAll('.maapp [data-anker="start.ma.woche"] .mx-day')];
  if (tage.length !== 7) R.push({ art: "anzahl", n: tage.length });
  const rs = tage.map((t) => t.getBoundingClientRect());
  rs.forEach((r, i) => {
    if (r.width < 43.5 || r.height < 43.5) R.push({ art: "klein", i, gr: [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10] });
    if (i && rs[i - 1].right > r.left + 0.5) R.push({ art: "ueberlappt", i, um: Math.round((rs[i - 1].right - r.left) * 10) / 10 });
    const cs = getComputedStyle(tage[i]); const pille = r.width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    // la pastille d'avant (gap 6, carte = écran − 2 × 16, padding 14) : (largeur − 96) / 7 — elle ne change pas
    const vorher = (innerWidth - 96) / 7;
    if (Math.abs(pille - vorher) > 0.6) R.push({ art: "pille", i, pille: Math.round(pille * 10) / 10, vorher: Math.round(vorher * 10) / 10 });
    if (r.left < -0.5 || r.right > innerWidth + 0.5) R.push({ art: "ausserhalb", i, l: Math.round(r.left), r: Math.round(r.right) });
  });
  const reihe = tage[0] && tage[0].parentElement; if (reihe) { const q = reihe.getBoundingClientRect(); const cs = getComputedStyle(reihe);
    const innen = q.right - parseFloat(cs.paddingRight); if (rs[rs.length - 1].right > innen + 0.5) R.push({ art: "reihe-ueberlauf", um: Math.round(rs[rs.length - 1].right - innen) }); }
  const d = document.scrollingElement; if (d.scrollWidth > d.clientWidth) R.push({ art: "hscroll", s: d.scrollWidth, c: d.clientWidth });
  return { R, zellen: rs.map((r) => Math.round(r.width * 10) / 10), pillen: tage.map((t, i) => { const cs = getComputedStyle(t); return Math.round((rs[i].width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth)) * 10) / 10; }) };
};
const b = await chromium.launch(); const out = { mutant: MUTANT || !!MODUL, ...(MODUL ? { modul: "générateur sans le bloc 2b" } : {}), tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  if (MODUL) await p.route(/\/src\/styles\/ma-app\.js/, (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: readFileSync(MODUL, "utf8") }));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Heute" }).first().click();
  await p.waitForSelector('.maapp [data-anker="start.ma.woche"]', { timeout: 30000 }); await p.waitForTimeout(1200);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-week{gap:6px!important}" });
  await p.waitForTimeout(300);
  const r = await p.evaluate(messen); out.tailles[`${w}x${h}`] = r; rot += r.R.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.R.length} [${v.zellen[0]}/${v.pillen[0]}]`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
