// Balayage mobile 390 × 844 : mesure par écran, clair + sombre.
// usage : node balai.mjs <url-query> <out-dir> [profil-click-text]
import { chromium } from "playwright";
import fs from "node:fs";
const [, , query = "?dev=ma&welt=palette", out = "out"] = process.argv; const profil = process.env.PROFIL || "";

const BASE = "http://127.0.0.1:5199/";
const browser = await chromium.launch();
const fremd = [];

export const MESSE = () => {
  const vw = document.documentElement.clientWidth, vh = window.innerHeight;
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false; for (let p = e; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.display === "none" || ps.visibility === "hidden") return false; } return true; };
  const nom = (e) => (e.getAttribute("aria-label") || e.innerText || e.getAttribute("title") || e.placeholder || "").trim().replace(/\s+/g, " ").slice(0, 32);
  const sel = (e) => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (e.dataset && e.dataset.anker ? `[anker=${e.dataset.anker}]` : "");
  const res = { hScroll: document.documentElement.scrollWidth - vw, petits: [], dehors: [], coupes: [], contraste: [] };
  // débordements : éléments dont le bord droit dépasse la fenêtre (hors conteneurs défilants)
  const dansScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; if (s.overflowX === "hidden" || s.overflow === "hidden") { const pr = p.getBoundingClientRect(); if (pr.right <= vw + 1) return "clip"; } } return false; };
  for (const e of document.querySelectorAll("body *")) {
    if (!sichtbar(e)) continue;
    const r = e.getBoundingClientRect();
    if ((r.right > vw + 1.5 || r.left < -1.5) && r.width <= vw * 3) { const d = dansScroller(e); if (d !== true) res.dehors.push({ s: sel(e), n: nom(e), l: Math.round(r.left), r: Math.round(r.right), clip: d === "clip" }); }
  }
  // cibles tactiles
  for (const e of document.querySelectorAll("button, a[href], [role=button], [role=tab], input[type=checkbox], input[type=radio], select, summary")) {
    if (!sichtbar(e) || e.disabled) continue;
    const r = e.getBoundingClientRect();
    if (r.bottom < 0 || r.top > document.documentElement.scrollHeight) continue;
    if (r.width < 47.5 || r.height < 47.5) {
      // zone étendue par un ::before/::after ou par un label parent ?
      let zw = r.width, zh = r.height;
      for (const ps of ["::before", "::after"]) { const s = getComputedStyle(e, ps); if (s.content !== "none" && s.position === "absolute") { const i = ["top", "right", "bottom", "left"].map((k) => parseFloat(s[k])); if (i.every((x) => !isNaN(x))) { zw = Math.max(zw, r.width - i[1] - i[3]); zh = Math.max(zh, r.height - i[0] - i[2]); } } }
      const lab = e.closest("label"); if (lab) { const lr = lab.getBoundingClientRect(); zw = Math.max(zw, lr.width); zh = Math.max(zh, lr.height); }
      if (zw < 47.5 || zh < 47.5) res.petits.push({ s: sel(e), n: nom(e), w: +zw.toFixed(1), h: +zh.toFixed(1), y: Math.round(r.top + scrollY) });
    }
  }
  // boutons couverts par une barre fixe même une fois amenés au centre
  res.couverts = [];
  for (const e of document.querySelectorAll("button, a[href], [role=button]")) {
    if (!sichtbar(e) || e.disabled) continue;
    e.scrollIntoView({ block: "center", inline: "nearest" });
    const r = e.getBoundingClientRect(); const cx = Math.min(vw - 2, Math.max(2, r.left + r.width / 2)), cy = r.top + r.height / 2;
    if (cy < 0 || cy > vh) { res.couverts.push({ s: sel(e), n: nom(e), par: "hors-fenetre y=" + Math.round(cy) }); continue; }
    const t = document.elementFromPoint(cx, cy);
    if (t && t !== e && !e.contains(t) && !t.contains(e)) { const ts = getComputedStyle(t); if (ts.pointerEvents !== "none") res.couverts.push({ s: sel(e), n: nom(e), par: sel(t).slice(0, 50) }); }
  }
  // textes coupés : overflow hidden sans ellipsis, ou contenu plus large
  for (const e of document.querySelectorAll("body *")) {
    if (!sichtbar(e) || !e.childNodes.length) continue;
    const direct = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1); if (!direct) continue;
    const s = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 2 && s.overflowX === "hidden" && (s.textOverflow !== "ellipsis" || /flex|grid/.test(s.display)) && e.clientWidth > 0) res.coupes.push({ s: sel(e), n: nom(e), sw: e.scrollWidth, cw: e.clientWidth });
    else if (e.scrollHeight > e.clientHeight + 3 && s.overflowY === "hidden" && !s.webkitLineClamp?.match(/\d/) && e.clientHeight > 0 && s.display !== "inline") res.coupes.push({ s: sel(e), n: nom(e), sh: e.scrollHeight, ch: e.clientHeight });
  }
  // textes écrasés : une colonne trop étroite casse le mot en beaucoup de lignes
  res.ecrases = [];
  for (const e of document.querySelectorAll("body *")) {
    if (!sichtbar(e)) continue; const tx = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" "); if (tx.length < 10) continue;
    const r = e.getBoundingClientRect(), s = getComputedStyle(e), lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.3;
    if (r.width < 80 && r.height > lh * 3.4 && s.writingMode === "horizontal-tb") res.ecrases.push({ s: sel(e), n: tx.slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) });
  }
  // contraste
  const rgb = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\/ ]+/).filter(Boolean).map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p[3] == null ? 1 : p[3] }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => { let acc = null; const couches = []; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = rgb(s.backgroundColor); if (c && c.a > 0) { couches.push(c); if (c.a >= 0.999) break; } } if (!couches.length || couches[couches.length - 1].a < 0.999) couches.push({ r: 255, g: 255, b: 255, a: 1, defaut: true }); acc = couches.pop(); while (couches.length) { const c = couches.pop(); acc = { r: c.r * c.a + acc.r * (1 - c.a), g: c.g * c.a + acc.g * (1 - c.a), b: c.b * c.a + acc.b * (1 - c.a), a: 1 }; } return acc; };
  const vus = new Set();
  for (const e of document.querySelectorAll("body *")) {
    if (!sichtbar(e)) continue;
    const direct = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1); if (!direct) continue;
    const s = getComputedStyle(e); const f = rgb(s.color); const b = fond(e); if (!f) continue; if (!b) { const k = sel(e) + "|grad"; if (vus.has(k)) continue; vus.add(k); res.contraste.push({ s: sel(e), n: [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 28), ratio: null, px: parseFloat(s.fontSize), fw: +s.fontWeight, fg: s.color, bg: "grad", dis: !!e.closest("[disabled],[aria-disabled=true]"), id: (e.dataset.kx = String(window.__kx = (window.__kx || 0) + 1)) }); continue; }
    let op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
    const a = f.a * op; const fc = { r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a) };
    const l1 = lum(fc), l2 = lum(b); const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(s.fontSize), gros = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if (ratio < (gros ? 3 : 4.5)) { const k = sel(e) + "|" + ratio.toFixed(1); if (vus.has(k)) continue; vus.add(k); res.contraste.push({ s: sel(e), n: [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 28), ratio: +ratio.toFixed(2), px, fw: +s.fontWeight, fg: s.color, bg: `rgb(${Math.round(b.r)},${Math.round(b.g)},${Math.round(b.b)})`, dis: !!e.closest("[disabled],[aria-disabled=true]"), id: (e.dataset.kx = String(window.__kx = (window.__kx || 0) + 1)) }); }
  }
  return res;
};

