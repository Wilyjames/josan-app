// ============================================================
//  07.11.2026 · T2-a étape 3 — CONTRÔLE RESPONSIVE des formulaires v31 (AntragModal),
//  condition d acceptation (le propriétaire, INFO xxhb) : 320, 375, 414, 768, 1024, 1440, 568×320, 844×390.
//  App réelle sur le serveur de dev LOCAL (`npx vite --port 5199`, harnais `?demo=ma`, données démo
//  locales) — jamais prod ni staging. Mesure : défilement horizontal, formulaire dans la largeur,
//  chaque bouton et champ atteignable (premier sous le doigt), texte réellement coupé, cartes sur une
//  même colonne, chevauchements (Art, Von/Bis, encadré, actions), bouton d envoi présent.
//  Usage : node scripts/css-mobil/v31-antrag-responsive.mjs [url] [sortie.json] [dossier-images]
//  Code de sortie : 0 = vert, 1 = au moins un rouge.
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = (await import("../lib/playwright-garde.mjs"));

const BASIS = process.argv[2] || "http://localhost:5199";
const AUS = process.argv[3] || "v31-responsive.json";
const BILDER = process.argv[4] || null;
const GROESSEN = [[320, 640], [375, 812], [414, 896], [768, 1024], [1024, 768], [1440, 900], [568, 320], [844, 390]];
const TYPEN = ["urlaub", "krank", "gespraech", "sonstige"];
const warte = (p, ms) => p.waitForTimeout(ms);

function messen() {
  const R = [];
  const W = innerWidth, H = innerHeight;
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const name = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).join(".") : "") + (e.textContent ? ` « ${e.textContent.trim().slice(0, 30)} »` : "");
  if (document.documentElement.scrollWidth > W + 1) R.push({ art: "quer", was: `scrollWidth ${document.documentElement.scrollWidth} > ${W}` });
  const modal = document.querySelector(".maapp .modal") || document.querySelector(".modal");
  if (!modal) return { R: [{ art: "kein-modal" }], n: 0 };
  const mr = modal.getBoundingClientRect();
  if (mr.left < -1 || mr.right > W + 1) R.push({ art: "modal-breite", was: `${Math.round(mr.left)}..${Math.round(mr.right)} / ${W}` });
  if (modal.scrollWidth > modal.clientWidth + 1) R.push({ art: "modal-quer", was: `${modal.scrollWidth} > ${modal.clientWidth}` });
  // Chaque élément de saisie ou bouton : dans la largeur, atteignable (amené dans la vue, il est le premier sous le doigt).
  const ziele = [...modal.querySelectorAll("button, input:not([type=file]), textarea, label.filebtn, .jw")].filter(vis);
  for (const e of ziele) {
    e.scrollIntoView({ block: "center", inline: "nearest" });
    const r = e.getBoundingClientRect();
    if (r.left < -1 || r.right > W + 1) { R.push({ art: "hors-largeur", wo: name(e), was: `${Math.round(r.left)}..${Math.round(r.right)}` }); continue; }
    const x = Math.min(W - 1, Math.max(0, r.left + Math.min(r.width / 2, 12))), y = Math.min(H - 1, Math.max(0, r.top + r.height / 2));
    const oben = document.elementFromPoint(x, y);
    if (!oben || !(e === oben || e.contains(oben) || oben.contains(e) || (e.tagName === "INPUT" && oben.closest("label") && oben.closest("label").contains(e)) || (oben.closest(".jw") && e.closest(".jw") === oben.closest(".jw"))))
      R.push({ art: "verdeckt", wo: name(e), was: oben ? name(oben) : "rien" });
  }
  // Texte coupé dans une case qui masque (ellipsis / overflow hidden).
  for (const e of modal.querySelectorAll("*")) {
    if (!vis(e) || !e.childElementCount && !e.textContent.trim()) continue;
    const cs = getComputedStyle(e);
    if (!(cs.overflowX === "hidden" || cs.overflowX === "clip" || cs.textOverflow === "ellipsis")) continue;
    // Coupé = un texte RÉEL dépasse la boîte (un pseudo-élément décoratif ne compte pas).
    const er = e.getBoundingClientRect();
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) {
      if (!t.textContent.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(t);
      const tr = rg.getBoundingClientRect();
      if (tr.width && (tr.right > er.right + 1 || tr.left < er.left - 1)) { R.push({ art: "coupe", wo: name(e), was: t.textContent.trim().slice(0, 30) }); break; }
    }
  }
  // Frères qui se chevauchent dans la grille Art et la ligne Von/Bis.
  for (const g of modal.querySelectorAll(".antrag-art, .antrag-spanne, .m-actions, .antrag-ziel")) {
    const k = [...g.children].filter(vis).map((c) => c.getBoundingClientRect());
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) {
      const a = k[i], b = k[j];
      const s = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      if (s > 4) R.push({ art: "chevauche", wo: name(g), was: `${i}×${j} ${Math.round(s)} px²` });
    }
  }
  // Alignement : les cartes du formulaire (libellés, grille Art, encadré, champs) sur une même colonne.
  const kol = [...modal.children].filter((c) => vis(c) && !c.matches(".modal-h, .m-actions, .linkbtn, .hint, [role=alert]") && c.getBoundingClientRect().width > 40).map((c) => [c, c.getBoundingClientRect()]);
  if (kol.length) {
    const ref = kol.find(([c]) => c.matches("textarea, .row2, label.filebtn")) || kol[0];
    for (const [c, r] of kol) if (Math.abs(r.left - ref[1].left) > 2 || Math.abs(r.right - ref[1].right) > 2) R.push({ art: "aligne", wo: name(c), was: `${Math.round(r.left)}..${Math.round(r.right)} ≠ ${Math.round(ref[1].left)}..${Math.round(ref[1].right)}` });
  }
  // Le bouton d'envoi : visible une fois en bas du formulaire.
  const senden = modal.querySelector(".m-actions .btn-prim");
  if (!senden) R.push({ art: "kein-senden" });
  return { R, n: ziele.length, senden: senden ? senden.textContent.trim() : "" };
}

