// ============================================================
//  08.11.2026 · MA-DESIGN-2c — CHARTE PREMIUM, icônes et émoticônes de Plan et Stunden (A 15:05Z).
//  Tout signe-image de l'écran (émoticône, glyphe ✓ ✕ → ↩ ⚠, SVG d'icône) est mesuré sur l'app réelle du serveur de
//  dev LOCAL (?dev=ma&welt=palette, MA-13, lun. 09.11 07:30) — jamais staging ni prod — en clair ET en sombre :
//   · carre   : le glyphe est dessiné comme le caractère de secours U+E000 (carré vide, « tofu ») ;
//   · rogne   : sa boîte dépasse celle d'un ancêtre qui coupe (overflow ≠ visible) ;
//   · aligne  : son centre vertical s'écarte de plus de 2 px du centre de la ligne de texte qu'il accompagne ;
//   · taille  : une émoticône hors du composant de la palette (.mx-emo), donc à la taille et à la ligne du texte
//               qui l'entoure, ou un SVG d'icône non carré ;
//   · nue     : une émoticône couleur hors .mx-emo.
//  Écrans : Plan (liste, panneau de la 1re Schicht, feuille LN) et Stunden ; 320 / 390 / 1440.
//  `--mutant` : la règle .mx-emo est neutralisée (display:inline, taille du texte) — la sonde DOIT voir rouge.
//  Usage : node scripts/css-mobil/ma-plan-ikonen.mjs [url] [sortie.json] [--mutant]
// ============================================================
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const args = process.argv.slice(2); const MUTANT = args.includes("--mutant"); const pos = args.filter((a) => !a.startsWith("--"));
const BASIS = pos[0] || "http://localhost:5173"; const AUS = pos[1] || "ma-plan-ikonen.json";
const G = [[320, 700], [390, 844], [1440, 900]];

/** Dans la page : tous les signes-images visibles sous `wurzel`. */
function messen(wurzel) {
  const R = []; const ok = { n: 0 }; const groesse = [];
  const root = document.querySelector(wurzel); if (!root) return { fehlt: wurzel };
  const PIK = /\p{Extended_Pictographic}/u; const SYM = /[✓✕×→↩⚠]/u;
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; const cx = cv.getContext("2d", { willReadFrequently: true });
  const bild = (ch, font) => { cx.clearRect(0, 0, 64, 64); cx.font = font; cx.fillStyle = "#000"; cx.textBaseline = "middle"; cx.fillText(ch, 4, 32); return cx.getImageData(0, 0, 64, 64).data.join(","); };
  const sichtbar = (r) => r.width > 0 && r.height > 0;
  const kappt = (el, r) => {
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a); const coupe = (o) => o === "hidden" || o === "clip"; if (!coupe(s.overflowX) && !coupe(s.overflowY)) continue;   // une zone qui DÉFILE ne coupe pas
      const q = a.getBoundingClientRect();
      if (r.left < q.left - 0.5 || r.right > q.right + 0.5 || r.top < q.top - 0.5 || r.bottom > q.bottom + 0.5) return (a.className || a.tagName).toString().slice(0, 40);
    }
    return null;
  };
  // la ligne (ou le bloc) de texte qu'accompagne le signe : réunion des caractères « lettre » de `el` qui croisent
  // la hauteur du signe (`bloc` : tous, pour une icône posée à côté d'un texte sur plusieurs lignes, comme la maquette)
  const zeile = (el, r, bloc) => {
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let u = null;
    for (let t = tw.nextNode(); t; t = tw.nextNode()) {
      if (t.parentElement.closest("button") !== el.closest("button")) continue;
      const s = t.data; for (let i = 0; i < s.length; i++) {
        if (!/[\p{L}\p{N}]/u.test(s[i])) continue;
        const rg = document.createRange(); rg.setStart(t, i); rg.setEnd(t, i + 1); const q = rg.getBoundingClientRect();
        if (!sichtbar(q)) continue;
        if (!bloc && (q.bottom <= r.top || q.top >= r.bottom)) continue;   // autre ligne
        u = u ? { top: Math.min(u.top, q.top), bottom: Math.max(u.bottom, q.bottom) } : { top: q.top, bottom: q.bottom };
      }
    }
    return u;
  };
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = tw.nextNode(); t; t = tw.nextNode()) {
    const el = t.parentElement; if (!el || el.closest("[hidden],[aria-hidden='true'] svg")) continue;
    const st = getComputedStyle(el); if (st.visibility === "hidden" || st.display === "none") continue;
    const chars = [...t.data]; let off = 0;
    for (const ch of chars) {
      const i = off; off += ch.length;
      const pik = PIK.test(ch) && !/[←-⇿]/u.test(ch); const sym = SYM.test(ch);
      if (!pik && !sym) continue;
      const rg = document.createRange(); rg.setStart(t, i); rg.setEnd(t, i + ch.length); const r = rg.getBoundingClientRect();
      if (!sichtbar(r)) continue;
      ok.n++;
      const wer = { ch, in: (el.className || el.tagName).toString().slice(0, 30), text: (el.closest("button,label,div,span,p,small,b")?.textContent || "").trim().slice(0, 40) };
      const font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
      if (bild(ch, font) === bild("", font)) R.push({ art: "carre", ...wer });
      const k = kappt(el, r); if (k) R.push({ art: "rogne", an: k, ...wer });
      const emoEl = el.closest(".mx-emo");
      if (pik && !emoEl) R.push({ art: "nue", ...wer });
      if (pik) {
        const b = emoEl ? emoEl.getBoundingClientRect() : r; const vater = (emoEl || el).parentElement || el;
        // enfant d'un flex à côté d'un texte sur plusieurs lignes : centre du bloc OU 1re ligne (même règle que les SVG)
        const zb = getComputedStyle(vater).display.includes("flex") ? zeile(vater, b, true) : null; const z0 = zeile(vater, b, false);
        const ec = (q) => (q ? (b.top + b.bottom) / 2 - (q.top + q.bottom) / 2 : Infinity);
        const z = zb && Math.abs(ec(zb)) < Math.abs(ec(z0)) ? zb : z0;
        if (emoEl && Math.abs(b.width - b.height) > 0.6) R.push({ art: "taille", gr: [b.width, b.height].map((x) => +x.toFixed(1)), ...wer });
        groesse.push({ ch, h: +b.height.toFixed(1), fs: parseFloat(getComputedStyle(emoEl || el).fontSize), ...wer });
        if (z) { const d = (b.top + b.bottom) / 2 - (z.top + z.bottom) / 2; if (Math.abs(d) > 2) R.push({ art: "aligne", d: +d.toFixed(1), ...wer }); }
      }
    }
  }
  for (const s of root.querySelectorAll("svg")) {
    const r = s.getBoundingClientRect(); if (!sichtbar(r) || s.closest(".mx-av,.mx-ring,.mx-chart,[data-anker*='diagramm']")) continue;
    const vb = s.viewBox && s.viewBox.baseVal; if (!vb || vb.width !== vb.height) continue;   // icônes = viewBox carré
    ok.n++;
    const wer = { ch: "svg", in: (s.parentElement.className || s.parentElement.tagName).toString().slice(0, 30), text: (s.parentElement.textContent || "").trim().slice(0, 40) };
    if (Math.abs(r.width - r.height) > 0.6) R.push({ art: "taille", gr: [r.width, r.height].map((x) => +x.toFixed(1)), ...wer });
    const k = kappt(s, r); if (k) R.push({ art: "rogne", an: k, ...wer });
    // à côté d'un texte sur plusieurs lignes, la maquette pose l'icône au centre du bloc OU sur sa 1re ligne : l'un des deux
    const z = zeile(s.parentElement, r, true); const z1 = zeile(s.parentElement, r, false);
    const ecart = (q) => (q ? (r.top + r.bottom) / 2 - (q.top + q.bottom) / 2 : 0);
    if (z && getComputedStyle(s.parentElement).display.includes("flex")) { const d = Math.abs(ecart(z)) <= Math.abs(ecart(z1)) || !z1 ? ecart(z) : ecart(z1); if (Math.abs(d) > 2) R.push({ art: "aligne", d: +d.toFixed(1), ...wer }); }
  }
  return { n: ok.n, R, groesse };
}

