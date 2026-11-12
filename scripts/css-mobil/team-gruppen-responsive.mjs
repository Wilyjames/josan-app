// 07.11.2026 · team-gruppen (B.dispo) · les groupes de l'onglet Team sur l'app réelle (dev `npx vite`, ?demo=dispo → Teamleiter → Team ;
// données de démonstration ERFUNDEN, jamais prod/staging), 14 tailles. Trois vues : la bande, le fil (fenêtre), « Gruppe verwalten ».
// Contrôles :
//   quer       défilement horizontal de la page
//   hors-ecran un élément hors fenêtre (sauf dans une rangée qui défile, overflow-x auto)
//   coupe      un texte réellement coupé (plage de texte qui dépasse une boîte overflow hidden/clip ou ellipsis)
//   fenetre    la fenêtre (.modal) dépasse l'écran
//   verdeckt   un champ ou un bouton n'est pas le premier sous le doigt une fois amené dans la vue
//   ueber-modal un élément hors de la fenêtre (FAB, J, barre) se trouve au-dessus de .modal-bg (z 50)
//   cible      un bouton de moins de 32 px de haut
// Usage : node scripts/css-mobil/team-gruppen-responsive.mjs <url> <sortie.json> [images]
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (await import("../lib/playwright-garde.mjs"));

const BASIS = process.argv[2] || "http://localhost:5204", AUS = process.argv[3] || "team-gruppen-responsive.json", BILDER = process.argv[4] || null;
const GROESSEN = [[320, 568], [568, 320], [360, 640], [375, 667], [667, 375], [390, 844], [844, 390], [414, 896], [896, 414], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];

function messen(sicht) {
  const R = []; const W = innerWidth, H = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 2 && r.height > 2 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const name = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).join(".") : "") + (e.dataset && e.dataset.anker ? `[${e.dataset.anker}]` : "");
  const inRangee = (e, bis) => { for (let a = e.parentElement; a && a !== bis; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if (ox === "auto" || ox === "scroll") return true; } return false; };
  if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: document.documentElement.scrollWidth + " > " + W });
  const wurzel = sicht === "band" ? document.querySelector('[data-anker="team.gruppen"]') : [...document.querySelectorAll(".modal.tg-fenster")].pop();
  if (!wurzel) return [{ art: "fehlt", was: sicht }];
  if (sicht !== "band") {
    const r = wurzel.getBoundingClientRect();
    if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) R.push({ art: "fenetre", was: `${Math.round(r.left)},${Math.round(r.top)}..${Math.round(r.right)},${Math.round(r.bottom)} / ${W}×${H}` });
    // rien hors de la fenêtre au-dessus du voile : on sonde les coins et le bas de l'écran
    const bg = wurzel.closest(".modal-bg");
    for (const [x, y] of [[W - 30, H - 30], [W - 30, H - 90], [30, H - 30], [W / 2, H - 20], [W - 30, 30]]) {
      const o = document.elementFromPoint(x, y);
      if (o && bg && !bg.contains(o)) R.push({ art: "ueber-modal", wo: name(o), was: `${Math.round(x)},${Math.round(y)}` });
    }
  }
  for (const e of wurzel.querySelectorAll("*")) {
    if (!vis(e)) continue;
    const r = e.getBoundingClientRect();
    if (sicht === "band" && !inRangee(e, wurzel) && (r.right > W + 1 || r.left < -1)) R.push({ art: "hors-ecran", wo: name(e), was: `${Math.round(r.left)}..${Math.round(r.right)}` });
    const cs = getComputedStyle(e);
    if (cs.textOverflow === "ellipsis" || cs.overflowX === "hidden" || cs.overflowX === "clip") {
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
      for (let t = w.nextNode(); t; t = w.nextNode()) {
        if (!t.textContent.trim() || inRangee(t.parentElement, e) || t.parentElement.getBoundingClientRect().width <= 2) continue;
        const g = document.createRange(); g.selectNodeContents(t); const q = g.getBoundingClientRect();
        if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) { R.push({ art: "coupe", wo: name(e), was: t.textContent.trim().slice(0, 30) }); break; }
      }
    }
  }
  const ziele = [...wurzel.querySelectorAll("button, textarea, input:not([type=file]), label.tg-datei")].filter(vis);
  for (const e of ziele) {
    e.scrollIntoView({ behavior: "instant", block: "center", inline: "nearest" });
    const r = e.getBoundingClientRect();
    if (e.tagName === "BUTTON" && !e.classList.contains("m-x") && r.height < 32) R.push({ art: "cible", wo: name(e), was: Math.round(r.height) + " px" });
    if (sicht === "band" && inRangee(e, wurzel)) continue;
    const x = Math.min(W - 1, Math.max(0, r.left + Math.min(r.width / 2, 12))), y = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
    const o = document.elementFromPoint(x, y);
    const ok = o && (o === e || e.contains(o) || o.contains(e) || (o.closest("label") && o.closest("label").contains(e)));
    if (!ok) R.push({ art: "verdeckt", wo: name(e), was: o ? name(o) : "rien" });
  }
  return R;
}

const b = await chromium.launch();
const erg = []; let rot = 0;
if (BILDER) mkdirSync(BILDER, { recursive: true });
for (const [w, h] of GROESSEN) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle", timeout: 60000 }); await p.waitForTimeout(1000);
  await p.getByText("Teamleiter", { exact: true }).first().click({ timeout: 8000 }); await p.waitForTimeout(2000);
  await p.evaluate(() => { const x = document.querySelector('.mobbar [data-view="showroom"]') || document.querySelector('[data-view="showroom"]'); if (x) x.click(); });
  await p.waitForTimeout(1800);
  const R = [];
  const band = await p.evaluate(messen, "band"); R.push(...band.map((r) => ({ ...r, sicht: "band" })));
  if (BILDER) await p.screenshot({ path: `${BILDER}/gruppen-${w}x${h}-band.png` });
  // le fil de l'Unterweisung (une Nachricht avec Lesebestätigung)
  await p.locator('[data-anker="team.gruppe"]').filter({ hasText: "Unterweisung" }).first().click().catch(() => {});
  await p.waitForTimeout(700);
  const faden = await p.evaluate(messen, "faden"); R.push(...faden.map((r) => ({ ...r, sicht: "faden" })));
  if (BILDER) await p.screenshot({ path: `${BILDER}/gruppen-${w}x${h}-faden.png` });
  await p.locator('[data-anker="team.gruppe.verwalten"]').click().catch(() => {});
  await p.waitForTimeout(700);
  const verw = await p.evaluate(messen, "verwalten"); R.push(...verw.map((r) => ({ ...r, sicht: "verwalten" })));
  if (BILDER) await p.screenshot({ path: `${BILDER}/gruppen-${w}x${h}-verwalten.png` });
  erg.push({ w, h, R }); rot += R.length;
  await ctx.close();
}
await b.close();
writeFileSync(AUS, JSON.stringify({ basis: BASIS, groessen: GROESSEN, rot, erg }, null, 1));
console.log(`Team-Gruppen : ${GROESSEN.length} tailles, ${rot} rouge(s)`);
for (const e of erg) if (e.R.length) console.log(`${e.w}x${e.h} : ` + e.R.map((r) => `${r.sicht}:${r.art}${r.wo ? " " + r.wo : ""}${r.was ? " (" + r.was + ")" : ""}`).join(" ; "));
process.exit(rot ? 1 : 0);