const b = await chromium.launch();
const ergebnis = [];
let rot = 0;
if (BILDER) mkdirSync(BILDER, { recursive: true });
for (const [w, h] of GROESSEN) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 900, hasTouch: w < 900 });
  const p = await ctx.newPage();
  await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "networkidle", timeout: 60000 });
  await warte(p, 2500);
  for (const typ of TYPEN) {
    await p.evaluate(() => { history.pushState({}, "", "/ma/antr" + location.search); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); });
    await warte(p, 1200);
    const da = await p.evaluate((t) => { const e = document.querySelector(`[data-testid="antrag-${t}"]`); if (!e) return false; e.click(); return true; }, typ);
    if (!da) { ergebnis.push({ w, h, typ, R: [{ art: "pas-de-bouton" }] }); rot++; continue; }
    await warte(p, 700);
    if (typ === "urlaub" || typ === "krank") {
      const felder = p.locator(".modal .antrag-spanne input");
      if (await felder.count() >= 2) {
        await felder.nth(0).fill("2026-11-02").catch(() => {}); await felder.nth(1).fill("2026-11-13").catch(() => {});
        await p.locator(".modal .modal-h b").click().catch(() => {}); await warte(p, 400);
      }
    }
    const m = await p.evaluate(messen);
    const tage = await p.evaluate(() => (document.querySelector(".modal .antrag-tage") || {}).textContent || "");
    const ziel = await p.evaluate(() => (document.querySelector(".modal .antrag-ziel") || {}).textContent || "");
    ergebnis.push({ w, h, typ, ...m, tage, ziel });
    rot += m.R.length;
    if (BILDER) await p.screenshot({ path: `${BILDER}/${typ}-${w}x${h}.png`, fullPage: false });
    await p.evaluate(() => { const x = document.querySelector(".modal .m-x"); if (x) x.click(); });
    await warte(p, 300);
  }
  await ctx.close();
}
await b.close();
writeFileSync(AUS, JSON.stringify({ basis: BASIS, groessen: GROESSEN, typen: TYPEN, rot, ergebnis }, null, 2));
console.log(`v31 responsive : ${ergebnis.length} mesures, ${rot} rouge(s)`);
for (const e of ergebnis) if (e.R.length) console.log(`${e.w}x${e.h} ${e.typ} : ${e.R.map((r) => r.art + (r.wo ? " " + r.wo : "") + (r.was ? " (" + r.was + ")" : "")).join(" ; ")}`);
process.exit(rot ? 1 : 0);
