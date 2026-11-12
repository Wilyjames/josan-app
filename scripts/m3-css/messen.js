// =============================================================================
//  M3.chef-css · 11.11.2026 — LA MESURE D'UN ÉCRAN (s'exécute DANS la page).
//  Une seule fonction pure, sans import, passée à page.evaluate : elle rend les
//  défauts visibles de l'écran tel qu'il est peint, à la largeur courante.
//  Familles : hscroll · texte-deborde · chevauchement · cible-petite · contraste
//             · var-non-definie · sticky-transparent (le CLS est relevé à part).
// =============================================================================
export function messen(opt = {}) {
  const MAX = opt.max || 12;
  const vw = window.innerWidth, vh = window.innerHeight;
  const out = { vw, coarse: matchMedia("(pointer: coarse)").matches, hscroll: null, texteDeborde: [], chevauchement: [], ciblePetite: [], contraste: [], sticky: [], varNonDefinie: [] };

  const sel = (el) => {
    if (!el || el.nodeType !== 1) return "?";
    const parts = [];
    let e = el;
    for (let i = 0; i < 3 && e && e.nodeType === 1 && e !== document.body; i++) {
      let s = e.tagName.toLowerCase();
      if (e.id) s += "#" + e.id;
      const an = e.getAttribute("data-anker"); if (an) s += `[data-anker="${an}"]`;
      const cls = (typeof e.className === "string" ? e.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
      if (cls.length) s += "." + cls.join(".");
      parts.unshift(s);
      if (e.id || an) break;
      e = e.parentElement;
    }
    return parts.join(" > ");
  };
  const txt = (el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const cs = (el) => getComputedStyle(el);
  const sichtbar = (el, r) => {
    if (!r || r.width < 1 || r.height < 1) return false;
    const s = cs(el);
    if (s.visibility === "hidden" || s.display === "none" || +s.opacity === 0) return false;
    return true;
  };
  // Un ancêtre qui défile ou coupe en x : son contenu a le droit d'être plus large.
  const clipX = (el) => {
    for (let e = el.parentElement; e && e !== document.documentElement; e = e.parentElement) {
      const o = cs(e).overflowX;
      if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return e;
    }
    return null;
  };
  const srOnly = (e) => { const z = getComputedStyle(e); if ((z.clipPath && z.clipPath !== "none") || (z.clip && z.clip !== "auto")) { const r = e.getBoundingClientRect(); return r.width <= 2 || r.height <= 2; } return false; };
  const versteckt = (el) => { for (let e = el; e; e = e.parentElement) { if (e.nodeType === 1 && e !== document.body && srOnly(e)) return true; if (e.getAttribute && (e.getAttribute("aria-hidden") === "true" || e.hasAttribute("inert") || (e.classList && e.classList.contains("toasts")))) return true; } return false; };

  // ---------------------------------------------------------------- hscroll
  const se = document.scrollingElement || document.documentElement;
  const sw = Math.max(se.scrollWidth, document.body.scrollWidth);
  if (sw > vw + 1) {
    const fautifs = [];
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && r.width > 0 && r.height > 0 && !clipX(el)) {
        const p = el.parentElement, pr = p && p.getBoundingClientRect();
        // le plus haut fautif seulement : son parent tient dans l'écran
        if (!pr || pr.right <= vw + 1 || clipX(p)) fautifs.push({ s: sel(el), droite: Math.round(r.right), t: txt(el) });
      }
    }
    out.hscroll = { scrollWidth: sw, fautifs: fautifs.slice(0, MAX) };
  }

  const rgba = (c) => {
    if (!c) return null;
    let m = c.match(/color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+%?))?\)/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : +m[4])];
    m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const misch = (o, u) => [o[0] * o[3] + u[0] * (1 - o[3]), o[1] * o[3] + u[1] * (1 - o[3]), o[2] * o[3] + u[2] * (1 - o[3]), 1];

  // ---------------------------------------------- feuilles de texte peintes
  const feuilles = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim().length ? 1 : 2) });
  const vus = new Set();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el || vus.has(el) || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|TITLE)$/.test(el.tagName)) continue;
    vus.add(el);
    const range = document.createRange(); range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
    if (!rects.length) continue;
    const r = el.getBoundingClientRect();
    if (!sichtbar(el, r)) continue;
    if (r.width < 4 || r.height < 4) continue;              // replié exprès (largeur 1 px, clip) : rien de peint
    if (r.bottom < 0 || r.top > vh * 3) continue;          // trois écrans de haut, pas plus
    if (versteckt(el)) continue;
    feuilles.push({ el, rects, r });
  }

  // ---------------------------------------------------- texte qui déborde
  for (const f of feuilles) {
    const s = cs(f.el);
    // Le texte sort de sa propre boîte sans ellipse ni défilement
    if ((s.overflowX === "visible") && f.el.scrollWidth > f.el.clientWidth + 2 && f.el.clientWidth > 0 && s.display !== "inline") {
      out.texteDeborde.push({ s: sel(f.el), t: txt(f.el), de: f.el.scrollWidth - f.el.clientWidth, cas: "boite" });
      continue;
    }
    // Le texte sort de l'écran à droite / à gauche, sans ancêtre qui défile
    const tr = f.rects.reduce((a, r) => ({ l: Math.min(a.l, r.left), rr: Math.max(a.rr, r.right) }), { l: 1e9, rr: -1e9 });
    if ((tr.rr > vw + 1 || tr.l < -1) && !clipX(f.el)) { out.texteDeborde.push({ s: sel(f.el), t: txt(f.el), de: Math.round(Math.max(tr.rr - vw, -tr.l)), cas: "ecran" }); continue; }
    // Le texte est coupé par un ancêtre overflow:hidden (carte coupée) sans ellipse
    const c = clipX(f.el);
    const gekuerzt = (von, bis) => { for (let e = von; e; e = e.parentElement) { const z = cs(e); if (z.textOverflow === "ellipsis" || (z.webkitLineClamp && z.webkitLineClamp !== "none")) return true; if (e === bis) break; } return false; };
    if (c && /hidden|clip/.test(cs(c).overflowX) && !gekuerzt(f.el, c)) {
      const cr = c.getBoundingClientRect();
      if (tr.rr > cr.right + 2 || tr.l < cr.left - 2) out.texteDeborde.push({ s: sel(f.el), t: txt(f.el), de: Math.round(Math.max(tr.rr - cr.right, cr.left - tr.l)), cas: "coupe:" + sel(c) });
    }
  }

  // ------------------------------------------- textes qui se superposent
  // grille de 64 px ; deux feuilles se chevauchent si l'intersection de leurs lignes
  // de texte dépasse 4 px dans les deux sens et qu'aucune n'est l'ancêtre de l'autre.
  const G = 64, grille = new Map(), boites = [];
  for (const f of feuilles) {
    const pos = cs(f.el).position;
    for (const r of f.rects) {
      const b = { f, r, pos };
      boites.push(b);
      for (let gx = Math.floor(r.left / G); gx <= Math.floor(r.right / G); gx++)
        for (let gy = Math.floor(r.top / G); gy <= Math.floor(r.bottom / G); gy++) {
          const k = gx + ":" + gy; (grille.get(k) || grille.set(k, []).get(k)).push(b);
        }
    }
  }
  const paires = new Set();
  // En haut d'un empilement (fixed/sticky/position:absolute par-dessus) : c'est voulu (un en-tête qui couvre un texte défilé)
  const schwebt = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const p = cs(e).position; if (p === "fixed" || p === "sticky") return true; } return false; };
  for (const liste of grille.values()) {
    for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) {
      const a = liste[i], b = liste[j];
      if (a.f === b.f || a.f.el.contains(b.f.el) || b.f.el.contains(a.f.el)) continue;
      const ix = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const iy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ix > 4 && iy > 4) {
        const k = sel(a.f.el) + "|" + sel(b.f.el) + "|" + txt(a.f.el) + "|" + txt(b.f.el);
        if (paires.has(k)) continue; paires.add(k);
        if (schwebt(a.f.el) !== schwebt(b.f.el)) continue;
        // jugé AU POINT PEINT : au centre de l'intersection (dans l'écran), si l'un des deux est caché
        // sous un fond opaque (menu, popover, carte par-dessus), ce n'est pas un texte sur un texte.
        const cx = (Math.max(a.r.left, b.r.left) + Math.min(a.r.right, b.r.right)) / 2, cy = (Math.max(a.r.top, b.r.top) + Math.min(a.r.bottom, b.r.bottom)) / 2;
        if (cx < 0 || cy < 0 || cx > vw || cy > vh) continue;
        const pile = document.elementsFromPoint(cx, cy);
        const ia = pile.findIndex((e) => e === a.f.el || a.f.el.contains(e)), ib = pile.findIndex((e) => e === b.f.el || b.f.el.contains(e));
        if (ia < 0 || ib < 0) continue;
        const [hi, lo] = ia < ib ? [ia, ib] : [ib, ia];
        let gedeckt = false;
        for (let q = hi; q < lo; q++) { const z = pile[q]; if (z === a.f.el || z === b.f.el) continue; const c0 = rgba(cs(z).backgroundColor); if ((c0 && c0[3] > 0.85) || cs(z).backgroundImage !== "none") { gedeckt = true; break; } }
        if (gedeckt) continue;
        out.chevauchement.push({ a: sel(a.f.el), ta: txt(a.f.el), b: sel(b.f.el), tb: txt(b.f.el), px: Math.round(ix) + "x" + Math.round(iy) });
      }
    }
  }

  // ------------------------------------------------- cibles tactiles < 44
  const cibles = document.querySelectorAll('a[href],button,[role="button"],[role="tab"],[role="menuitem"],[role="switch"],[role="checkbox"],input:not([type="hidden"]),select,textarea,summary,[tabindex]:not([tabindex="-1"])');
  for (const el of cibles) {
    const r = el.getBoundingClientRect();
    if (!sichtbar(el, r) || versteckt(el) || el.disabled) continue;
    if (r.bottom < 0 || r.top > vh * 3) continue;
    // un lien au fil d'un paragraphe est exempté (WCAG 2.5.8 « inline »)
    if (el.tagName === "A" && cs(el).display === "inline" && el.parentElement && (el.parentElement.textContent || "").trim().length > (el.textContent || "").trim().length + 20) continue;
    // une case native dans un <label> plus grand : c'est le label qui compte
    const lab = el.closest("label"); const lr = lab && lab.getBoundingClientRect();
    let w = Math.max(r.width, lr ? lr.width : 0), h = Math.max(r.height, lr ? lr.height : 0);
    // La zone de doigt que la maison pose en ::before/::after (position:absolute, inset négatif ou width/height
    // fixées) compte : elle reçoit le tap. Sans cela la sonde surcompte (constat de M3.css-ma, 11.11).
    for (const ps of ["::after", "::before"]) {
      const z = getComputedStyle(el, ps);
      if (!z || z.content === "none" || z.content === "normal" || z.position !== "absolute" || z.pointerEvents === "none" || z.display === "none") continue;
      const px = (v) => (v && v.endsWith("px") ? parseFloat(v) : null);
      let zw = px(z.width), zh = px(z.height);
      const L = px(z.left), R = px(z.right), T = px(z.top), B = px(z.bottom);
      if (L != null && R != null && (zw == null || zw === 0)) zw = r.width - L - R;
      if (T != null && B != null && (zh == null || zh === 0)) zh = r.height - T - B;
      if (zw) w = Math.max(w, zw); if (zh) h = Math.max(h, zh);
    }
    if (w < 44 || h < 44) out.ciblePetite.push({ s: sel(el), t: txt(el) || el.getAttribute("aria-label") || el.getAttribute("title") || "", wh: Math.round(w) + "x" + Math.round(h) });
  }

  // -------------------------------------------------------- contraste
  const fondDe = (el) => {
    const lagen = [];
    for (let e = el; e; e = e.parentElement) {
      const s = cs(e);
      if (s.backgroundImage && s.backgroundImage !== "none") return null;      // dégradé / image : inconnu
      if (s.filter && s.filter !== "none") return null;
      const c = rgba(s.backgroundColor);
      if (c && c[3] > 0) { lagen.push(c); if (c[3] >= 1) break; }
    }
    let fond = [255, 255, 255, 1];
    if (!lagen.length || lagen[lagen.length - 1][3] < 1) { const c = rgba(cs(document.documentElement).backgroundColor); fond = c && c[3] > 0 ? misch(c, fond) : fond; }
    for (let i = lagen.length - 1; i >= 0; i--) fond = misch(lagen[i], fond);
    return fond;
  };
  const opac = (el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= +cs(e).opacity; return o; };
  for (const f of feuilles) {
    const s = cs(f.el);
    if (f.el.closest("svg") || f.el.closest(':disabled,[aria-disabled="true"]')) continue;
    const fg0 = rgba(s.color); if (!fg0) continue;
    const bg = fondDe(f.el); if (!bg) continue;
    const fg = misch([fg0[0], fg0[1], fg0[2], fg0[3] * opac(f.el)], bg);
    const L1 = lum(fg), L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const px = parseFloat(s.fontSize), fett = +s.fontWeight >= 700;
    const seuil = (px >= 24 || (px >= 18.66 && fett)) ? 3 : 4.5;
    if (ratio < seuil) out.contraste.push({ s: sel(f.el), t: txt(f.el), ratio: Math.round(ratio * 100) / 100, seuil, fg: s.color, bg: `rgb(${bg.slice(0, 3).map(Math.round).join(",")})` });
  }

  // ------------------------------------------- sticky / fixed transparent
  // W11 (12.11, M2 pour M3) : une bande ne compte que le texte PEINT SUR ELLE. Le texte posé sur une
  // surface opaque descendante (la feuille d'une modale, une carte, un en-tête) ne voit pas ce qui
  // défile derrière la bande : il ne compte pas (avant : `textContent`, qui faisait d'un hôte plein
  // écran ou d'un voile de modale une « bande transparente » — 100 faux positifs dans ma.json).
  // Un descendant fixed/sticky est jugé pour lui-même ; un texte caché (display:none) ne compte pas.
  const deckt = (z) => {
    const c0 = rgba(z.backgroundColor);
    const flou = (z.backdropFilter && z.backdropFilter !== "none") || (z.webkitBackdropFilter && z.webkitBackdropFilter !== "none");
    return !!((c0 && c0[3] >= 0.9) || (z.backgroundImage && z.backgroundImage !== "none") || flou);
  };
  const texteSurBande = (bande) => {
    const w = document.createTreeWalker(bande, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.nodeValue.trim().length ? 1 : 2) });
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      let libre = true;
      for (let e = n.parentElement; e && e !== bande; e = e.parentElement) {
        const z = cs(e);
        if (z.display === "none" || z.position === "fixed" || z.position === "sticky" || deckt(z)) { libre = false; break; }
      }
      if (libre && n.parentElement && cs(n.parentElement).visibility !== "hidden") return true;
    }
    return false;
  };
  for (const el of document.body.querySelectorAll("*")) {
    const s = cs(el);
    if (s.position !== "sticky" && s.position !== "fixed") continue;
    const r = el.getBoundingClientRect();
    if (!sichtbar(el, r) || r.height < 24 || r.width < 120 || versteckt(el)) continue;
    if (!texteSurBande(el)) continue;
    const c = rgba(s.backgroundColor);
    const blur = (s.backdropFilter && s.backdropFilter !== "none") || (s.webkitBackdropFilter && s.webkitBackdropFilter !== "none");
    if ((!c || c[3] < 0.9) && s.backgroundImage === "none" && !blur) out.sticky.push({ s: sel(el), pos: s.position, bg: s.backgroundColor, t: txt(el) });
  }

  // -------------------------------------------- var(--x) jamais définies
  if (opt.vars) {
    const def = new Set(), ref = new Map();
    const lesen = (rules, quelle) => {
      for (const r of rules) {
        if (r.cssRules && !r.style) { lesen(r.cssRules, quelle); continue; }
        if (!r.style) continue;
        for (let i = 0; i < r.style.length; i++) { const p = r.style[i]; if (p.startsWith("--")) def.add(p); }
        const t = r.style.cssText;
        // var(--x) SANS repli (une virgule avant la parenthèse fermante = repli)
        for (const m of t.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!ref.has(m[1])) ref.set(m[1], (r.selectorText || "@") + " ‹" + quelle + "›");
        if (r.cssRules) lesen(r.cssRules, quelle);
      }
    };
    for (const sh of document.styleSheets) { try { lesen(sh.cssRules, (sh.href || "inline").split("/").pop().slice(0, 40)); } catch { /* feuille étrangère */ } }
    for (const el of document.querySelectorAll("[style]")) {
      for (let i = 0; i < el.style.length; i++) if (el.style[i].startsWith("--")) def.add(el.style[i]);
      for (const m of (el.getAttribute("style") || "").matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) if (!ref.has(m[1])) ref.set(m[1], "style=" + sel(el));
    }
    for (const [v, wo] of ref) if (!def.has(v)) out.varNonDefinie.push({ v, wo });
  }

  // ------------------------------------- mode sombre cassé (12.11, audit complet)
  // Fond clair résiduel : en thème sombre, un bloc visible ≥ 2000 px² dont le PROPRE fond opaque est clair (luminance > 0,8).
  out.sombreCasse = [];
  if (opt.dunkel) {
    for (const el of document.body.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width * r.height < 2000 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      const s = cs(el); if (s.visibility === "hidden" || s.display === "none" || +s.opacity < 0.5) continue;
      const c = rgba(s.backgroundColor); if (!c || c[3] < 0.9) continue;
      if (el.tagName === "IMG" || el.tagName === "VIDEO" || el.tagName === "CANVAS" || versteckt(el)) continue;
      const L = lum(c); if (L > 0.8) out.sombreCasse.push({ s: sel(el), bg: s.backgroundColor, wh: `${Math.round(r.width)}x${Math.round(r.height)}`, t: txt(el) });
    }
  }

  for (const k of ["texteDeborde", "chevauchement", "ciblePetite", "contraste", "sticky", "sombreCasse"]) { out["n_" + k] = out[k].length; out[k] = out[k].slice(0, MAX); }
  return out;
}
