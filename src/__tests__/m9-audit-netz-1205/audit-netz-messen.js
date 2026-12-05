// M9 (05.12) audit Netz/Tagesbericht — le MESUREUR (exécuté dans la page, sans import) : pour chaque carte, les défauts
// que la propriétaire nomme. Rend [{ karte, defekte: [{ art, wo, wert }] }]. Seuils : contraste AA 4,5 (3 pour ≥ 18,66 px gras / 24 px),
// au plus DEUX graisses par carte, aucun emoji, rien hors de la fenêtre, aucun texte coupé, aucun bouton hors de sa carte ou recouvert.
export const MESSEN = (sel) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 1; const g = cv.getContext("2d", { willReadFrequently: true });
  const okt = (c) => { g.clearRect(0, 0, 1, 1); g.fillStyle = "#000"; g.fillStyle = c; g.fillRect(0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; };
  const ueber = (v, h, a = v.a) => ({ r: v.r * a + h.r * (1 - a), g: v.g * a + h.g * (1 - a), b: v.b * a + h.b * (1 - a), a: 1 });
  const lum = ({ r, g: gg, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
  const fond = (e) => { const s = []; let n = e; while (n) { const c = okt(getComputedStyle(n).backgroundColor); if (c.a > 0) { s.push(c); if (c.a >= 1) break; } n = n.parentElement; }
    let f = s.length && s[s.length - 1].a >= 1 ? s.pop() : okt(getComputedStyle(document.body).backgroundColor); for (let i = s.length - 1; i >= 0; i--) f = ueber(s[i], f); return f; };
  const deckung = (e) => { let o = 1; for (let n = e; n; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity || "1"); return o; };
  const kontrast = (e) => { const f = fond(e), o = deckung(e), t = ueber(okt(getComputedStyle(e).color), f); const ts = ueber(t, f, o); const a = lum(ts), b = lum(f); return Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100; };
  const sichtbar = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return s.visibility !== "hidden" && s.display !== "none" && r.width > 0 && r.height > 0 && parseFloat(s.opacity) > 0.01; };
  const name = (e) => { const t = e.tagName.toLowerCase(); const c = typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""; return t + c + " « " + (e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 28) + " »"; };
  const vw = document.documentElement.clientWidth;
  const wurzel = document.querySelector(sel);
  if (!wurzel) return [{ karte: sel, fehlt: true, defekte: [] }];
  const karten = [...wurzel.children].filter(sichtbar);
  const out = [];
  if (document.documentElement.scrollWidth > vw + 1) out.push({ karte: "(page)", defekte: [{ art: "debordement", wo: "page", wert: document.documentElement.scrollWidth + " > " + vw }] });
  for (const k of karten) {
    const titel = (k.innerText || "").trim().split("\n")[0].replace(/\p{Extended_Pictographic}|️/gu, "").trim().slice(0, 40);
    const d = []; const kr = k.getBoundingClientRect();
    const alle = [k, ...k.querySelectorAll("*")].filter(sichtbar);
    // débordement : hors de la fenêtre, ou hors de sa carte
    for (const e of alle) { const r = e.getBoundingClientRect(); if (r.right > vw + 1 || r.left < -1) d.push({ art: "debordement", wo: name(e), wert: `${Math.round(r.left)}..${Math.round(r.right)} / ${vw}` });
      else if (r.right > kr.right + 1 && getComputedStyle(e).position !== "fixed") d.push({ art: "debordement", wo: name(e), wert: `droite ${Math.round(r.right)} > carte ${Math.round(kr.right)}` }); }
    // texte coupé : boîte qui cache son propre texte
    // (le texte réservé au lecteur d'écran — boîte d'1 px, `clip` — n'est pas un texte coupé)
    const nurLeser = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return (r.width <= 2 && r.height <= 2) || /rect\(0/.test(s.clip) || s.clipPath === "inset(50%)"; };
    for (const e of alle) { const s = getComputedStyle(e); if (nurLeser(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if ((/hidden|clip/.test(s.overflowX) || s.textOverflow === "ellipsis") && e.scrollWidth > e.clientWidth + 1) d.push({ art: "texte-coupe", wo: name(e), wert: `${e.scrollWidth} > ${e.clientWidth}` });
      if (/hidden|clip/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 2 && s.webkitLineClamp === "none") d.push({ art: "texte-coupe", wo: name(e), wert: `h ${e.scrollHeight} > ${e.clientHeight}` }); }
    // contraste et graisses des textes visibles
    const gew = new Map(); const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); const gesehen = new Set();
    for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.textContent.trim(); if (!t || !/[\p{L}\p{N}]/u.test(t)) continue; const e = n.parentElement; if (!e || !sichtbar(e) || gesehen.has(e) || nurLeser(e)) continue; gesehen.add(e);
      const s = getComputedStyle(e); const gw = String(Math.round(parseFloat(s.fontWeight) / 100) * 100); if (!gew.has(gw)) gew.set(gw, []); if (gew.get(gw).length < 3) gew.get(gw).push(name(e));
      const px = parseFloat(s.fontSize), fett = parseFloat(s.fontWeight) >= 700; const soll = (px >= 24 || (fett && px >= 18.66)) ? 3 : 4.5;
      const c = kontrast(e); if (c < soll) d.push({ art: "contraste", wo: name(e), wert: `${c} < ${soll}` }); }
    // les repères graphiques (::before avec un signe : « ≡ », « ▦ ») — élément graphique, AA 3:1 contre leur pastille
    for (const e of alle) { const ps = getComputedStyle(e, "::before"); const inhalt = ps.content; if (!inhalt || inhalt === "none" || inhalt === "normal" || !/[^"'\s]/.test(inhalt.replace(/^["']|["']$/g, ""))) continue;
      if (ps.display === "none" || parseFloat(ps.width) === 0) continue; const pf = okt(ps.backgroundColor); const unten = fond(e); const fl = pf.a > 0 ? ueber(pf, unten) : unten;
      const zei = ueber(okt(ps.color), fl); const a = lum(zei), bb = lum(fl); const c = Math.round(((Math.max(a, bb) + 0.05) / (Math.min(a, bb) + 0.05)) * 100) / 100;
      if (c < 3) d.push({ art: "contraste", wo: "::before " + inhalt.slice(0, 6) + " de " + name(e), wert: `${c} < 3` }); }
    if (gew.size > 2) d.push({ art: "graisses", wo: titel, wert: [...gew.keys()].sort().join("/"), proben: Object.fromEntries(gew) });
    // emoji
    const emo = [...new Set(((k.innerText || "").match(/\p{Extended_Pictographic}/gu) || []))]; if (emo.length) d.push({ art: "emoji", wo: titel, wert: emo.join(" ") });
    // boutons cachés / recouverts
    for (const b of k.querySelectorAll("button, [role=button], a[href], summary")) { if (!sichtbar(b)) continue; const r = b.getBoundingClientRect();
      if (r.right > kr.right + 1 || r.left < kr.left - 1 || r.right > vw + 1) { d.push({ art: "bouton-cache", wo: name(b), wert: "hors de la carte" }); continue; }
      const x = Math.min(vw - 1, r.left + r.width / 2), y = r.top + r.height / 2; if (y < 0 || y > innerHeight) continue;
      const oben = document.elementFromPoint(x, y); if (oben && !b.contains(oben) && !oben.contains(b)) d.push({ art: "bouton-cache", wo: name(b), wert: "recouvert par " + name(oben) }); }
    out.push({ karte: titel || name(k), defekte: d, gewichte: Object.fromEntries([...gew].map(([w, l]) => [w, l.length])) });
  }
  return out;
};
