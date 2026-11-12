// ============================================================
//  08.11.2026 · MA-DESIGN-2b (C.rel-css 9nzm ①, jeton CSS A 12:58Z sur la coque : ma-app.js L141-144) — Heute,
//  « Diese Woche » : chaque jour (.mx-day) est une cible d'au moins 44 × 44 (la cellule entière), aucune cellule n'en
//  chevauche une autre, la page ne défile pas en largeur (scrollWidth = clientWidth), et la pastille visible garde sa
//  taille d'avant, (largeur − 96)/7 ; les cellules tiennent dans la rangée et dans l'écran.
//  App réelle sur le serveur de dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 10:00) — jamais prod. 320/360/390/430.
//  `--mutant` : remet l'écart de 6 px de la coque d'avant — la sonde DOIT voir rouge.
//  PEINT (A 13:58Z, J1) : background-clip = padding-box sur chaque jour (aujourd'hui compris), écart visible > 0 entre
//  pastilles voisines, chaque pastille peinte dans la carte. `--kurz` : le raccourci `background:` remis (clip → border-box)
//  — la sonde DOIT voir rouge.
//  `--modul=<fichier>` : sert ce ma-app.js à la place de la coque (le mutant du générateur : sortie SANS le bloc 2b).
//  Usage : node scripts/css-mobil/ma-heute-woche-tage.mjs [url] [sortie.json] [--mutant] [--modul=<fichier>]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync, readFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const KURZ = args.includes("--kurz"); const pos = args.filter((a) => !a.startsWith("--"));
const MODUL = (args.find((a) => a.startsWith("--modul=")) || "").slice(8) || null;
const BASIS = pos[0] || "http://localhost:5179"; const AUS = pos[1] || "ma-heute-woche-tage.json";
const G = [[320, 568], [360, 740], [390, 844], [430, 932]];
const messen = () => {
  const R = []; const tage = [...document.querySelectorAll('.maapp [data-anker="start.ma.woche"] .mx-day')];
  if (tage.length !== 7) R.push({ art: "anzahl", n: tage.length });
  const rs = tage.map((t) => t.getBoundingClientRect());
  // ce qui est PEINT : la boîte de padding si le fond est coupé au padding, sinon toute la cellule
  const karte = tage[0] && tage[0].closest('[data-anker="start.ma.woche"]'); const kq = karte && karte.getBoundingClientRect();
  const peint = tage.map((t, i) => { const cs = getComputedStyle(t); const clip = cs.backgroundClip;
    const l = clip === "border-box" ? rs[i].left : rs[i].left + parseFloat(cs.borderLeftWidth); const r = clip === "border-box" ? rs[i].right : rs[i].right - parseFloat(cs.borderRightWidth);
    return { clip, l, r, heute: t.classList.contains("today") }; });
  peint.forEach((q, i) => {
    if (q.clip !== "padding-box") R.push({ art: "clip", i, clip: q.clip, heute: q.heute });
    if (i && q.l - peint[i - 1].r < 0.5) R.push({ art: "kleben", i, luecke: Math.round((q.l - peint[i - 1].r) * 10) / 10 });
    if (kq && (q.l < kq.left - 0.5 || q.r > kq.right + 0.5)) R.push({ art: "ueber-karte", i, l: Math.round(q.l), r: Math.round(q.r), k: [Math.round(kq.left), Math.round(kq.right)] });
  });
  rs.forEach((r, i) => {
    if (r.width < 43.5 || r.height < 43.5) R.push({ art: "klein", i, gr: [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10] });
    if (i && rs[i - 1].right > r.left + 0.5) R.push({ art: "ueberlappt", i, um: Math.round((rs[i - 1].right - r.left) * 10) / 10 });
    const cs = getComputedStyle(tage[i]); const pille = r.width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    // la pastille d'avant (gap 6, carte = écran − 2 × 16, padding 14) : (largeur − 96) / 7 — elle ne change pas
    // sous ~330 px, 7 cellules de 44 ne tiennent pas dans la carte (écran − 32) : la pastille se réduit pour rester dedans
    const vorher = Math.min((innerWidth - 96) / 7, innerWidth - 32 - 6 * 44);
    const b0 = tage[i].querySelector("b"); if (b0 && b0.getBoundingClientRect().width > pille + 0.5) R.push({ art: "inhalt-breiter", i, b: Math.round(b0.getBoundingClientRect().width) });
    if (Math.abs(pille - vorher) > 0.6) R.push({ art: "pille", i, pille: Math.round(pille * 10) / 10, vorher: Math.round(vorher * 10) / 10 });
    if (r.left < -0.5 || r.right > innerWidth + 0.5) R.push({ art: "ausserhalb", i, l: Math.round(r.left), r: Math.round(r.right) });
  });
  const reihe = tage[0] && tage[0].parentElement; if (reihe) { const q = reihe.getBoundingClientRect(); const cs = getComputedStyle(reihe);
    const innen = q.right - parseFloat(cs.paddingRight); if (rs[rs.length - 1].right > innen + 0.5) R.push({ art: "reihe-ueberlauf", um: Math.round(rs[rs.length - 1].right - innen) }); }
  const d = document.scrollingElement; if (d.scrollWidth > d.clientWidth) R.push({ art: "hscroll", s: d.scrollWidth, c: d.clientWidth });
  return { R, luecken: peint.slice(1).map((q, i) => Math.round((q.l - peint[i].r) * 10) / 10), zellen: rs.map((r) => Math.round(r.width * 10) / 10), pillen: tage.map((t, i) => { const cs = getComputedStyle(t); return Math.round((rs[i].width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth)) * 10) / 10; }) };
};
const b = await chromium.launch(); const out = { mutant: MUTANT || KURZ || !!MODUL, ...(KURZ ? { kurz: "raccourci background remis" } : {}), ...(MODUL ? { modul: "générateur sans le bloc 2b" } : {}), tailles: {} }; let rot = 0;
for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T10:00:00+01:00"));
  if (MODUL) await p.route(/\/src\/styles\/ma-app\.js/, (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: readFileSync(MODUL, "utf8") }));
  await p.goto(BASIS + "/?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  await p.locator(".maapp nav button, .maapp .mx-side button").filter({ hasText: "Heute" }).first().click();
  await p.waitForSelector('.maapp [data-anker="start.ma.woche"]', { timeout: 30000 }); await p.waitForTimeout(1200);
  if (MUTANT) await p.addStyleTag({ content: ".maapp .mx-week{gap:6px!important}" });
  if (KURZ) await p.addStyleTag({ content: ".maapp .mx-week .mx-day{background:var(--grund)}.maapp .mx-week .mx-day.today{background:var(--mx-nacht)}" });
  await p.waitForTimeout(300);
  const r = await p.evaluate(messen); out.tailles[`${w}x${h}`] = r; rot += r.R.length; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log(`${MUTANT ? "MUTANT " : ""}ROUGE ${rot} · ` + Object.entries(out.tailles).map(([k, v]) => `${k}:${v.R.length} [${v.zellen[0]}/${v.pillen[0]}]`).join(" "));
process.exit(MUTANT ? (rot > 0 ? 0 : 1) : (rot ? 1 : 0));
