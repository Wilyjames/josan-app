// PROFIL LOHN / BÜRO — axe F : le contrôleur CSS joué DANS la page (page.evaluate(PRUEFER, {mobil})).
// Mesure, sans rien changer : débordement horizontal, champs < 16 px, cibles < 44 px, contraste < 4,5:1,
// textes coupés, tableaux qui débordent hors d'un conteneur défilant. Rend des COMPTES et de courts exemples
// (classe + texte ≤ 24 car., jamais un nom de personne : les exemples ne portent que le libellé du contrôle).
export const PRUEFER = ({ mobil }) => {
  const vw = document.documentElement.clientWidth;
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(e); if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false; for (let p = e; p; p = p.parentElement) { const ps = getComputedStyle(p); if (ps.display === "none" || ps.visibility === "hidden") return false; } return true; };
  const inScroller = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(auto|scroll)/.test(s.overflowX) && p.scrollWidth > p.clientWidth + 1) return true; if (s.position === "fixed" && /(auto|scroll|hidden)/.test(s.overflowX)) return true; } return false; };
  const wer = (e) => (e.tagName.toLowerCase() + (e.getAttribute("data-testid") ? "[" + e.getAttribute("data-testid") + "]" : "") + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
  const etikett = (e) => String(e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.getAttribute("title") || (e.tagName === "BUTTON" || e.tagName === "A" || e.tagName === "LABEL" ? e.innerText : "") || "").replace(/\s+/g, " ").trim().slice(0, 24);
  const haupt = document.querySelector("main, .main, #root") || document.body;
  const aus = { vw, docScrollW: document.documentElement.scrollWidth, ueberlauf: document.documentElement.scrollWidth > vw + 1 };
  // 1. éléments qui dépassent la fenêtre à droite, hors conteneur défilant
  const raus = [];
  for (const e of haupt.querySelectorAll("*")) { if (!sichtbar(e)) continue; const r = e.getBoundingClientRect(); if (r.right > vw + 2 && r.left < vw && !inScroller(e)) raus.push(wer(e) + " r=" + Math.round(r.right)); }
  aus.raus = { n: raus.length, bsp: [...new Set(raus)].slice(0, 6) };
  // 2. champs < 16 px
  const felder = [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=hidden]):not([type=file]):not([type=range]), select, textarea")].filter(sichtbar);
  const klein = felder.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16);
  aus.felder = { n: felder.length, unter16: klein.length, bsp: [...new Set(klein.map((e) => wer(e) + " " + parseFloat(getComputedStyle(e).fontSize) + "px «" + etikett(e) + "»"))].slice(0, 8) };
  // 3. cibles < 44 px (bouton, lien, case, select) — dans l'écran, pas dans le menu latéral
  const ziele = [...haupt.querySelectorAll("button, a[href], [role=button], input[type=checkbox], input[type=radio], select, summary")].filter(sichtbar);
  const zk = ziele.filter((e) => { const r = e.getBoundingClientRect(); let w = r.width, h = r.height; const lab = e.closest("label"); if (lab) { const lr = lab.getBoundingClientRect(); w = Math.max(w, lr.width); h = Math.max(h, lr.height); } return Math.min(w, h) < 43.5; });
  aus.ziele = { n: ziele.length, unter44: zk.length, bsp: [...new Set(zk.map((e) => { const r = e.getBoundingClientRect(); return wer(e) + " " + Math.round(r.width) + "×" + Math.round(r.height) + " «" + etikett(e) + "»"; }))].slice(0, 10) };
  // 4. contraste
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[, /]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const ueber = (o, u) => ({ r: o.r * o.a + u.r * (1 - o.a), g: o.g * o.a + u.g * (1 - o.a), b: o.b * o.a + u.b * (1 - o.a), a: 1 });
  const grund = (e) => { const sch = []; let bild = false; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.backgroundImage && s.backgroundImage !== "none") bild = true; const c = rgb(s.backgroundColor); if (c && c.a > 0) { sch.push(c); if (c.a >= 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; for (const c of sch.reverse()) b = ueber(c, b); return { b, bild }; };
  const schwach = []; let texte = 0;
  const lauf = document.createTreeWalker(haupt, NodeFilter.SHOW_TEXT);
  const gesehen = new Set();
  for (let n = lauf.nextNode(); n; n = lauf.nextNode()) { if (!n.nodeValue.trim()) continue; const e = n.parentElement; if (!e || gesehen.has(e) || !sichtbar(e)) continue; gesehen.add(e); texte++; const s = getComputedStyle(e); const f = rgb(s.color); if (!f) continue; const { b, bild } = grund(e); if (bild) continue; const v = ueber(f, b); const k = (Math.max(lum(v), lum(b)) + 0.05) / (Math.min(lum(v), lum(b)) + 0.05); const px = parseFloat(s.fontSize); const gross = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700); const dis = e.closest("button:disabled, [aria-disabled=true], input:disabled"); if (!dis && k < (gross ? 3 : 4.5)) schwach.push(wer(e) + " " + k.toFixed(2) + ":1 " + s.color.replace(/\s/g, "") + " auf rgb(" + [b.r, b.g, b.b].map(Math.round).join(",") + ") " + px + "px"); }
  aus.kontrast = { texte, schwach: schwach.length, bsp: [...new Set(schwach.map((x) => x.replace(/^(\S+) /, (m) => m)))].slice(0, 12) };
  // 5. textes coupés (ellipsis effective)
  const gek = [...haupt.querySelectorAll("*")].filter((e) => sichtbar(e) && getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth + 1 && !e.getAttribute("title"));
  aus.gekuerzt = { n: gek.length, bsp: [...new Set(gek.map(wer))].slice(0, 5) };
  // 6. tableaux plus larges que leur boîte, sans défilement
  const tab = [...haupt.querySelectorAll("table")].filter(sichtbar);
  const tb = tab.filter((t) => { const r = t.getBoundingClientRect(); return r.right > vw + 2 && !inScroller(t); });
  const tscroll = tab.filter((t) => inScroller(t)).length;
  aus.tabellen = { n: tab.length, imScroller: tscroll, ragtRaus: tb.length, bsp: tb.map(wer).slice(0, 4) };
  // 7. barres fixes en bas (safe-area à lire dans la feuille de style, voir le document)
  aus.fixUnten = [...document.querySelectorAll("*")].filter((e) => { const s = getComputedStyle(e); if (s.position !== "fixed" || !sichtbar(e)) return false; const r = e.getBoundingClientRect(); return r.bottom >= innerHeight - 2 && r.height < innerHeight / 2 && r.width > vw / 2; }).map((e) => wer(e) + " pb=" + getComputedStyle(e).paddingBottom).slice(0, 4);
  aus.mobil = !!mobil;
  return aus;
};
/** Va à une vue par le bouton du menu (data-view), même replié. La tête d'une centrale (« Lohn & Gehalt ») mène
 *  au maillon qui porte un compteur (zentraleZiel) : on finit alors par le maillon de la bande (data-anker zentrale.<z>.<vue>). */
export async function geheZu(page, view, warte = 2500) {
  const ok = await page.evaluate((v) => { const b = [...document.querySelectorAll("button")].find((x) => x.getAttribute("data-view") === v); if (!b) return false; b.click(); return true; }, view);
  await page.waitForTimeout(warte);
  if (ok && !new URL(page.url()).pathname.startsWith("/" + view)) {
    const zwei = await page.evaluate((v) => { const g = [...document.querySelectorAll("[data-anker^='zentrale.']")].find((x) => x.getAttribute("data-anker").endsWith("." + v)); if (!g) return false; g.click(); return true; }, view);
    if (zwei) await page.waitForTimeout(warte);
  }
  return ok;
}
