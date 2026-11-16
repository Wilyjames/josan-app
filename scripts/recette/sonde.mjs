// ============================================================
//  LAUF 4 · APRÈS — LA SONDE D'ÉCRAN du kit de recette (scripts/recette/ecrans-ma-komm.mjs).
//  Une seule fonction, autonome (elle est sérialisée dans la page par page.evaluate) : débordement,
//  cibles de toucher ≥ 44 (zone de toucher, pseudo-éléments, sondes ±21, ancêtres qui défilent), champs natifs.
//  Banc : scripts/recette/sonde-banc.mjs (pages d'essai + mutant sans la règle des ancêtres qui défilent).
// ============================================================
export const SONDE = ({ racine, tel, regelDefilement = true, regelBarre = true, regelHaus = true }) => {
  const vw = window.innerWidth;
  const root = (racine && document.querySelector(racine)) || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.01 && !e.closest("[aria-hidden=true],[inert]"); };
  const nom = (e) => ((e.getAttribute("data-anker") || e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || e.tagName) + "").trim().replace(/\s+/g, " ").slice(0, 32);
  const defileX = (e) => { for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
  const deb = [];
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) deb.push(`document ${document.documentElement.scrollWidth}>${document.documentElement.clientWidth}`);
  for (const e of root.querySelectorAll("*")) { if (deb.length > 6) break; const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > vw + 1 && vis(e) && !defileX(e)) deb.push(`${nom(e)} → ${Math.round(r.right)}px`); }
  const petits = [], ignores = [];
  if (tel) for (const e of root.querySelectorAll("button,a[href],[role=button],input:not([type=hidden]),textarea,select,[role=tab],[role=checkbox],[role=switch]")) {
    if (!vis(e) || e.disabled) continue; let r = e.getBoundingClientRect();
    if (r.width >= 44 && r.height >= 44) continue;
    // RÈGLE DES ANCÊTRES QUI DÉFILENT (KOMM-11, 08.11) : une cible dont le centre — ou la zone de toucher ±22 —
    // sort du rectangle d'un ancêtre qui défile ou rogne (overflow auto/scroll/hidden/clip) est rognée : vis() la croit
    // visible, les sondes tombent sur ce qui est dessous. On la ramène d'abord dedans (scrollIntoView), puis on la
    // juge ; si son CENTRE ne peut pas y entrer, elle est IGNORÉE avec son motif (jamais comptée verte ni rouge en silence).
    if (regelDefilement) {
      // marge 0 : le centre ; marge 22 : la zone de toucher (±22 autour du centre) déborde de l'ancêtre.
      const rogne = (marge) => { const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
        for (let p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
          const cs = getComputedStyle(p); if (!/(auto|scroll|hidden|clip)/.test(cs.overflowX + " " + cs.overflowY)) continue;
          const a = p.getBoundingClientRect(); if (cx - marge < a.left || cx + marge > a.right || cy - marge < a.top || cy + marge > a.bottom) return p; }
        return null; };
      if (rogne(22)) {
        e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); r = e.getBoundingClientRect();
        const p = rogne(0); if (p) { ignores.push(`${nom(e)} : centre hors de ${p.id ? "#" + p.id : p.tagName.toLowerCase() + (p.className && typeof p.className === "string" ? "." + p.className.split(" ")[0] : "")} même après défilement`); continue; }
      }
    }
    // LA ZONE DE TOUCHER peut dépasser la boîte : ::before/::after en position absolue, parfois décalés du texte.
    // On mesure la boîte de toucher = élément ∪ pseudo-éléments, puis on SONDE son centre à ±21 (une cible de 44 a
    // ses bords à ±22) par elementFromPoint : un toucher sur un pseudo-élément rend son élément.
    if (r.top < 60 || r.bottom > innerHeight - 60 || r.left < 0 || r.right > vw) { e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); r = e.getBoundingClientRect(); }
    // Boîtes candidates : l'élément, puis chaque pseudo-élément en position absolue (left/top + translation du transform).
    const boitesVon = (r) => {
      const boites = [{ l: r.left, t: r.top, w: r.width, h: r.height }];
      if (getComputedStyle(e).position !== "static") for (const ps of ["::before", "::after"]) {
        const cs = getComputedStyle(e, ps);
        if (cs.content === "none" || cs.content === "normal" || cs.position !== "absolute" || cs.display === "none" || cs.pointerEvents === "none") continue;
        const w = parseFloat(cs.width), h = parseFloat(cs.height); if (!(w > 0 && h > 0)) continue;
        const L = parseFloat(cs.left), T = parseFloat(cs.top), R = parseFloat(cs.right), B = parseFloat(cs.bottom);
        let x0 = Number.isFinite(L) ? r.left + e.clientLeft + L : r.right - e.clientLeft - (Number.isFinite(R) ? R : 0) - w;
        let y0 = Number.isFinite(T) ? r.top + e.clientTop + T : r.bottom - e.clientTop - (Number.isFinite(B) ? B : 0) - h;
        const m = /matrix\(([^)]+)\)/.exec(cs.transform || ""); if (m) { const v = m[1].split(",").map(Number); x0 += v[4] || 0; y0 += v[5] || 0; }
        boites.push({ l: x0, t: y0, w, h });
      }
      return boites;
    };
    const touche = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
    // Une boîte passe sur un axe si elle mesure ≥ 44 sur cet axe ET que ses deux sondes à ±21 du centre touchent l'élément.
    const juger = (boites) => {
      let best = boites[0];
      for (const b of boites) {
        const cx = b.l + b.w / 2, cy = b.t + b.h / 2;
        const h = b.h >= 43.5 && touche(cx, cy - 21) && touche(cx, cy + 21), w = b.w >= 43.5 && touche(cx - 21, cy) && touche(cx + 21, cy);
        if (h && w) return { ok: true, best: b };
        if (b.w * b.h > best.w * best.h) best = b;
      }
      return { ok: false, best };
    };
    // Une sonde qui tombe sur un élément FIXE ou COLLANT (barre d'onglets, en-tête) qui ne contient pas la cible : la cible passe
    // seulement sous la barre à cette position de défilement. Elle est ramenée au centre (si la page le permet) et rejugée UNE fois ;
    // si elle reste couverte (la page ne défile pas, ou la barre la couvre au centre aussi), elle reste rouge.
    const sousBarre = (b) => { const cx = b.l + b.w / 2, cy = b.t + b.h / 2; for (const [x, y] of [[cx, cy - 21], [cx, cy + 21], [cx - 21, cy], [cx + 21, cy]]) {
      let t = document.elementFromPoint(x, y); if (!t || t === e || e.contains(t) || t.contains(e)) continue;
      for (; t && t !== document.body; t = t.parentElement) { const p = getComputedStyle(t).position; if (p === "fixed" || p === "sticky") return true; } } return false; };
    let j = juger(boitesVon(r));
    if (!j.ok && regelBarre && sousBarre(j.best)) { e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); r = e.getBoundingClientRect(); j = juger(boitesVon(r)); }
    const hautOk = j.ok, largeOk = j.ok, best = j.best;
    if (hautOk && largeOk) continue;
    // Le libellé : quel axe manque à la plus grande boîte ; si elle est assez grande, ses sondes ont raté (couverte ou décalée).
    const qui = () => { const cx = best.l + best.w / 2, cy = best.t + best.h / 2; for (const [x, y] of [[cx, cy - 21], [cx, cy + 21], [cx - 21, cy], [cx + 21, cy]]) { const t = document.elementFromPoint(x, y); if (!t || (t !== e && !e.contains(t))) return t ? nom(t.closest("button,a,[role=button],input,textarea") || t) : "hors fenêtre"; } return "?"; };
    const pourquoi = best.h >= 43.5 && best.w >= 43.5 ? ` (zone couverte : une sonde ±21 touche « ${qui()} »)` : `${best.h >= 43.5 ? "" : " (<44 en hauteur)"}${best.w >= 43.5 ? "" : " (<44 en largeur)"}`;
    petits.push(`${nom(e)} ${Math.round(best.w)}×${Math.round(best.h)}${pourquoi}`);
  }
  // L'input interne de DatumFeld (src/components/DatumFeld.jsx, span.datum-feld) est voulu : texte transparent sous le calque maison.
  // 09.11 : de même pour ZeitFeld (src/components/ZeitFeld.jsx, span.zeit-feld), le champ d'heure de la maison (KOMM-11).
  const natifs = [...root.querySelectorAll("select,input[type=date],input[type=time],input[type=datetime-local],input[type=month],input[type=week]")].filter((e) => vis(e) && !(regelHaus && e.closest(".datum-feld, .zeit-feld"))).map((e) => `${e.tagName.toLowerCase()}${e.type ? "[" + e.type + "]" : ""} ${nom(e)}`);
  return { deb, petits, natifs, ignores };
};
