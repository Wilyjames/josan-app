// Audit visuel dans la page (C2-CSS-RESSOURCEN, revue V2 22.12) : majuscules, textes coupés, recouvrements, contrastes faibles,
// espacements irréguliers. Renvoie des listes compactes ; évalué par releve.mjs --audit (aucune écriture).
(() => {
  const racine = document.querySelector("main") || document.querySelector(".content") || document.querySelector(".maapp") || document.body;
  const anker = (e) => { const a = e.closest("[data-anker]"); return a ? a.getAttribute("data-anker") : ""; };
  const kurz = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const sichtbar = (e) => { if (!e.getClientRects().length) return false; if (e.checkVisibility && !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false; const c = getComputedStyle(e); if (c.visibility === "hidden" || +c.opacity === 0) return false;
    const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const fest = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === "fixed" || p === "sticky") return true; } return false; };
  const eigen = (e) => [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  const els = [...racine.querySelectorAll("*")].filter((e) => eigen(e).length && sichtbar(e) && !fest(e) && !e.closest("svg,select,option,[aria-hidden=true]"));
  const res = { v2e: racine.querySelectorAll("[class*=v2e],[class*=v2t-],[class*=v2m-]").length, gross: [], coupe: [], recouvre: [], contraste: [], espaces: [], large: [] };
  // majuscules
  for (const e of els) { const t = eigen(e).map((n) => n.textContent).join("").trim(); if (t.length < 3) continue;
    const css = getComputedStyle(e).textTransform === "uppercase" && /[a-zäöüß]/.test(t);
    if (css || (/[A-ZÄÖÜ]{4}/.test(t) && !/[a-zäöüß]/.test(t))) res.gross.push({ art: css ? "css" : "text", t: t.slice(0, 40), el: kurz(e), a: anker(e) }); }
  // coupé : contenu plus large/haut que la boîte qui le cache
  for (const e of els) { for (let x = e, k = 0; x && x !== racine && k < 3; x = x.parentElement, k++) { const c = getComputedStyle(x);
      const hx = c.overflowX === "hidden" || c.overflowX === "clip", hy = c.overflowY === "hidden" || c.overflowY === "clip";
      if ((hx && x.scrollWidth > x.clientWidth + 1) || (hy && x.scrollHeight > x.clientHeight + 2 && x.clientHeight > 0)) {
        res.coupe.push({ t: e.textContent.trim().slice(0, 40), el: kurz(x), a: anker(e), d: `${x.scrollWidth}/${x.clientWidth} ${x.scrollHeight}/${x.clientHeight}` }); break; } } }
  for (const e of racine.querySelectorAll("*")) { if (!sichtbar(e) || fest(e)) continue; const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 1) { let scroll = false; for (let x = e.parentElement; x; x = x.parentElement) { if (/auto|scroll|hidden|clip/.test(getComputedStyle(x).overflowX)) { scroll = true; break; } }
      if (!scroll) res.large.push({ el: kurz(e), a: anker(e), r: Math.round(r.right) }); } }
  // recouvrements : rectangles de texte
  const rects = [];
  for (const e of els) for (const n of eigen(e)) { const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width > 2 && r.height > 4) rects.push({ e, r, t: n.textContent.trim().slice(0, 30) }); }
  rects.sort((a, b) => a.r.top - b.r.top);
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length && rects[j].r.top < rects[i].r.bottom - 3; j++) {
    const A = rects[i], B = rects[j]; if (A.e === B.e || A.e.contains(B.e) || B.e.contains(A.e)) continue;
    const w = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), h = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
    if (w > 3 && h > 4) res.recouvre.push({ r: [Math.round(A.r.left), Math.round(A.r.top + scrollY), Math.round(B.r.left), Math.round(B.r.top + scrollY)], t: A.t + " ⟂ " + B.t, el: kurz(A.e) + " / " + kurz(B.e), a: anker(A.e) }); }
  // contraste
  const col = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) { const k = String(s).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/); return k ? [k[1] * 255, k[2] * 255, k[3] * 255, k[4] === undefined ? 1 : +k[4]] : null; }
    const p = m[1].split(/[ ,\/]+/).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const mix = (o, u) => [0, 1, 2].map((i) => o[i] * o[3] + u[i] * (1 - o[3])).concat(1);
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  for (const e of els) { if (e.closest(":disabled,[aria-disabled=true]")) continue; const c = getComputedStyle(e); let fg = col(c.color); if (!fg) continue;
    const schichten = []; let grad = false, op = 1;
    for (let x = e; x; x = x.parentElement) { const k = getComputedStyle(x); op *= +k.opacity; if (k.backgroundImage !== "none") { grad = true; break; } const b = col(k.backgroundColor); if (b && b[3] > 0) { schichten.push(b); if (b[3] >= 1) break; } }
    if (grad) continue;
    let bg = [255, 255, 255, 1]; for (const s of schichten.reverse()) bg = mix(s, bg);
    fg = mix([fg[0], fg[1], fg[2], fg[3] * op], bg);
    const q = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    const gross = parseFloat(c.fontSize) >= 24 || (parseFloat(c.fontSize) >= 18.6 && +c.fontWeight >= 700);
    if (q < (gross ? 3 : 4.5)) res.contraste.push({ t: e.textContent.trim().slice(0, 30), el: kurz(e), a: anker(e), q: Math.round(q * 100) / 100, fg: c.color, bg: `rgb(${bg.slice(0, 3).map(Math.round)})` }); }
  // espacements : écarts verticaux entre blocs frères dans un même conteneur
  for (const p of [racine, ...racine.querySelectorAll("[class*=v2], .content, section, .sec")]) { if (!sichtbar(p)) continue;
    const k = [...p.children].filter((x) => sichtbar(x) && !["fixed", "absolute"].includes(getComputedStyle(x).position));
    if (k.length < 3) continue; const g = [];
    for (let i = 1; i < k.length; i++) { const a = k[i - 1].getBoundingClientRect(), b = k[i].getBoundingClientRect(); if (b.top >= a.bottom - 1) g.push(Math.round(b.top - a.bottom)); }
    const u = [...new Set(g.map((x) => Math.round(x / 3) * 3))];
    if (u.length >= 3) res.espaces.push({ el: kurz(p), a: anker(p), g: g.slice(0, 14).join(",") }); }
  return res;
})()
