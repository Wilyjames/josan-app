// CSS-MESSUNG 1223 — les contrôles, exécutés DANS la page (page.evaluate). Rien n'est écrit, sauf le défilement.
// Rend { mass:{…}, befunde:[{ art, wer, text, wert }] }. `art` : voir ARTEN dans messen.mjs. wurzel : mesurer seulement une fenêtre ouverte.
// Limites connues : un fond posé par une image (url) ou par un voisin en position absolue n'est pas jugé pour le contraste.
export const pruefen = ({ telefon, wurzel = null }) => {
  const VW = document.documentElement.clientWidth, VH = innerHeight, befunde = [], W = wurzel ? document.querySelector(wurzel) : document.body;
  if (!W) return { mass: {}, befunde };
  const klasse = (e) => { const c = String(e.className?.baseVal ?? e.className ?? "").trim().split(/\s+/).filter((x) => x && !/^(on|aktiv|no-print|offen|zu)$/.test(x)).slice(0, 3).join("."); const a = e.dataset?.anker; return e.tagName.toLowerCase() + (c ? "." + c : a ? `[${a.replace(/[-.][^-.]*\d.*$/, "")}]` : ""); };
  const wer = (e) => { let p = e.parentElement; while (p && !p.className && p !== document.body) p = p.parentElement; return (p && p !== document.body ? klasse(p) + " > " : "") + klasse(e); };
  const satz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 60);
  const melden = (art, e, wert, text) => befunde.push({ art, wer: wer(e), text: satz(text ?? (e.innerText || e.getAttribute("aria-label") || e.value)), wert });
  const stil = new Map(), S = (e) => { let s = stil.get(e); if (!s) stil.set(e, s = getComputedStyle(e)); return s; };
  const rects = new Map(), R = (e) => { let r = rects.get(e); if (!r) rects.set(e, r = e.getBoundingClientRect()); return r; };
  const schneide = (a, b) => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
  const leer = (r) => r.right - r.left <= 1 || r.bottom - r.top <= 1;
  /** les boîtes qui coupent e : { hart: overflow hidden/clip, rolle: overflow auto/scroll } */
  const klemmen = (e, mitSelbst) => { const aus = []; let p = mitSelbst ? e : e.parentElement, abs = S(e).position; if (mitSelbst) abs = "static"; for (; p && p !== document.documentElement; p = p.parentElement) { const s = S(p); if (abs === "fixed") break; if (abs === "absolute" && s.position === "static") continue; if (p !== document.body && (s.overflowX !== "visible" || s.overflowY !== "visible")) aus.push([p, /auto|scroll/.test(s.overflowX), /auto|scroll/.test(s.overflowY), s.overflowX !== "visible", s.overflowY !== "visible"]); abs = s.position; } return aus; };
  const fest = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(S(p).position)) return p; return null; };
  const deck = (e) => { let o = 1; for (let p = e; p; p = p.parentElement) o *= Number(S(p).opacity); return o; };

  // ── tous les textes visibles ──
  const texte = []; const gang = document.createTreeWalker(W, NodeFilter.SHOW_TEXT), bereich = document.createRange();
  for (let n; (n = gang.nextNode());) {
    if (!n.data.trim()) continue; const e = n.parentElement; if (!e || e.closest("script,style,noscript,option,datalist,[data-messung-aus]")) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue;
    bereich.selectNodeContents(n); const b = bereich.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    let sicht = b, hart = null; for (const [p, rx, ry, cx, cy] of klemmen(e, true)) { const q = R(p); const vor = sicht; sicht = { left: cx ? Math.max(sicht.left, q.left) : sicht.left, right: cx ? Math.min(sicht.right, q.right) : sicht.right, top: cy ? Math.max(sicht.top, q.top) : sicht.top, bottom: cy ? Math.min(sicht.bottom, q.bottom) : sicht.bottom }; if (!hart && ((cx && !rx && vor.right - sicht.right > 3) || (cx && !rx && sicht.left - vor.left > 3) || (cy && !ry && vor.bottom - sicht.bottom > 4))) hart = p; }
    if (leer(sicht) || sicht.right <= 0 || (sicht.left >= VW && !W.contains(document.scrollingElement))) continue;
    texte.push({ e, b, sicht, hart, text: n.data, linien: [...bereich.getClientRects()].map((z) => schneide(z, sicht)).filter((z) => !leer(z)) });
  }
  // ── 1 page plus large que l'écran ──
  const breit = document.documentElement.scrollWidth; if (!wurzel && breit > VW + 1) { const schuld = [...document.querySelectorAll("body *")].filter((e) => { const r = R(e); return r.width > 1 && r.right > VW + 1 && r.left < breit && e.checkVisibility() && !klemmen(e, false).some(([, rx, , cx]) => rx || cx); }); const innen = schuld.filter((e) => !schuld.some((x) => x !== e && e.contains(x))).slice(0, 5); for (const e of innen.length ? innen : [document.body]) melden("seite_breit", e, `${breit} > ${VW}`); }
  const gemeldet = new Set();
  for (const t of texte) {
    const { e, b, hart } = t, s = S(e);
    // ── 2 texte coupé ──
    if (!gemeldet.has(e)) {
      const eigen = s.overflowX !== "visible" && !/auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0, hoch = s.overflowY !== "visible" && !/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 3 && e.clientHeight > 0;
      if (eigen || hoch || hart) { gemeldet.add(e); melden("text_abgeschnitten", e, eigen ? `${e.clientWidth} de ${e.scrollWidth} de large` : hoch ? `${e.clientHeight} de ${e.scrollHeight} de haut` : `coupé par ${klasse(hart)}`, t.text); }
      else if (b.right > VW + 1 && !klemmen(e, true).some(([, rx]) => rx)) { gemeldet.add(e); melden("text_ausserhalb", e, `${Math.round(b.right)} > ${VW}`, t.text); }
      // ── 11 long mot qui dépasse ──
      else if (s.display !== "inline" && s.overflowX === "visible" && e.clientWidth > 0 && (b.right > R(e).right + 2 || b.left < R(e).left - 2)) { gemeldet.add(e); melden("wort_ragt_heraus", e, `${Math.round(b.width)} dans ${e.clientWidth}`, t.text); }   // le texte lui-même : scrollWidth compterait la zone de touche (::after)
    }
    // ── 5 texte trop petit au téléphone ──
    if (telefon && !t.e.closest("svg") && parseFloat(s.fontSize) < 12) { if (!gemeldet.has(s)) { gemeldet.add(s); melden("schrift_klein", e, `${Math.round(parseFloat(s.fontSize) * 10) / 10}`, t.text); } }
  }
  // ── 3 deux textes l'un sur l'autre (géométrie, hors barres fixes) ──
  // ligne par ligne : la boîte d'un texte sur deux lignes couvre des voisins qu'il ne touche pas
  const lage = texte.filter((t) => !fest(t.e) && !t.e.closest("svg")).flatMap((t) => t.linien.map((z) => ({ e: t.e, text: t.text, z }))).sort((a, b) => a.z.top - b.z.top), paar = new Map(), nr = new Map(), id = (e) => { if (!nr.has(e)) nr.set(e, nr.size); return nr.get(e); };
  for (let i = 0; i < lage.length && paar.size < 30; i++) for (let j = i + 1; j < lage.length && lage[j].z.top < lage[i].z.bottom - 3; j++) { const a = lage[i], b = lage[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue; const q = schneide(a.z, b.z), w = q.right - q.left, h = q.bottom - q.top; if (w < 4 || h < 5) continue; const fl = (z) => (z.right - z.left) * (z.bottom - z.top); if (w * h < Math.min(fl(a.z), fl(b.z)) * .15) continue; const k = [id(a.e), id(b.e)].sort().join(); if (paar.has(k)) continue; paar.set(k, 1); melden("uebereinander", a.e, `sur « ${satz(b.text)} » (${klasse(b.e)})`, a.text); }
  // ── 6 cible trop petite pour un doigt ──
  if (telefon) for (const e of W.querySelectorAll("button,a[href],[role=button],[role=tab],[role=switch],[role=checkbox],input:not([type=hidden]),textarea,summary,select")) {
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || e.disabled || S(e).pointerEvents === "none") continue; const lb = e.matches("input") && e.closest("label"); const r = R(lb || e); if (r.width < 3 || r.height < 3 || r.right <= 0) continue;
    if (e.matches("a") && S(e).display === "inline" && e.parentElement && e.parentElement.innerText.trim().length > (e.innerText || "").trim().length + 12) continue;   // lien dans une phrase : exception de la norme
    let w = r.width, h = r.height; for (const p of ["::before", "::after"]) { const c = getComputedStyle(lb || e, p); if (c.content === "none" || c.position !== "absolute") continue; const z = (x) => parseFloat(x) || 0; w = Math.max(w, r.width - z(c.left) - z(c.right)); h = Math.max(h, r.height - z(c.top) - z(c.bottom)); }
    if (w < 43.5 || h < 43.5) melden("ziel_klein", e, `${Math.round(w)}×${Math.round(h)}`);
  }
  // ── 7 contraste ──
  const lw = document.createElement("canvas"); lw.width = lw.height = 1; const cx = lw.getContext("2d", { willReadFrequently: true }), farbe = new Map();
  const F = (c) => { let v = farbe.get(c); if (!v) { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; farbe.set(c, v = [d[0], d[1], d[2], d[3] / 255]); } return v; };
  const ueber = (o, u) => [0, 1, 2].map((i) => o[i] * o[3] + u[i] * (1 - o[3])).concat(1), hell = (c) => { const f = (x) => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
  const verh = (a, b) => { const x = hell(a), y = hell(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const kGem = new Set();
  for (const { e, sicht, text } of texte) {
    if (kGem.has(e) || e.closest("svg,[disabled],[aria-disabled=true]") || !/[\p{L}\p{N}]/u.test(text)) continue; kGem.add(e); const s = S(e); if (/text/.test(s.webkitBackgroundClip || "")) continue;
    const mx = (sicht.left + sicht.right) / 2, my = (sicht.top + sicht.bottom) / 2, schichten = []; let ok = true, fertig = false;
    for (let p = e; p; p = p.parentElement) { const q = S(p), r = R(p); if (p !== document.body && p !== document.documentElement && (mx < r.left || mx > r.right || my < r.top || my > r.bottom)) continue;
      if (q.backgroundImage !== "none") { if (/url\(/.test(q.backgroundImage)) { ok = false; break; } const st = q.backgroundImage.match(/(?:rgba?|color|oklab|oklch|hsla?)\([^()]*\)|#[0-9a-f]{3,8}/gi) || []; schichten.push(st.map(F)); if (st.length && st.every((x) => F(x)[3] > .98)) { fertig = true; break; } }
      const bg = F(q.backgroundColor); if (bg[3] > 0) { schichten.push([bg]); if (bg[3] > .98) { fertig = true; break; } } }
    if (!ok) continue; let gruende = [fertig ? null : [255, 255, 255, 1]]; for (const sch of schichten.reverse()) gruende = sch.flatMap((c) => gruende.map((g) => (g ? ueber(c, g) : c))).slice(0, 24); gruende = gruende.filter(Boolean); if (!gruende.length) continue;
    const o = deck(e), vf = F(s.color).slice(); vf[3] *= o; const alleK = gruende.map((g) => verh(ueber(vf, g), g)), k = Math.min(...alleK), bestes = Math.max(...alleK), px = parseFloat(s.fontSize), gross = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    const soll = (gross ? 3 : 4.5) - .02; if (k < soll) melden(bestes >= soll ? "kontrast_verlauf" : "kontrast", e, k.toFixed(2) + (o < .98 ? ` (opacité ${o.toFixed(2)})` : ""), text);
  }
  // ── 13 à 16 : les boutons et les noms écrasés (capture du Chef, Anträge, 23.12. 12:26) ──
  const zeilenVon = (t) => { const o = []; for (const z of t.linien.map((x) => (x.top + x.bottom) / 2).sort((a, b) => a - b)) if (!o.length || z - o[o.length - 1] > 4) o.push(z); return o.length; };
  for (const e of W.querySelectorAll("button,a[href].btn,[role=button],[role=tab]")) {
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) continue; const r = R(e); if (r.width < 3 || r.height < 3 || r.right <= 0 || r.left >= VW) continue;
    const eig = texte.filter((t) => e.contains(t.e)), roh = satz(e.innerText); if (!/[\p{L}\p{N}]/u.test(roh)) continue;
    // 14 son texte ne se voit nulle part : coupé en entier, ou posé hors du bouton
    const im = eig.filter((t) => { const q = schneide(t.sicht, r); return !leer(q) && (q.bottom - q.top) >= (t.b.bottom - t.b.top) * .5; }); if (!im.length) { if (e.querySelector("svg,img")) continue; let q = r; for (const [p, , , cx, cy] of klemmen(e, false)) { const k = R(p); q = schneide(q, { left: cx ? k.left : -1e9, right: cx ? k.right : 1e9, top: cy ? k.top : -1e9, bottom: cy ? k.bottom : 1e9 }); } if (q.right - q.left > r.width / 2 && (q.bottom - q.top > r.height / 2 || q.bottom - q.top > 60)) melden("knopftext_unsichtbar", e, `${Math.round(r.width)}×${Math.round(r.height)}`, roh); continue; }
    // 13 plus haut que son texte et deux lignes de plus (un mot seul : trois lignes) ; une image dedans compte comme du contenu
    const lh = Math.max(...eig.map((t) => parseFloat(S(t.e).lineHeight) || parseFloat(S(t.e).fontSize) * 1.3)), bild = [...e.querySelectorAll("svg,img,canvas,video")].map(R).filter((q) => q.height > 2), alle = [...im.map((t) => t.b), ...bild], voll = Math.max(...alle.map((q) => q.bottom)) - Math.min(...alle.map((q) => q.top));
    // pas un défaut : une carte entière qu'on touche (deux textes et plus), une ligne de tableau, une place vide en pointillés, un voile posé sur toute sa tuile
    if (new Set(eig.map((t) => t.e)).size > 1 || e.tagName === "TR" || S(e).borderTopStyle === "dashed" || (S(e).position === "absolute" && e.parentElement && r.height >= R(e.parentElement).height * .9)) continue;
    if (r.height > Math.max(60, voll + 2 * lh + 2)) melden("knopf_zu_hoch", e, `${Math.round(r.height)} de haut pour ${Math.round(voll)} de texte`, roh);
  }
  for (const t of texte) {
    const w = t.text.replace(/\s+/g, " ").trim(), n = zeilenVon(t); if (t.e.closest("svg") || n < 2) continue; const block = (() => { let p = t.e; while (p && S(p).display === "inline") p = p.parentElement; return p || t.e; })();
    // 15 écrit lettre par lettre : moins de trois signes par ligne, alors que ses mots sont plus longs
    if (n >= 3 && w.length / n < 3 && w.split(" ").some((x) => x.length > 3)) { melden("buchstabenweise", t.e, `${w.length} signes sur ${n} lignes`, w); continue; }
    // 16 la colonne d'un nom : moins de dix signes de large, et le nom s'y replie
    if (w.length >= 10 && t.e.closest("b,strong,h1,h2,h3,h4,[class*=name i],[class*=titel i],[class*=title i],[class$='-t'],th[scope=row],td:first-child") && !t.e.closest("button,.btn,th:not([scope=row])")) { const zeichen = parseFloat(S(t.e).fontSize) * .52, platz = block.clientWidth; if (platz / zeichen < 10 && platz > 0) melden("name_schmal", t.e, `${Math.floor(platz / zeichen)} signes de large, ${n} lignes`, w); }
  }
  // ── 12 tableau au téléphone ──
  if (telefon) for (const t of W.querySelectorAll("table")) { if (!t.checkVisibility()) continue; const p = klemmen(t, false)[0], platz = p ? p[0].clientWidth : VW, b = R(t).width; if (b > platz + 2) melden("tabelle_breit", t, `${Math.round(b)} dans ${Math.round(platz)}, ${Math.max(0, ...[...t.rows].slice(0, 5).map((z) => z.cells.length))} colonnes`); }
  // ── 10 100vh sans dvh, sur un élément présent ──
  if (telefon && !wurzel) { const geh = (regeln) => { for (const r of regeln) { if (r.cssRules && !(r instanceof CSSStyleRule)) { if (r instanceof CSSMediaRule && !matchMedia(r.conditionText).matches) continue; if (!(r instanceof CSSKeyframesRule)) geh(r.cssRules); continue; } if (!r.style || !/\b100vh\b/.test(r.style.height + r.style.minHeight + r.style.maxHeight)) continue; try { const e = document.querySelector(r.selectorText.replace(/::[a-z-]+/g, "")); if (e && e.checkVisibility()) befunde.push({ art: "hundert_vh", wer: r.selectorText.slice(0, 90), text: "", wert: (r.style.cssText.match(/[a-z-]*height:[^;]*100vh[^;]*/) || [""])[0] }); } catch { /* sélecteur illisible ici */ } } }; for (const b of document.styleSheets) try { geh(b.cssRules); } catch { /* autre origine */ } }
  return { mass: { hoehe: document.documentElement.scrollHeight, bildschirme: Math.round(document.documentElement.scrollHeight / VH * 10) / 10, texte: texte.length }, befunde };
};
/** 4 la barre fixe, page tout en haut ou tout en bas : ce qui est sous elle et ne peut plus en sortir. En haut seules les barres du
 *  haut comptent, en bas seules celles du bas ; le reste se dégage en défilant. */
export const verdeckt = (ort) => {
  const aus = [], k = (e) => e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className ?? "").trim().split(/\s+/).slice(0, 3).join("."), festVon = (e) => { for (let p = e; p && p !== document.body; p = p.parentElement) if (/fixed|sticky/.test(getComputedStyle(p).position)) return p; return null; };
  for (const e of document.querySelectorAll("button,a[href],input,textarea,p,h1,h2,h3,b,small,span,td,li,label")) { if (e.childElementCount > 3 || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !((e.innerText || e.value || "").trim() || e.matches("button,input"))) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.bottom <= 0 || r.top >= innerHeight || r.left >= innerWidth || r.right <= 0 || festVon(e)) continue;
    const y = ort === "ende" ? Math.min(r.bottom - 3, innerHeight - 1) : Math.max(r.top + 3, 0); let innen = true; for (let p = e.parentElement; p && p !== document.body && innen; p = p.parentElement) { const o = getComputedStyle(p); if (o.overflowY !== "visible") { const q = p.getBoundingClientRect(); if (y > q.bottom || y < q.top) innen = false; } } if (!innen) continue;   // hors de vue dans une liste qui défile elle-même : pas caché par la barre
    let d = null, n = 0; for (const f of [.2, .5, .8]) { const x = r.left + r.width * f; if (x < 0 || x >= innerWidth) continue; const t = document.elementFromPoint(x, y); if (!t || e.contains(t) || t.contains(e)) continue; const b = festVon(t); if (b && !b.contains(e)) { const q = b.getBoundingClientRect(), m = (q.top + q.bottom) / 2; if (ort === "ende" ? m > innerHeight / 2 : m <= innerHeight / 2) { d = b; n++; } } }
    if (d && n >= 1) aus.push({ art: "von_leiste_verdeckt", wer: k(d), text: (e.innerText || e.value || "").replace(/\s+/g, " ").trim().slice(0, 60), wert: `${ort} : cache ${k(e)}` }); }
  return aus.slice(0, 12);
};
/** 17 le rond « J » de Josan : à chaque demi-écran de la page, couvre-t-il un bouton, un lien, un champ ? (la page défile, puis revient) */
export const rundKnopf = async () => {
  const j = document.querySelector(".jd-knopf"); if (!j || !j.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
  const k = (e) => e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className ?? "").trim().split(/\s+/).slice(0, 3).join("."), aus = new Map(), ZIEL = "button,a[href],input,textarea,summary,select,[role=button],[role=tab],[role=switch]", vor = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  const orte = [...new Set([0, max, ...Array.from({ length: Math.min(8, Math.ceil(max / (innerHeight / 2))) }, (_, i) => Math.round(i * Math.max(innerHeight / 2, max / 8)))])].filter((y) => y >= 0 && y <= max);
  for (const y of orte) {
    scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 230)); if (!j.isConnected || !j.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue; const r = j.getBoundingClientRect(), m = [(r.left + r.right) / 2, (r.top + r.bottom) / 2], rad = r.width / 2;
    for (let a = 0; a < 25; a++) { const w = a * Math.PI / 4, q = a === 0 ? 0 : a < 9 ? rad * .92 : a < 17 ? rad * .6 : rad * .3, x = m[0] + Math.cos(w) * q, yy = m[1] + Math.sin(w) * q; if (x >= innerWidth || yy >= innerHeight) continue; const st = document.elementsFromPoint(x, yy); if (!st.length || !j.contains(st[0])) continue; const u = st.find((e) => !j.contains(e)), z = u && u.closest(ZIEL); if (z && !j.contains(z) && !z.disabled) { const n = k(z); if (!aus.has(n)) aus.set(n, { art: "josan_deckt_knopf", wer: n, text: (z.innerText || z.getAttribute("aria-label") || z.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 60), wert: `page à ${y}` }); } }
  }
  scrollTo({ top: vor, behavior: "instant" }); return [...aus.values()].slice(0, 10);
};
