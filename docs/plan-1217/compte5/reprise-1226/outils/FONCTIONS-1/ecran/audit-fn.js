const AUDIT = (modus) => {
  const W = innerWidth, M = document.querySelector("main") || document.querySelector(".content") || document.body, aus = [];
  const wer = (e) => { const a = e.closest("[data-anker]"); const t = (e.innerText || e.getAttribute("aria-label") || e.placeholder || "").replace(/\s+/g, " ").trim().slice(0, 50); return (a ? "[" + a.getAttribute("data-anker") + "] " : "") + e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "") + " «" + t + "»"; };
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return null; const c = getComputedStyle(e); if (c.visibility === "hidden" || c.display === "none" || +c.opacity < 0.05) return null; return r; };
  const imRollkasten = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll)/.test(c.overflowX) && p.scrollWidth > p.clientWidth + 2) return p; } return null; };
  const abgeschnitten = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const c = getComputedStyle(p); if (/(hidden|clip)/.test(c.overflowX)) { const pr = p.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.right > pr.right + 3 || r.left < pr.left - 3) return p; } } return null; };
  if (modus !== "dunkel") {
    if (document.documentElement.scrollWidth > W + 1) aus.push(["seite-breiter", "scrollWidth " + document.documentElement.scrollWidth + " > " + W]);
    const els = M.querySelectorAll("button,a,[role=button],input,select,textarea,h1,h2,h3,h4,th,td,label,p,span,b,strong,li,summary,div");
    for (const e of els) { if (e.closest("nav,header,aside,[data-anker='mobbar'],.mobbar")) continue; const r = sichtbar(e); if (!r) continue;
      const eigen = [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().length > 1); const knopf = /^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(e.tagName) || e.getAttribute("role") === "button";
      if (!eigen && !knopf) continue;
      if ((r.right > W + 2 || r.left < -2) && !imRollkasten(e)) aus.push(["ausserhalb", wer(e) + " x=" + Math.round(r.left) + ".." + Math.round(r.right)]);
      else { const p = abgeschnitten(e); if (p && !imRollkasten(e)) aus.push(["abgeschnitten", wer(e) + " in " + wer(p).slice(0, 60)]); }
      const c = getComputedStyle(e);
      if (eigen && /(hidden|clip)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 2) aus.push([c.textOverflow === "ellipsis" ? "gekuerzt" : "text-abgeschnitten", wer(e) + " " + e.scrollWidth + ">" + e.clientWidth]);
      if (eigen && /(hidden|clip)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 3 && !/(auto|scroll)/.test(c.overflowY) && !c.webkitLineClamp?.match(/\d/)) aus.push(["text-hoehe-abgeschnitten", wer(e) + " " + e.scrollHeight + ">" + e.clientHeight]);
      if (eigen && r.width < 48 && r.height > 90 && (e.innerText || "").trim().length > 12) aus.push(["zerquetscht", wer(e) + " " + Math.round(r.width) + "x" + Math.round(r.height)]);
      if (knopf && e.tagName !== "INPUT" && W <= 414 && (r.width < 20 || r.height < 20) && (e.innerText || "").trim()) aus.push(["knopf-winzig", wer(e) + " " + Math.round(r.width) + "x" + Math.round(r.height)]);
    }
    for (const e of M.querySelectorAll("*")) { const c = getComputedStyle(e); if (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 8 && e.clientHeight > 40 && !e.closest("nav,header,aside,[role=dialog]") && !/^(TEXTAREA|SELECT)$/.test(e.tagName)) aus.push(["rollkasten", wer(e).slice(0, 70) + " " + e.clientHeight + "/" + e.scrollHeight]); }
  }
  // contraste
  const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const rgba = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  const grund = (e) => { let acc = null; for (let p = e; p; p = p.parentElement) { const c = getComputedStyle(p); if (c.backgroundImage && c.backgroundImage !== "none") return null; const b = rgba(c.backgroundColor); if (b && b[3] > 0) { if (!acc) acc = b; else { const a = acc[3]; acc = [acc[0] * a + b[0] * (1 - a), acc[1] * a + b[1] * (1 - a), acc[2] * a + b[2] * (1 - a), Math.min(1, a + b[3] * (1 - a))]; } if (acc[3] >= 0.98) return acc; } } const w = modus === "dunkel" ? [16, 20, 30, 1] : [255, 255, 255, 1]; if (!acc) return w; const a = acc[3]; return [acc[0] * a + w[0] * (1 - a), acc[1] * a + w[1] * (1 - a), acc[2] * a + w[2] * (1 - a), 1]; };
  const seen = new Set();
  for (const e of M.querySelectorAll("*")) { if (e.closest("nav,header,aside,svg")) continue; if (![...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim().length > 1)) continue; if (!sichtbar(e)) continue; const c = getComputedStyle(e); const f = rgba(c.color), b = grund(e); if (!f || !b) continue; const fa = f[3] * +c.opacity; const fm = [f[0] * fa + b[0] * (1 - fa), f[1] * fa + b[1] * (1 - fa), f[2] * fa + b[2] * (1 - fa)]; const l1 = lum(fm), l2 = lum(b), k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (k < 2.6) { const key = c.color + "|" + b.map(Math.round).join(",") + "|" + (e.className || e.tagName); if (seen.has(key)) continue; seen.add(key); aus.push(["kontrast", k.toFixed(2) + " " + wer(e) + " " + c.color + " auf " + b.slice(0, 3).map(Math.round).join(",")]); } }
  return aus;
};