async function ouvrir(theme) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: +(process.env.DSF||1), reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  if (process.env.THEME === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch {} });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href.slice(0, 80)); return r.abort(); });
  await page.goto(BASE + query, { waitUntil: "domcontentloaded" });
  if (profil) await page.getByText(profil, { exact: true }).first().click({ timeout: 120000 });
  return { ctx, page };
}
const theme = async (page, t) => { await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, t); await page.waitForTimeout(250); };

export { browser, ouvrir, theme, fremd, out };

import { PNG } from "pngjs";
const lumP = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
/** Contraste RÉEL au pixel : fond = couleur la plus fréquente, texte = couleur fréquente la plus éloignée. */
export async function pixelKontrast(page, list) {
  const outL = [];
  for (const c of list) {
    const loc = page.locator(`[data-kx="${c.id}"]`).first();
    try {
      await loc.scrollIntoViewIfNeeded({ timeout: 1500 });
      const buf = await loc.screenshot({ timeout: 3000 });
      const png = PNG.sync.read(buf); const h = new Map();
      for (let i = 0; i < png.data.length; i += 4) { const k = ((png.data[i] >> 2) << 12) | ((png.data[i + 1] >> 2) << 6) | (png.data[i + 2] >> 2); h.set(k, (h.get(k) || 0) + 1); }
      const tot = png.width * png.height; const arr = [...h.entries()].sort((a, b) => b[1] - a[1]);
      const de = (k) => [((k >> 12) & 63) << 2, ((k >> 6) & 63) << 2, (k & 63) << 2];
      const bg = de(arr[0][0]); const lb = lumP(...bg); let best = 1, fgc = bg;
      for (const [k, n] of arr) { if (n < Math.max(4, tot * 0.004)) break; const col = de(k); const l = lumP(...col); const r = (Math.max(l, lb) + 0.05) / (Math.min(l, lb) + 0.05); if (r > best) { best = r; fgc = col; } }
      outL.push({ ...c, pix: +best.toFixed(2), pbg: bg.join(","), pfg: fgc.join(",") });
    } catch (e) { outL.push({ ...c, pix: null }); }
  }
  return outL;
}