const MUT = ".maapp .mx-emo{display:inline!important;width:auto!important;height:auto!important;font-size:inherit!important;line-height:inherit!important;vertical-align:baseline!important;font-family:inherit!important}";
const b = await chromium.launch(); const out = { mutant: MUTANT, tailles: {} }; let rot = 0;
for (const thema of ["hell", "dunkel"]) for (const [w, h] of G) {
  const p = await b.newPage({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin" });
  await p.clock.setFixedTime(new Date("2026-11-09T07:30:00+01:00"));
  await p.goto(BASIS + "/ma/plan?dev=ma&welt=palette&mid=ma-13"); await p.waitForSelector(".maapp", { timeout: 60000 }); await p.waitForTimeout(2500);
  if (thema === "dunkel") await p.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  if (MUTANT) await p.addStyleTag({ content: MUT });
  const toast = p.locator(".nbell-ruf-x"); if (await toast.count()) await toast.first().click().catch(() => {});
  const tab = async (wort) => { await p.locator(".maapp nav button, .maapp .mx-side button, .maapp .mx-tabbar button").filter({ hasText: wort }).first().click(); await p.waitForTimeout(1200); };
  await tab("Plan");
  const t = {};
  t.plan = await p.evaluate(messen, ".maapp .macontent");
  // panneau de la 1re Schicht (au bureau il est déjà ouvert à droite)
  const karte = p.locator(".maapp .mx-sc").filter({ visible: true }).first();
  if (w < 1024 && await karte.count()) { await karte.click().catch(() => {}); await p.waitForTimeout(900); t.panel = await p.evaluate(messen, ".maapp .mx-sheet, .maapp .mx-q-blatt, .maapp [role='dialog']"); await p.keyboard.press("Escape").catch(() => {}); await p.waitForTimeout(500); }
  await tab("Stunden");
  t.stunden = await p.evaluate(messen, ".maapp .macontent");
  for (const v of Object.values(t)) rot += v.fehlt ? 1 : v.R.length;
  out.tailles[`${thema}-${w}`] = t; await p.close();
}
await b.close(); out.rot = rot; writeFileSync(AUS, JSON.stringify(out, null, 1) + "\n");
console.log("rot", rot); process.exit(rot ? 1 : 0);
