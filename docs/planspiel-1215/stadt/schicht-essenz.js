// ============================================================
//  Planspiel 1215 · couche « essenz » : la vue qui s'ouvre par défaut — un DESSIN 2D isométrique.
//  Une ville de nuit, sobre, en arrière-plan (canvas, dessinée une fois) ; par-dessus, SEULEMENT les branchements du système (SVG) :
//    la ligne de la Kette der Stunde et ses 7 haltes · la Betriebslinie qui relie les 12 Abteilungen · le Zwilling · la Baustelle B.
//  UNE interaction à la fois, choisie par la personne, jouée avec la grammaire de la propriétaire :
//    lumière dorée = une heure · train = un dossier (Ablauf) · lumière qui monte vers la tour = un signal · éclair bleu = une Störung ·
//    carte qui vole = une décision envoyée à un profil · main dorée = le Zwilling agit lui-même (après « Ja ») · halte qui pulse = le goulot ·
//    gris = nicht gemessen · pointillé = noch nicht programmiert.
//  RIEN n'est inventé : les 8 Störungen viennent de stadt.json (konzept.ereignisse), les 53 Abläufe et leurs étapes de daten.json
//  (listen.ablaeufe, funktionen → abteilung), les 10 Handlungsketten de listen.ketten, leurs textes de info() des couches netz et kette.
//  Les ids cliquables sont les VRAIS ids (g1…g7, prof.<profil>, zw.tuerme, bs.B, luecke) : la carte, « Öffnen » et le registre marchent tels quels.
// ============================================================
(function () {
  const Z = window.ZS; if (!Z) return;
  const NS = "http://www.w3.org/2000/svg", W = 1600, H = 1000, OY = 130, AB = 125;
  // la ligne principale : trois tronçons dans les directions isométriques (pente ± 1/2)
  const haupt = (x) => OY + (x <= 370 ? 445 - (x + 30) / 2 : x <= 1010 ? 245 + (x - 370) / 2 : 565 - (x - 1010) / 2);
  const GX = [170, 290, 530, 690, 850, 1170, 1370];
  const NORD = [["chefin", 240], ["projektmanager", 450], ["verwaltung", 610], ["qm", 770], ["lnb", 1175], ["lohn", 1335]];
  const SUED = [["einsatzleiter", 250], ["unterkunft", 450], ["fahrgemeinschaft", 610], ["material", 770], ["fuhrpark", 1090], ["master", 1250]];
  const X_W = 100, X_O = 1500, TURM = { x: 1010, y: 318 + OY, h: 172 }, BAU = { x: 1396, y: 593 + OY };
  const HAUPT_P = [[-40, haupt(-40)], [370, 245 + OY], [1010, 565 + OY], [1640, haupt(1640)]];
  const RING_P = [[X_W, haupt(X_W) - AB], [370, 245 + OY - AB], [1010, 565 + OY - AB], [X_O, haupt(X_O) - AB], [X_O, haupt(X_O) + AB], [1010, 565 + OY + AB], [370, 245 + OY + AB], [X_W, haupt(X_W) + AB]];
  const STICH = [[[1010, 565 + OY - AB], [TURM.x, TURM.y]], [[1300, haupt(1300) + AB], [BAU.x, BAU.y]]];
  const P = new Map();   // id → { x, y } : le point du nœud sur le dessin
  let A = null, CTX = null, SVG = null, RAHMEN = null, FXG = null, RING = null, RING_L = 0;
  const HALT = {};
  const RUHE = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pname = (p) => (A.profilName && A.profilName(p)) || (A.profile && (A.profile()[p] || p)) || p;
  const std = (x) => (x == null ? "nicht gemessen" : `${A.zahl(x)} Std.`);
  const el = (tag, attr, eltern) => { const e = document.createElementNS(NS, tag); for (const k in attr) e.setAttribute(k, attr[k]); if (eltern) eltern.appendChild(e); return e; };
  // un tracé aux coins arrondis
  function weg(pts, r, zu) {
    const n = pts.length, d = []; const hin = (a, b, l) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [a[0] + (dx / L) * l, a[1] + (dy / L) * l]; };
    for (let i = 0; i < n; i += 1) { const p = pts[i], v = pts[(i - 1 + n) % n], w = pts[(i + 1) % n]; if (!zu && (i === 0 || i === n - 1)) { d.push(`${i ? "L" : "M"}${p[0]} ${p[1]}`); continue; }
      const a = hin(p, v, r), b = hin(p, w, r); d.push(`${i ? "L" : "M"}${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${p[0]} ${p[1]} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`); }
    return d.join("") + (zu ? "Z" : "");
  }

  // ---------- la ville en arrière-plan (canvas, une seule fois) ----------
  const hash = (i, j, s = 0) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return ((h >>> 0) % 100000) / 100000; };
  function abstand(x, y) {
    let m = 1e9; const seg = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)); };
    for (let i = 0; i < HAUPT_P.length - 1; i += 1) seg(HAUPT_P[i], HAUPT_P[i + 1]);
    for (let i = 0; i < RING_P.length; i += 1) seg(RING_P[i], RING_P[(i + 1) % RING_P.length]);
    STICH.forEach(([a, b]) => seg(a, b)); return m;
  }
  function stadtMalen(cv) {
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr);
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0B2130"); bg.addColorStop(0.5, "#0C2231"); bg.addColorStop(1, "#071824"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const a = 24, b = 12, MX = 800, MY = OY + 372, mitte = [[540, OY + 250, 150], [1250, OY + 300, 170], [820, OY + 580, 150], [300, OY + 540, 120], [1430, OY + 540, 110], [960, OY + 90, 140], [200, OY + 60, 120], [1500, OY + 40, 120], [600, OY + 800, 140], [1200, OY + 780, 130]];
    const poly = (pts, f) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = f; g.fill(); };
    const pt = (i, j) => [MX + (i - j) * a, MY + (i + j) * b];
    // le fleuve : une seule nappe, reflets et lumières de quai
    { const F0 = 6.5, F1 = 9.5, p = [pt(F0, -60), pt(F1, -60), pt(F1, 60), pt(F0, 60)]; const fl = g.createLinearGradient(p[0][0], p[0][1], p[2][0], p[2][1]); fl.addColorStop(0, "#0B3046"); fl.addColorStop(0.5, "#0A3A52"); fl.addColorStop(1, "#082636"); poly(p, fl);
      for (let k = 0; k < 420; k += 1) { const i = F0 + 0.2 + hash(k, 1, 90) * 2.6, j = -58 + hash(k, 2, 91) * 116, [x, y] = pt(i, j), l = 5 + hash(k, 3, 92) * 16; g.strokeStyle = `rgba(140,215,235,${0.05 + hash(k, 4, 93) * 0.1})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l / 2); g.stroke(); }
      for (let j = -58; j < 58; j += 1.5) { [F0 + 0.12, F1 - 0.12].forEach((i, s) => { const [x, y] = pt(i, j + s * 0.7); g.fillStyle = "rgba(255,205,140,.85)"; g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); const rf = g.createLinearGradient(x, y, x + (s ? -10 : 10), y + (s ? -5 : 5)); rf.addColorStop(0, "rgba(255,200,130,.28)"); rf.addColorStop(1, "rgba(255,200,130,0)"); g.strokeStyle = rf; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (s ? -10 : 10), y + (s ? -5 : 5)); g.stroke(); }); } }
    const Z_ = []; for (let i = -52; i <= 52; i += 1) for (let j = -52; j <= 52; j += 1) { const [cx, cy] = pt(i, j); if (cx < -40 || cx > W + 40 || cy < -20 || cy > H + 110) continue; Z_.push([i, j, cx, cy]); }
    Z_.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    const ton = (r, gg, bb, hell) => `rgb(${Math.round(r * hell)},${Math.round(gg * hell)},${Math.round(bb * hell)})`;
    const kasten = (x, y, wa, wb, hh, hell, T_) => { const F = T_ || [[34, 58, 76], [19, 36, 50], [52, 84, 105]];
      poly([[x - wa, y], [x, y + wb], [x, y + wb - hh], [x - wa, y - hh]], ton(...F[0], hell)); poly([[x, y + wb], [x + wa, y], [x + wa, y - hh], [x, y + wb - hh]], ton(...F[1], hell));
      if (hh > 8) { poly([[x - wa, y], [x, y + wb], [x, y + wb - 5], [x - wa, y - 5]], "rgba(3,10,16,.28)"); poly([[x, y + wb], [x + wa, y], [x + wa, y - 5], [x, y + wb - 5]], "rgba(3,10,16,.28)"); }
      poly([[x - wa, y - hh], [x, y - wb - hh], [x + wa, y - hh], [x, y + wb - hh]], ton(...F[2], hell));
      g.strokeStyle = "rgba(170,225,245,.22)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - wa, y - hh); g.lineTo(x, y + wb - hh); g.lineTo(x + wa, y - hh); g.stroke(); g.strokeStyle = "rgba(170,225,245,.10)"; g.beginPath(); g.moveTo(x, y + wb - hh); g.lineTo(x, y + wb); g.stroke(); };
    for (const [i, j, cx, cy] of Z_) {
      if (i > 6 && i < 10) continue;
      const d = abstand(cx, cy), r1 = hash(i, j), r2 = hash(i, j, 1), r3 = hash(i, j, 2), strasse = ((i % 6) + 6) % 6 === 0 || ((j % 6) + 6) % 6 === 0;
      if (d < 16) continue;
      if (strasse) {   // avenues : chaussée, lampadaires, quelques phares
        poly([[cx - a, cy], [cx, cy - b], [cx + a, cy], [cx, cy + b]], "rgba(5,16,24,.5)");
        if ((i + j) % 2 === 0) { g.fillStyle = "rgba(255,200,130,.16)"; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill(); g.fillStyle = "rgba(255,214,160,.95)"; g.beginPath(); g.arc(cx, cy, 1.15, 0, 7); g.fill(); }
        if (r1 < 0.16) { const laengs = ((i % 6) + 6) % 6 === 0 ? 1 : -1; g.strokeStyle = r2 < 0.5 ? "rgba(255,244,214,.75)" : "rgba(255,90,80,.7)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 5 + r3 * 6, cy + (laengs * (-2.5 + r3 * 3))); g.lineTo(cx + 2 + r3 * 6, cy + (laengs * (1 + r3 * 3))); g.stroke(); }
        continue; }
      if (i === 6 || i === 10 || r1 < 0.055) {   // quais et parcs : arbres
        poly([[cx - a * 0.86, cy], [cx, cy - b * 0.86], [cx + a * 0.86, cy], [cx, cy + b * 0.86]], "#0E2F38");
        for (let t = 0; t < 4; t += 1) { const tx = cx + (hash(i, j, 5 + t) - 0.5) * 26, ty = cy + (hash(i, j, 9 + t) - 0.5) * 10; g.fillStyle = "rgba(4,14,18,.5)"; g.beginPath(); g.ellipse(tx + 2, ty + 1, 4.4, 2.2, 0, 0, 7); g.fill(); g.fillStyle = t % 2 ? "#1C5450" : "#256A5E"; g.beginPath(); g.arc(tx, ty - 4, 4, 0, 7); g.fill(); g.fillStyle = "rgba(160,240,215,.22)"; g.beginPath(); g.arc(tx - 1.2, ty - 5.2, 1.7, 0, 7); g.fill(); }
        continue; }
      let dicht = 0; mitte.forEach(([mx, my, s]) => { dicht = Math.max(dicht, Math.exp(-((cx - mx) ** 2 + ((cy - my) * 1.6) ** 2) / (2 * s * s))); });
      let h = 6 + r1 * 11 + dicht * (12 + r2 * 54); const wahr = r3 < 0.035 && dicht > 0.45; if (wahr) h *= 1.5;
      if (d < 50) h = Math.min(h, 8 + r2 * 7); if (Math.hypot(cx - TURM.x, cy - TURM.y) < 92 || Math.hypot(cx - BAU.x + 10, cy - BAU.y - 34) < 78) h = Math.min(h, 7);
      const fa = a * (0.7 + r3 * 0.14), fb = fa / 2, hell = 0.84 + r2 * 0.32;
      g.fillStyle = "rgba(3,10,16,.5)"; g.beginPath(); g.ellipse(cx + 4, cy + 2.5, fa * 1.08, fb * 1.08, 0, 0, 7); g.fill();
      kasten(cx, cy, fa, fb, h, hell);
      const anteil = 0.1 + dicht * 0.26;
      for (let k = 5; k < h - 2.5; k += 5) for (let u = 0; u < 3; u += 1) { const t = 0.17 + u * 0.3;
        [[cx - fa + t * fa, cy + t * fb - k, 0.5], [cx + t * fa, cy + fb - t * fb - k, -0.5]].forEach(([x, y, s], seite) => { const z = hash(i * 7 + u, j * 5 + Math.round(k), seite + 3);
          if (z < anteil) g.fillStyle = z < anteil * 0.13 ? "rgba(160,230,255,.9)" : `rgba(255,${206 + Math.round(z * 300) % 30},${140 + Math.round(z * 900) % 40},${(0.6 + (z / anteil) * 0.4).toFixed(2)})`; else if (h > 22) g.fillStyle = "rgba(130,180,205,.11)"; else return;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 3 * s); g.lineTo(x + 3, y + 3 * s - 2.6); g.lineTo(x, y - 2.6); g.closePath(); g.fill(); }); }
      if (wahr) { kasten(cx, cy - h, fa * 0.5, fb * 0.5, 9, hell * 1.1); g.strokeStyle = "rgba(200,235,250,.8)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy - h - 9); g.lineTo(cx, cy - h - 24); g.stroke(); g.fillStyle = "rgba(255,90,80,.95)"; g.beginPath(); g.arc(cx, cy - h - 24, 1.5, 0, 7); g.fill(); g.fillStyle = "rgba(255,90,80,.2)"; g.beginPath(); g.arc(cx, cy - h - 24, 6, 0, 7); g.fill(); }
      else if (h > 34) kasten(cx - 2, cy - h - 1, fa * 0.36, fb * 0.36, 4 + r3 * 5, hell);
      else if (r3 > 0.9 && h > 10) poly([[cx - fa * 0.7, cy - h], [cx, cy - fb * 0.7 - h], [cx + fa * 0.7, cy - h], [cx, cy + fb * 0.7 - h]], "#1F5A50");
      else if (h > 16 && r3 < 0.45) kasten(cx + 3, cy - h, fa * 0.24, fb * 0.24, 2.6, hell);
    }
    // lumière de la ville : halos chauds sur les centres, brume en haut, vignette
    g.globalCompositeOperation = "lighter"; mitte.forEach(([mx, my, s]) => { const h = g.createRadialGradient(mx, my, 0, mx, my, s * 1.5); h.addColorStop(0, "rgba(255,190,120,.07)"); h.addColorStop(1, "rgba(255,190,120,0)"); g.fillStyle = h; g.fillRect(mx - s * 1.5, my - s * 1.5, s * 3, s * 3); }); g.globalCompositeOperation = "source-over";
    const dunst = g.createLinearGradient(0, 0, 0, H * 0.42); dunst.addColorStop(0, "rgba(9,30,44,.72)"); dunst.addColorStop(1, "rgba(9,30,44,0)"); g.fillStyle = dunst; g.fillRect(0, 0, W, H * 0.42);
    const v = g.createRadialGradient(800, OY + 380, 420, 800, OY + 380, 1080); v.addColorStop(0, "rgba(4,12,19,0)"); v.addColorStop(1, "rgba(4,12,19,.7)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }

  // ---------- les branchements du système (SVG) ----------
  const breite = (t, fs = 14) => Math.round(String(t).length * fs * 0.56);
  // un bâtiment isométrique dessiné en SVG : deux façades, un toit, des fenêtres allumées, une arête lumineuse
  function isoBlock(x, y, a, h, o = {}) {
    const b = a / 2, saat = o.saat || 1; let fen = ""; const n = Math.max(1, Math.floor(a / 7));
    if (o.fenster !== false) for (let k = 5; k < h - 3; k += 6.5) for (let c = 0; c < n; c += 1) { const t = (c + 0.5) / n, r1 = hash(c, Math.round(k), saat), r2 = hash(c, Math.round(k), saat + 9);
      if (r1 < (o.an ?? 0.55)) fen += `<path d="M${(x - a + t * a - 1.8).toFixed(1)} ${(y + t * b - k - 0.9).toFixed(1)}l3.6 1.8v-3.2l-3.6 -1.8z" fill="${o.licht || "#FFE3AE"}" fill-opacity="${(0.55 + r1 * 0.8).toFixed(2)}"/>`;
      if (r2 < (o.an ?? 0.55) * 0.8) fen += `<path d="M${(x + t * a - 1.8).toFixed(1)} ${(y + b - t * b - k + 0.9).toFixed(1)}l3.6 -1.8v-3.2l-3.6 1.8z" fill="${o.licht2 || "#DDF3FF"}" fill-opacity="${(0.35 + r2 * 0.6).toFixed(2)}"/>`; }
    return `<path d="M${x - a} ${y}L${x} ${y + b}V${y + b - h}L${x - a} ${y - h}z" fill="${o.l || "#1F3D52"}"/><path d="M${x} ${y + b}L${x + a} ${y}V${y - h}L${x} ${y + b - h}z" fill="${o.r || "#132A3B"}"/>${fen}
<path d="M${x - a} ${y - h}L${x} ${y - b - h}L${x + a} ${y - h}L${x} ${y + b - h}z" fill="${o.t || "#2F5870"}"${o.tDeck != null ? ` fill-opacity="${o.tDeck}"` : ""}/>${o.kante ? `<path d="M${x - a} ${y - h}L${x} ${y + b - h}L${x + a} ${y - h}" fill="none" stroke="${o.kante}" stroke-width="${o.kanteB || 1.6}"${o.glut === false ? "" : ` filter="url(#e2-glut)"`}/>` : ""}`;
  }
  // un nœud : anneaux au sol, tige, étiquette (comme une halte sur un plan de réseau)
  function knoten(id, x, y, o) {
    P.set(id, { x, y });
    const f = o.farbe, B = o.bau, bh = B ? B.h + B.a / 2 + (B.halle ? 4 : 0) : 0, w = Math.max(o.min || 0, 44 + Math.max(breite(o.name), o.wert ? breite(o.wert, 12) : 0)), h = o.wert ? 44 : 30, st = (o.stiel ?? 30) + (B ? bh - 6 : 0), ky = y - st - h, kx = x - w / 2;
    const bau = !B ? "" : B.halle ? `${isoBlock(x, y, B.a, B.h, { saat: B.saat, an: 0.7, l: "#22404F", r: "#152C3A", t: "#1A3443" })}<path d="M${x - B.a - 5} ${y - B.h - 3}L${x} ${y - B.h - 3 - (B.a + 5) / 2}L${x + B.a + 5} ${y - B.h - 3}L${x} ${y - B.h - 3 + (B.a + 5) / 2}z" fill="${f}" fill-opacity="${o.lohn || B.matt ? 0.45 : 0.92}"${o.lohn || B.matt ? "" : ` filter="url(#e2-glut)"`}/><path d="M${x - B.a - 5} ${y - B.h - 3}L${x} ${y - B.h - 3 + (B.a + 5) / 2}L${x + B.a + 5} ${y - B.h - 3}v2.2L${x} ${y - B.h - 0.8 + (B.a + 5) / 2}L${x - B.a - 5} ${y - B.h - 0.8}z" fill="#0A1B27" fill-opacity=".7"/>`
      : isoBlock(x, y, B.a, B.h, { saat: B.saat, an: o.lohn ? 0.12 : 0.6, t: f, tDeck: o.lohn ? 0.5 : 0.95, kante: o.lohn ? null : f, kanteB: 1.4 });
    const tot = o.lohn; const attr = tot ? `class="e2n lohn" aria-disabled="true"` : `class="zs-lab e2n${o.cls ? ` ${o.cls}` : ""}" data-k="${esc(o.k || id)}" tabindex="0" role="button" aria-label="${esc(o.name)}${o.wert ? ` · ${esc(o.wert)}` : ""}"`;
    return `<g ${attr} data-e="${esc(id)}">${tot ? `<title>Lohn bleibt außen: nur sichtbar, ohne Link</title>` : ""}
<ellipse class="e2-r3" cx="${x}" cy="${y}" rx="${o.gross ? 34 : 26}" ry="${o.gross ? 17 : 13}" fill="none" stroke="${f}" stroke-opacity=".22" stroke-width="1.5"/>
<ellipse class="e2-r2" cx="${x}" cy="${y}" rx="${o.gross ? 22 : 17}" ry="${o.gross ? 11 : 8.5}" fill="${f}" fill-opacity=".10" stroke="${f}" stroke-opacity=".5" stroke-width="1.5"/>
${B ? `<ellipse cx="${x + 4}" cy="${y + 3}" rx="${B.a * 1.25}" ry="${B.a * 0.62}" fill="#02080D" fill-opacity=".45"/>${bau}` : ""}<line x1="${x}" y1="${y - (B ? bh : 7)}" x2="${x}" y2="${ky + h}" stroke="${f}" stroke-opacity=".75" stroke-width="1.5"/>
${B ? "" : `<circle cx="${x}" cy="${y}" r="${o.gross ? 8.5 : 7}" fill="#0A1B27" stroke="${f}" stroke-width="3.2"${o.glut ? ` filter="url(#e2-glut)"` : ""}/>`}
<rect class="e2-karte" x="${kx}" y="${ky}" width="${w}" height="${h}" rx="10" filter="url(#e2-schatten)" fill="url(#e2-kartenglas)" stroke="${f}" stroke-opacity=".6" stroke-width="1.2"/>
<rect x="${kx + 6}" y="${ky + (h - 20) / 2}" width="20" height="20" rx="5.5" fill="${f}"${tot ? ` fill-opacity=".55"` : ""}/>
<text x="${kx + 16}" y="${ky + h / 2 + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#06141D">${esc(o.marke || "")}</text>
<text x="${kx + 34}" y="${ky + (o.wert ? 18.5 : 20)}" font-size="14" font-weight="700" fill="${tot ? "#8FA0AE" : "#F2F7FA"}">${esc(o.name)}</text>
${o.wert ? `<text x="${kx + 34}" y="${ky + 35}" font-size="12" font-weight="600" fill="${o.wertFarbe || "#9FB6C6"}">${esc(o.wert)}</text>` : ""}</g>`;
  }
  function zeichnen() {
    const k = A.kette(), eng = k.engpass, MINT = "#3FE0B0", GRAU = "#8FA6BC", ROT = "#FF5A4E", GELB = "#FFB547";
    const hauptD = weg(HAUPT_P, 46, false), ringD = weg(RING_P, 42, true), xe = GX[eng - 1];
    const teil = []; teil.push(`<defs>
<filter id="e2-glut" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="e2-kartenglas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15303F" stop-opacity=".97"/><stop offset="1" stop-color="#09161F" stop-opacity=".97"/></linearGradient>
<linearGradient id="e2-strahl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#BFF1FF" stop-opacity=".34"/><stop offset="1" stop-color="#BFF1FF" stop-opacity="0"/></linearGradient>
<linearGradient id="e2-kegel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9B0" stop-opacity=".4"/><stop offset="1" stop-color="#FFE9B0" stop-opacity="0"/></linearGradient>
<filter id="e2-schatten" x="-30%" y="-40%" width="160%" height="200%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#02080D" flood-opacity=".6"/></filter>
<filter id="e2-weich" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>
<linearGradient id="e2-haupt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0"><stop offset="0" stop-color="${MINT}"/><stop offset="${((xe - 8) / W).toFixed(3)}" stop-color="${MINT}"/><stop offset="${((xe + 26) / W).toFixed(3)}" stop-color="${GRAU}"/><stop offset="1" stop-color="${GRAU}"/></linearGradient>
<linearGradient id="e2-glasL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFF1FF"/><stop offset="1" stop-color="#2E7C9E"/></linearGradient>
<linearGradient id="e2-glasR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FC6E6"/><stop offset="1" stop-color="#1B526E"/></linearGradient>
<clipPath id="e2-gemessen"><rect x="-50" y="0" width="${xe + 50 + 10}" height="${H}"/></clipPath></defs>`);
    // lignes : lit sombre, lueur, deux rails, traverses
    const gleis = (d, o) => `<path d="${d}" fill="none" stroke="#071620" stroke-opacity=".88" stroke-width="${o.b + 12}" stroke-linecap="round" stroke-linejoin="round"/>
${o.glut ? `<path d="${d}" fill="none" stroke="${o.glut}" stroke-opacity=".5" stroke-width="${o.b + 4}" filter="url(#e2-weich)" clip-path="url(#e2-gemessen)"/>` : ""}
<path d="${d}" fill="none" stroke="${o.farbe}" stroke-opacity="${o.deck ?? 1}" stroke-width="${o.b}" stroke-linejoin="round"/>
<path d="${d}" fill="none" stroke="#0A1C28" stroke-width="${o.b - 3.4}" stroke-linejoin="round"/>
<path d="${d}" fill="none" stroke="${o.farbe}" stroke-opacity="${(o.deck ?? 1) * 0.45}" stroke-width="${o.b - 3.4}" stroke-dasharray="1.6 7" stroke-linejoin="round"/>`;
    teil.push(`<g id="e2-verkehr" aria-hidden="true"></g>`);
    teil.push(`<g class="e2-netz"><g class="e2-l-ring">`);
    teil.push(gleis(ringD, { b: 8, farbe: "#7FA0B8", deck: 0.7 }));
    STICH.forEach(([a, b]) => teil.push(gleis(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, { b: 7, farbe: "#7FA0B8", deck: 0.6 })));
    teil.push(`</g><g class="e2-l-haupt">`); teil.push(gleis(hauptD, { b: 11, farbe: "url(#e2-haupt)", glut: MINT })); teil.push(`<path id="e2-schimmer" d="${hauptD}" fill="none" stroke="#EFFFF9" stroke-opacity=".8" stroke-width="2.2" stroke-linecap="round" clip-path="url(#e2-gemessen)"/></g>`);
    teil.push(`<path id="e2-ring" d="${ringD}" fill="none" stroke="none"/><path id="e2-hauptweg" d="${hauptD}" fill="none" stroke="none"/></g>`);
    teil.push(`<g id="e2-stunden" class="e2-l-haupt"></g>`);

    // la Baustelle B (erfunden) : là où les Störungen frappent — dalle clôturée, grue, conteneurs, pelle, projecteur
    { const cx = BAU.x - 22, cy = BAU.y + 52, a = 66, b = 33, kx = cx - 26, ky = cy - 4, kh = 92;
      const gitter = []; for (let k = 0; k < kh - 6; k += 9) gitter.push(`M${kx - 3} ${ky - k}L${kx + 3} ${ky - k - 9}M${kx + 3} ${ky - k}L${kx - 3} ${ky - k - 9}`);
      teil.push(`<g class="e2-bau" data-e="bs.B" aria-hidden="true"><path d="M${cx - a} ${cy}L${cx} ${cy - b}L${cx + a} ${cy}L${cx} ${cy + b}z" fill="#1B2A33"/><path d="M${cx - a + 10} ${cy}L${cx} ${cy - b + 5}L${cx + a - 10} ${cy}L${cx} ${cy + b - 5}z" fill="#24343D"/>
<path d="M${cx + 30} ${cy - 2}l-16 -62h9z" fill="url(#e2-kegel)"/><path d="M${cx + 30} ${cy - 2}V${cy - 66}" stroke="#9FB0BC" stroke-width="1.6"/><rect x="${cx + 25}" y="${cy - 70}" width="10" height="5" rx="1" fill="#FFF4D6" filter="url(#e2-glut)"/>
${isoBlock(cx + 6, cy + 10, 13, 9, { fenster: false, l: "#3B82B8", r: "#27608C", t: "#5BA3D6" })}${isoBlock(cx + 4, cy + 1, 12, 9, { fenster: false, l: "#D9772B", r: "#A9571A", t: "#F29A4A" })}${isoBlock(cx - 34, cy + 4, 11, 8, { an: 0.9, l: "#DCE3E8", r: "#AEB9C1", t: "#F1F5F7" })}
${isoBlock(cx + 36, cy + 6, 8, 6, { fenster: false, l: "#E9B21C", r: "#B98A0E", t: "#F6CC4A" })}<path d="M${cx + 36} ${cy - 2}l12 -16 12 12" fill="none" stroke="#F2B632" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${cx + 58} ${cy - 7}l5 6 -7 2z" fill="#3A4650"/>
<path d="M${cx - 12} ${cy + 16}l8 -13 9 13z" fill="#8C979F"/><path d="M${cx - 4} ${cy + 3}l9 13h-9z" fill="#6F7A82"/>
<path d="M${kx - 3} ${ky}V${ky - kh}M${kx + 3} ${ky}V${ky - kh}${gitter.join("")}" stroke="#F2B632" stroke-width="1.5" fill="none"/><path d="M${kx - 26} ${ky - kh - 13 + 13}L${kx + 74} ${ky - kh - 37}M${kx - 26} ${ky - kh}L${kx} ${ky - kh - 16}L${kx + 74} ${ky - kh - 37}" stroke="#F2B632" stroke-width="2.4" fill="none" stroke-linejoin="round"/><rect x="${kx - 32}" y="${ky - kh - 3}" width="10" height="8" fill="#55616B"/>
<path d="M${kx + 46} ${ky - kh - 27}v42" stroke="#C9D4DC" stroke-width="1"/><rect x="${kx + 41}" y="${ky - kh + 15}" width="10" height="7" rx="1" fill="#C9D4DC"/><circle cx="${kx}" cy="${ky - kh - 18}" r="2.6" fill="#FF6A5E" filter="url(#e2-glut)"/>
<path d="M${cx - a} ${cy}L${cx} ${cy + b}L${cx + a} ${cy}" fill="none" stroke="#F4F4F0" stroke-width="3.2" stroke-dasharray="7 7"/><path d="M${cx - a} ${cy}L${cx} ${cy + b}L${cx + a} ${cy}" fill="none" stroke="#E0342A" stroke-width="3.2" stroke-dasharray="7 7" stroke-dashoffset="7"/><path d="M${cx - a} ${cy}L${cx} ${cy - b}L${cx + a} ${cy}" fill="none" stroke="#F2A33A" stroke-opacity=".6" stroke-width="1.4" stroke-dasharray="5 5"/>
<circle class="e2-bake" cx="${cx - a + 2}" cy="${cy - 4}" r="2.6" fill="#FFB547" filter="url(#e2-glut)"/><circle cx="${cx + a - 2}" cy="${cy - 4}" r="2.6" fill="#FFB547" filter="url(#e2-glut)"/></g>`); }
    // le Zwilling : deux tours de verre jumelles reliées par des passerelles, un faisceau, un anneau qui tourne
    { const x = TURM.x, y = TURM.y, h = TURM.h, a = 22, x2 = x + 46, y2 = y + 15, h2 = 128, a2 = 17;
      const glas = (gx, gy, ga, gh, saat) => { const gb = ga / 2; let fen = ""; for (let r = 0; r * 11.6 < gh - 22; r += 1) for (let c = 0; c < 3; c += 1) { const ky = gy - 14 - r * 11.6, t = 0.16 + c * 0.28; if (hash(r, c, saat) < 0.66) fen += `<path d="M${(gx - ga + t * ga).toFixed(1)} ${(ky + t * gb).toFixed(1)}l4.6 2.3v-6l-4.6 -2.3z" fill="#FFF1CC" fill-opacity="${(0.55 + hash(r, c, saat + 1) * 0.45).toFixed(2)}"/>`; if (hash(r, c, saat + 2) < 0.5) fen += `<path d="M${(gx + t * ga).toFixed(1)} ${(ky + gb - t * gb).toFixed(1)}l4.6 -2.3v-6l-4.6 2.3z" fill="#E9FBFF" fill-opacity="${(0.35 + hash(r, c, saat + 3) * 0.4).toFixed(2)}"/>`; }
        let etagen = ""; for (let k = 22; k < gh; k += 23.2) etagen += `<path d="M${gx - ga} ${gy - k}L${gx} ${gy + gb - k}L${gx + ga} ${gy - k}" fill="none" stroke="#06202E" stroke-opacity=".35" stroke-width="1"/>`;
        return `<path d="M${gx - ga} ${gy}L${gx} ${gy + gb}V${gy + gb - gh}L${gx - ga} ${gy - gh}z" fill="url(#e2-glasL)" fill-opacity=".92"/><path d="M${gx} ${gy + gb}L${gx + ga} ${gy}V${gy - gh}L${gx} ${gy + gb - gh}z" fill="url(#e2-glasR)" fill-opacity=".94"/>${etagen}${fen}<path d="M${gx - ga} ${gy - gh}L${gx} ${gy - gb - gh}L${gx + ga} ${gy - gh}L${gx} ${gy + gb - gh}z" fill="#E6FBFF"/><path d="M${gx - ga} ${gy - gh}L${gx} ${gy + gb - gh}L${gx + ga} ${gy - gh}" fill="none" stroke="#FFFFFF" stroke-width="1.6" filter="url(#e2-glut)"/>`; };
      teil.push(`<g class="e2-turm" data-e="zw.tuerme" aria-hidden="true"><ellipse cx="${x + 22}" cy="${y + 10}" rx="104" ry="52" fill="#7FE3FF" fill-opacity=".08"/><ellipse cx="${x + 22}" cy="${y + 10}" rx="78" ry="39" fill="none" stroke="#9FEAFF" stroke-opacity=".3"/><ellipse class="e2-dreh" cx="${x + 22}" cy="${y + 10}" rx="92" ry="46" fill="none" stroke="#BFF1FF" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="26 46"/>
<ellipse cx="${x + 26}" cy="${y + 14}" rx="60" ry="30" fill="#02080D" fill-opacity=".5"/><path d="M${x - 15} ${y - h}L${x - 40} ${y - h - 190}H${x + 40}L${x + 15} ${y - h}z" fill="url(#e2-strahl)"/>
${glas(x2, y2, a2, h2, 31)}${[46, 84, 116].map((k) => `<path d="M${x + 6} ${y + 6 - k}L${x2 - 6} ${y2 - 4 - k}" stroke="#DFF8FF" stroke-width="3" stroke-linecap="round" filter="url(#e2-glut)"/>`).join("")}${glas(x, y, a, h, 77)}
<path d="M${x} ${y - h - 2}v-28" stroke="#DDF6FF" stroke-width="1.6"/><circle class="e2-bake" cx="${x}" cy="${y - h - 32}" r="3.4" fill="#FFFFFF" filter="url(#e2-glut)"/><path d="M${x2} ${y2 - h2 - 2}v-14" stroke="#DDF6FF" stroke-width="1.3"/><circle cx="${x2}" cy="${y2 - h2 - 17}" r="2.2" fill="#FF6A5E" filter="url(#e2-glut)"/></g>`); }

    // nœuds : 7 haltes de la Kette, 12 Abteilungen, le Zwilling, la Baustelle
    teil.push(`<g id="e2-knoten"><g class="e2-k-halt">`);
    for (let n = 1; n <= 7; n += 1) { const g = A.glied(n), x = GX[n - 1], y = haupt(x), e = n === eng, f = n === 6 ? "#7D8590" : !g.gemessen ? GRAU : e ? ROT : g.verlust > 0 ? GELB : MINT;
      if (e) teil.push(`<ellipse class="e2-puls" cx="${x}" cy="${y}" rx="30" ry="15" fill="none" stroke="${ROT}" stroke-width="2.5" filter="url(#e2-glut)" data-e="g${n}"/>`);
      if (n === 6) { teil.push(knoten(`g${n}`, x, y, { farbe: f, name: g.label, wert: `${std(g.stunden)} · Lohn außen`, marke: n, cls: "grau", bau: { a: 19, h: 9, halle: true, matt: true, saat: n } })); continue; }
      teil.push(knoten(`g${n}`, x, y, { farbe: f, name: g.label, wert: e ? `${std(g.stunden)} · hier hakt es` : std(g.stunden), wertFarbe: e ? "#FF9A91" : null, marke: n, glut: g.gemessen, gross: true, cls: g.gemessen ? "" : "grau", bau: { a: 19, h: 9, halle: true, matt: !g.gemessen, saat: n } })); }
    const abt = (liste, vz) => liste.forEach(([p, x]) => { const y = haupt(x) + vz * AB, lohn = p === "lohn"; HALT[`prof.${p}`] = [x, y];
      teil.push(knoten(`prof.${p}`, x, y, { farbe: lohn ? "#7D8590" : `var(--abt-${p},#9AA7BC)`, name: pname(p), wert: lohn ? "ohne Link" : null, lohn, stiel: 24, bau: { a: 13, h: 18 + Math.min(16, Math.round((((A.stadt().profile[p] || {}).last) || 60) / 18)), saat: x } })); });
    teil.push(`</g><g class="e2-k-abt">`); abt(NORD, -1); abt(SUED, 1); teil.push(`</g><g class="e2-k-fest">`);
    teil.push(knoten("bs.B", BAU.x, BAU.y, { farbe: "#F2A33A", name: "Baustelle B (erfunden)", marke: "B", stiel: 64 }));
    teil.push(knoten("zw.tuerme", TURM.x, TURM.y, { farbe: "#9FEAFF", name: "Der Zwilling", marke: "Z", stiel: TURM.h + 56, glut: true, min: 150 }));
    // les heures arrêtées avant le goulot
    { const lg = A.goldwert ? A.goldwert("Z-MON-04") : null, x = xe - 62, y = haupt(x), t = lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`, w = 26 + breite(t, 13); P.set("luecke", { x, y });
      teil.push(`<g class="zs-lab e2n e2-luecke" data-k="luecke" data-e="luecke" data-fam="halt" tabindex="0" role="button" aria-label="${esc(t)}"><g id="e2-stau"></g><rect x="${x - w / 2}" y="${y + 20}" width="${w}" height="26" rx="13" fill="#2A1216" fill-opacity=".95" stroke="${ROT}" stroke-opacity=".7"/><text x="${x}" y="${y + 37.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#FFB0A8">${esc(t)}</text></g>`); }
    teil.push(`</g></g>`); teil.push(regelkreisBild()); teil.push(allesBild()); teil.push(`<g id="e2-zustand"></g><g id="e2-fx"></g>`);
    SVG.innerHTML = teil.join("\n");
    FXG = SVG.querySelector("#e2-fx"); RING = SVG.querySelector("#e2-ring"); RING_L = RING.getTotalLength();
    // les heures : lumières dorées qui roulent jusqu'au goulot ; au-delà, rares et pâles (nicht gemessen)
    const hw = SVG.querySelector("#e2-hauptweg"), HL = hw.getTotalLength(), sg = SVG.querySelector("#e2-stunden"), stau = SVG.querySelector("#e2-stau");
    let sEng = 0; for (let s = 0; s < HL; s += 4) { if (hw.getPointAtLength(s).x >= xe - 46) { sEng = s; break; } }
    const L1 = [], L2 = []; for (let i = 0; i < 16; i += 1) L1.push(el("circle", { r: 4, fill: "#FFD27A", filter: "url(#e2-glut)" }, sg)); for (let i = 0; i < 6; i += 1) L2.push(el("circle", { r: 3.2, fill: "#FFD27A", "fill-opacity": 0.28 }, sg));
    for (let i = 0; i < 8; i += 1) { const p = hw.getPointAtLength(sEng - 6 - i * 8.5); el("circle", { cx: p.x, cy: p.y - (i % 2) * 7, r: 3.6, fill: "#FFB547", filter: "url(#e2-glut)" }, stau); }
    const sEnd = sEng - 78, s2 = sEng + 80;
    STUNDEN = (t) => { L1.forEach((c, i) => { const u = ((i / L1.length + t * 0.045) % 1), p = hw.getPointAtLength(u * sEnd); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("opacity", u > 0.93 ? (1 - u) / 0.07 : u < 0.04 ? u / 0.04 : 1); });
      L2.forEach((c, i) => { const u = ((i / L2.length + t * 0.02) % 1), p = hw.getPointAtLength(s2 + u * (HL - s2)); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); }); };
    const sch = SVG.querySelector("#e2-schimmer"); sch.setAttribute("stroke-dasharray", `26 ${(HL - 26).toFixed(0)}`); SCHIMMER = (t) => sch.setAttribute("stroke-dashoffset", (-((t * 150) % HL)).toFixed(1));
    STUNDEN(0);
    // survol = même bulle que le clavier ; la tour et la Baustelle (dessins) renvoient à leur nœud
    schweben(SVG); kreisEinrichten(); allesEinrichten();
    { const vg = SVG.querySelector("#e2-verkehr"), AUTOS = []; [-30, -24, -18, -12, -6, 0, 12, 18, 24, 30, 36].forEach((av, n) => { for (let q = 0; q < 3; q += 1) { const quer = (n + q) % 2 === 0, rot = hash(n, q, 61) < 0.5; AUTOS.push([av, quer, hash(n, q, 60) * 104, (rot ? -1 : 1) * (2.2 + hash(n, q, 62) * 2), el("ellipse", { rx: 2.6, ry: 1.3, fill: rot ? "#FF6A5E" : "#FFF3D2", opacity: 0.9 }, vg)]); } });
      VERKEHR = (t) => AUTOS.forEach(([av, quer, start, v, c]) => { const lauf = ((start + t * v) % 104 + 104) % 104 - 52, i = quer ? lauf : av, j = quer ? av : lauf, x = 800 + (i - j) * 24, y = OY + 372 + (i + j) * 12, fluss = i > 6.3 && i < 9.7; c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", (y - 1).toFixed(1)); c.setAttribute("opacity", fluss ? 0 : 0.9); }); VERKEHR(0); } 
  }
  let STUNDEN = () => {}, SCHIMMER = () => {}, KREIS = null, VERKEHR = null;
  const schweben = (wurzel) => wurzel.querySelectorAll(".zs-lab.e2n").forEach((n) => { n.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") n.focus({ preventScroll: true }); }); n.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") n.blur(); }); });

  // ---------- le Regelkreis, dessiné par-dessus la ville (Blickwinkel « Regelkreis ») ----------
  const RK = { x: 800, y: OY + 392, rx: 430, ry: 215 };
  function regelkreisBild() {
    const k = A.kette(), lg = A.goldwert ? A.goldwert("Z-MON-04") : null, { x, y, rx, ry } = RK, eng = A.glied(k.engpass);
    const kreis = `M${x - rx} ${y}A${rx} ${ry} 0 0 1 ${x + rx} ${y}A${rx} ${ry} 0 0 1 ${x - rx} ${y}`, aussen = `M${x - rx - 190} ${y}A${rx + 190} ${ry + 95} 0 0 1 ${x + rx + 190} ${y}A${rx + 190} ${ry + 95} 0 0 1 ${x - rx - 190} ${y}`;
    const Zl = { x: x - 500, y: y - 262 }, St = { x: x + 430, y: y + 318 }, Al = { x: x + 500, y: y - 262 }, Vs = { x: x + 548, y: y + 168 }, Le = { x: x - 560, y: y + 226 };
    const pfeil = (a, b, f, strich) => `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="${f}" stroke-width="2.4" fill="none"${strich ? ` stroke-dasharray="${strich}"` : ""} marker-end="url(#e2-pf-${f.slice(1)})"/>`;
    const mark = (f) => `<marker id="e2-pf-${f.slice(1)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${f}"/></marker>`;
    return `<g class="e2-rk"><defs>${mark("#FFD27A")}${mark("#7CC0FF")}${mark("#FF5A4E")}</defs><rect width="${W}" height="${H}" fill="#05131C" fill-opacity=".74"/>
<path d="${aussen}" fill="none" stroke="#B9A6FF" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="3 9"/><path id="e2-rkaussen" d="${aussen}" fill="none" stroke="none"/>
<path d="${kreis}" fill="none" stroke="#071620" stroke-opacity=".9" stroke-width="26"/><path d="${kreis}" fill="none" stroke="#3FE0B0" stroke-opacity=".45" stroke-width="16" filter="url(#e2-weich)"/>
<path d="${kreis}" fill="none" stroke="#3FE0B0" stroke-width="11"/><path d="${kreis}" fill="none" stroke="#0A1C28" stroke-width="7.6"/><path d="${kreis}" fill="none" stroke="#3FE0B0" stroke-opacity=".45" stroke-width="7.6" stroke-dasharray="1.6 7"/><path id="e2-rkweg" d="${kreis}" fill="none" stroke="none"/><g id="e2-rkpuls"></g>
${pfeil(Zl, { x: x - 60, y: y - ry - 20 }, "#FFD27A")}${pfeil(St, { x: x + 44, y: y + ry + 6 }, "#7CC0FF", "8 6")}${pfeil({ x: St.x + 22, y: St.y - 12 }, { x: Vs.x - 8, y: Vs.y + 22 }, "#7CC0FF", "3 6")}${pfeil({ x: Vs.x - 20, y: Vs.y - 18 }, { x: x + rx + 14, y: y + 22 }, "#7CC0FF", "3 6")}<path d="M${St.x + 30} ${St.y}Q${x + 700} ${y + 40} ${Al.x + 16} ${Al.y + 22}" stroke="#FF5A4E" stroke-width="2.4" fill="none" marker-end="url(#e2-pf-FF5A4E)"/>
${knoten("rk.ziel", Zl.x, Zl.y, { farbe: "#FFD27A", name: "Ziel", wert: "was die Leitung festlegt", marke: "1", gross: true, glut: true })}
${knoten("rk.vergleich", x, y - ry, { farbe: "#FF5A4E", name: "Vergleich", wert: lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`, wertFarbe: "#FF9A91", marke: "2", gross: true, glut: true })}
${knoten("rk.hebel", x + rx, y, { farbe: "#FFD27A", name: "Hebel", wert: "der Zwilling schlägt vor · du sagst Ja", marke: "3", gross: true, glut: true })}
${knoten("rk.kette", x, y + ry, { farbe: "#3FE0B0", name: "Kette der Stunde", wert: `es hakt bei „${eng.label}“`, marke: "4", gross: true, glut: true, k: `g${k.engpass}` })}
${knoten("rk.messung", x - rx, y, { farbe: "#7CC0FF", name: "Messung", wert: "jede Halte meldet ihre Stunden", marke: "5", gross: true, glut: true, k: "luecke" })}
${knoten("rk.stoerung", St.x, St.y, { farbe: "#7CC0FF", name: "Störung", wert: "kommt von außen", marke: "!" })}
${knoten("rk.vorsteuerung", Vs.x, Vs.y, { farbe: "#7CC0FF", name: "Vorsteuerung", wert: "handeln, bevor es kippt", marke: "V" })}
${knoten("rk.lernen", Le.x, Le.y, { farbe: "#B9A6FF", name: "Lernen", wert: "einmal im Monat", marke: "L" })}
${knoten("rk.alarm", Al.x, Al.y, { farbe: "#FF5A4E", name: "Alarm an die Geschäftsführung", wert: "direkt, ohne Umweg", marke: "A" })}</g>`;
  }
  function kreisEinrichten() {
    const w = SVG.querySelector("#e2-rkweg"), au = SVG.querySelector("#e2-rkaussen"), g = SVG.querySelector("#e2-rkpuls"); if (!w || !g) return; const L = w.getTotalLength(), LA = au.getTotalLength(), ku = [], la = [];
    for (let i = 0; i < 12; i += 1) ku.push(el("circle", { r: 4.6, fill: "#EFFFF9", filter: "url(#e2-glut)" }, g)); for (let i = 0; i < 3; i += 1) la.push(el("circle", { r: 3.6, fill: "#D9CCFF", filter: "url(#e2-glut)" }, g));
    KREIS = (t) => { if (!SVG.classList.contains("bw-regelkreis")) return; ku.forEach((c, i) => { const p = w.getPointAtLength(((i / ku.length + t * 0.06) % 1) * L); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); }); la.forEach((c, i) => { const p = au.getPointAtLength(((i / la.length + t * 0.012) % 1) * LA); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); }); }; KREIS(0);
  }

  // ---------- les symboles de la grammaire, en mouvement ----------
  const FX = [];
  const ort = (id) => P.get(id) || null;
  const spitze = () => ({ x: TURM.x, y: TURM.y - TURM.h - 6 });
  function fxLeeren() { FX.length = 0; if (FXG) FXG.textContent = ""; }
  const bogen = (a, b, hoch) => { const mx = (a.x + b.x) / 2 + (Math.abs(a.x - b.x) < 60 ? 70 : 0); return `M${a.x} ${a.y}Q${mx} ${Math.min(a.y, b.y) - hoch} ${b.x} ${b.y}`; };
  // éclair bleu = une Störung
  function fxBlitz(id) {
    const z = ort(id); if (!z) return; let d = `M${z.x + 74} -10`; for (let i = 1; i < 8; i += 1) { const u = i / 8; d += `L${(z.x + 74 * (1 - u) + (hash(i, 3, 41) - 0.5) * 46).toFixed(1)} ${(-10 + (z.y + 10) * u).toFixed(1)}`; } d += `L${z.x} ${z.y}`;
    const hof = el("circle", { cx: z.x, cy: z.y, r: 46, fill: "#5FB8FF", "fill-opacity": 0.35, filter: "url(#e2-weich)" }, FXG);
    const breit = el("path", { d, fill: "none", stroke: "#5FB8FF", "stroke-width": 9, "stroke-opacity": 0.5, filter: "url(#e2-weich)" }, FXG), fein = el("path", { d, fill: "none", stroke: "#E4F4FF", "stroke-width": 3, "stroke-linejoin": "round", filter: "url(#e2-glut)" }, FXG);
    const ring = el("ellipse", { cx: z.x, cy: z.y, rx: 20, ry: 10, fill: "none", stroke: "#9AD4FF", "stroke-width": 2.5 }, FXG); let alt = 0;
    FX.push((dt) => { alt += dt; const f = alt < 1.5 ? (Math.sin(alt * 38) > -0.2 ? 1 : 0.12) : 0.6 + 0.25 * Math.sin(alt * 5); fein.setAttribute("opacity", f); breit.setAttribute("opacity", f); hof.setAttribute("opacity", f); const u = (alt * 0.8) % 1; ring.setAttribute("rx", 20 + u * 44); ring.setAttribute("ry", 10 + u * 22); ring.setAttribute("opacity", 1 - u); });
  }
  // lumière qui monte vers la tour = un signal
  function fxSignal(von, nach) {
    const a = ort(von), b = nach ? ort(nach) : spitze(); if (!a || !b) return; const pf = el("path", { d: bogen(a, b, nach ? 30 : 70), fill: "none", stroke: "#7CC0FF", "stroke-opacity": 0.35, "stroke-width": 1.5, "stroke-dasharray": "3 6" }, FXG), L = pf.getTotalLength(), ku = [];
    for (let i = 0; i < 7; i += 1) ku.push(el("circle", { r: 5.2 - i * 0.5, fill: "#CFEAFF", filter: "url(#e2-glut)" }, FXG));
    let alt = 0; FX.push((dt) => { alt += dt; ku.forEach((c, i) => { const u = RUHE ? 0.2 + i * 0.1 : ((alt * 0.42 - i * 0.045) % 1 + 1) % 1, p = pf.getPointAtLength(u * L); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); c.setAttribute("opacity", u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1); }); });
  }
  // carte qui vole = une décision envoyée à un profil
  function fxKarte(nach, o = {}) {
    const b0 = ort(nach); if (!b0) return; const a = { x: TURM.x, y: TURM.y - TURM.h * 0.6 }, b = { x: b0.x + 30, y: b0.y - 16 }, f = o.rot ? "#FF8F86" : "#FFE6A8";
    const pf = el("path", { d: bogen(a, b, 60), fill: "none", stroke: f, "stroke-opacity": 0.55, "stroke-width": 1.5 }, FXG), L = pf.getTotalLength();
    const g = el("g", {}, FXG); el("rect", { x: -17, y: -12, width: 34, height: 24, rx: 4, fill: o.rot ? "#FFE1DE" : "#FFFFFF", filter: "url(#e2-glut)" }, g); el("rect", { x: -17, y: -12, width: 34, height: 7, rx: 3, fill: "#16242F" }, g);
    [[-1, 24], [3.5, 18]].forEach(([y, w]) => el("rect", { x: -13, y, width: w, height: 2.4, rx: 1.2, fill: "#B7C4CE" }, g)); el("rect", { x: 3, y: 6.5, width: 11, height: 3.6, rx: 1.8, fill: o.rot ? "#FF5A4E" : "#3DDC97" }, g);
    let alt = -(o.spaeter || 0); FX.push((dt) => { alt += dt; const u = Math.max(0, Math.min(1, alt / 1.7)), e = u * u * (3 - 2 * u), p = pf.getPointAtLength(e * L); g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${(p.y + (u >= 1 ? 2.5 * Math.sin(alt * 2.4) : 0)).toFixed(1)})`); g.setAttribute("opacity", alt >= 0 ? 1 : 0); pf.setAttribute("stroke-dasharray", `${(e * L).toFixed(1)} ${L.toFixed(1)}`); });
  }
  // main dorée = le Zwilling agit lui-même (après « Ja ») ; contour pointillé = noch nicht programmiert
  function fxHand(id, o = {}) {
    const p = ort(id); if (!p) return; const g = el("g", {}, FXG), s = el("g", {}, g); el("circle", { r: 30, fill: "#FFC14D", "fill-opacity": o.gestrichelt ? 0.12 : 0.3, filter: "url(#e2-weich)" }, s);
    [[-9, 2, 22, 20, 6], [-9, -15, 4.8, 20, 2.4], [-3.4, -19, 4.8, 23, 2.4], [2.2, -17, 4.8, 21, 2.4], [7.8, -12.5, 4.8, 17, 2.4], [-16, 4, 10, 5.4, 2.7]].forEach(([x, y, w, h, r]) => el("rect", o.gestrichelt ? { x, y, width: w, height: h, rx: r, fill: "none", stroke: "#FFD27A", "stroke-width": 1.6, "stroke-dasharray": "3 2.6" } : { x, y, width: w, height: h, rx: r, fill: "#FFD27A" }, s));
    if (!o.gestrichelt) s.setAttribute("filter", "url(#e2-glut)"); let alt = 0; const hx = p.x - 34, hy = p.y - 2;
    FX.push((dt) => { alt += dt; g.setAttribute("transform", `translate(${hx} ${(hy + 3 * Math.sin(alt * 2)).toFixed(1)}) scale(${(1.25 + 0.12 * Math.sin(alt * 3)).toFixed(3)})`); });
  }
  // train = un dossier (Ablauf) : il roule sur la Betriebslinie, d'Abteilung en Abteilung
  let zugPos = null;
  const ringS = (id) => { if (typeof HALT[id] === "number") return HALT[id]; const p = Array.isArray(HALT[id]) ? { x: HALT[id][0], y: HALT[id][1] } : ort(id); if (!p || !RING) return null; let best = 0, bd = 1e9; for (let s = 0; s < RING_L; s += 3) { const q = RING.getPointAtLength(s), d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2; if (d < bd) { bd = d; best = s; } } HALT[id] = best; return best; };
  function fxZug(von, nach) {
    const sb = ringS(nach); if (sb == null) return; let sa = zugPos != null ? zugPos : ringS(von); if (sa == null) sa = sb;
    let lauf = (((sb - sa) % RING_L) + RING_L) % RING_L; if (lauf > RING_L / 2) lauf -= RING_L;   // le plus court chemin
    const von0 = lauf >= 0 ? sa : sb, len = Math.abs(lauf), mod = (s) => ((s % RING_L) + RING_L) % RING_L;
    el("path", { d: RING.getAttribute("d"), fill: "none", stroke: "#FFC14D", "stroke-width": 3, "stroke-opacity": 0.9, "stroke-dasharray": `${len.toFixed(1)} ${(RING_L - len).toFixed(1)}`, "stroke-dashoffset": (-mod(von0)).toFixed(1), filter: "url(#e2-glut)" }, FXG);
    const wagen = [0, 1, 2].map((i) => { const g = el("g", {}, FXG); el("rect", { x: -11, y: -5, width: 22, height: 10, rx: 3, fill: "#FFFFFF", filter: "url(#e2-glut)" }, g); el("rect", { x: -11, y: 1.4, width: 22, height: 2.6, fill: "#FFC14D" }, g); if (!i) el("rect", { x: 4, y: -3.4, width: 5, height: 4, rx: 1, fill: "#1B3243" }, g); else [-6, 0, 6].forEach((x) => el("rect", { x: x - 2, y: -3.2, width: 4, height: 3, rx: 0.8, fill: "#1B3243" }, g)); return g; });
    const r = lauf < 0 ? -1 : 1, dauer = Math.max(1.2, Math.min(3.8, len / 220)); let alt = 0; zugPos = sb;
    const setz = (u) => { const s = sa + lauf * u; wagen.forEach((g, i) => { const si = mod(s - r * i * 25), p = RING.getPointAtLength(si), q = RING.getPointAtLength(mod(si + r * 3)); g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI).toFixed(1)})`); }); };
    setz(len < 0.5 || RUHE ? 1 : 0); FX.push((dt) => { alt += dt; const u = Math.min(1, alt / dauer); setz(u * u * (3 - 2 * u)); });
  }
  // Frist : une petite étiquette près de l'Abteilung
  function fxFrist(id, text) { const p = ort(id); if (!p) return; const t = `Frist · ${text}`, w = 22 + breite(t, 12), g = el("g", {}, FXG); el("rect", { x: p.x + 22, y: p.y + 8, width: w, height: 22, rx: 11, fill: "#0D1D2A", stroke: "#FFD27A", "stroke-opacity": 0.8 }, g); const tx = el("text", { x: p.x + 22 + w / 2, y: p.y + 23, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#FFE6A8" }, g); tx.textContent = t; }
  // alarme directe : trait rouge de la Baustelle à la Geschäftsführung, sans détour
  function fxAlarm(von, nach) { const a = ort(von), b = ort(nach); if (!a || !b) return; const d = bogen(a, b, 150); el("path", { d, fill: "none", stroke: "#FF5A4E", "stroke-width": 10, "stroke-opacity": 0.4, filter: "url(#e2-weich)" }, FXG); const t = el("path", { d, fill: "none", stroke: "#FF8A80", "stroke-width": 3, "stroke-dasharray": "10 7", filter: "url(#e2-glut)" }, FXG); let alt = 0; FX.push((dt) => { alt += dt; t.setAttribute("stroke-dashoffset", (-alt * 60).toFixed(1)); t.setAttribute("opacity", 0.7 + 0.3 * Math.sin(alt * 6)); }); }
  // l'horloge du dessin : les heures roulent, le goulot pulse, les symboles bougent
  let zeit = 0, letzte = 0;
  function schleife(t) { requestAnimationFrame(schleife); const dt = Math.min(0.1, (t - letzte) / 1000 || 0); letzte = t; if (!SVG || !RAHMEN || RAHMEN.offsetParent === null || document.hidden) return; if (SELBST) { try { SELBST(RUHE ? dt * 0.999 : dt); } catch (e) { /* */ } } if (RUHE) return; zeit += dt; STUNDEN(zeit); SCHIMMER(zeit); if (KREIS) KREIS(zeit); if (ALLES) ALLES(zeit); if (VERKEHR) VERKEHR(zeit);
    const w = Math.sin(zeit * 3.2); SVG.querySelectorAll(".e2-puls").forEach((p) => { p.setAttribute("rx", 34 + 8 * w); p.setAttribute("ry", 17 + 4 * w); p.setAttribute("opacity", 0.55 + 0.4 * w); }); const bk = SVG.querySelector(".e2-bake"); if (bk) bk.setAttribute("opacity", Math.sin(zeit * 2.2) > 0 ? 1 : 0.25);
    for (const f of FX) { try { f(dt); } catch (e) { /* un symbole ne casse jamais le dessin */ } } }
  // mise en lumière : seuls les éléments de l'étape restent pleins
  // l'état de chaque élément, écrit sous son nœud : erledigt · jetzt · kommt · gestört · wartet auf Ja …
  const Z_FARBE = { ok: "#3DDC97", jetzt: "#FFB547", kommt: "#8FA6BC", rot: "#FF5A4E", gold: "#FFD27A", blau: "#7CC0FF" };
  function zustandZeigen(karte) { const g = SVG && SVG.querySelector("#e2-zustand"); if (!g) return; g.textContent = ""; Object.entries(karte || {}).forEach(([id, [text, art]]) => { const p = P.get(id); if (!p) return; const f = Z_FARBE[art] || Z_FARBE.kommt, w = 22 + breite(text, 11.5), gg = el("g", { class: "e2-zst" }, g);
    if (art === "kommt") gg.setAttribute("opacity", 0.75); el("rect", { x: p.x - w / 2, y: p.y + 13, width: w, height: 20, rx: 10, fill: "#081721", stroke: f, "stroke-width": 1.3 }, gg); el("circle", { cx: p.x - w / 2 + 10, cy: p.y + 23, r: 3.4, fill: f }, gg); const t = el("text", { x: p.x - w / 2 + 17, y: p.y + 27, "font-size": 11.5, "font-weight": 700, fill: "#EAF3F8" }, gg); t.textContent = text; }); }
  function fokus(ids) { if (!SVG) return; const an = ids && ids.length ? new Set(ids) : null; SVG.querySelectorAll("[data-e]").forEach((n) => n.classList.toggle("aus", !!an && !an.has(n.dataset.e))); SVG.classList.toggle("fokus", !!an); }

  // ---------- le récit : chaque interaction devient une suite d'étapes, tirée des données réelles ----------
  const schichtInfo = (id) => { for (const s of Z.SCHICHTEN) if (s.info && s.name !== "essenz") { try { const r = s.info(id, CTX); if (r) return r; } catch (e) { /* */ } } return null; };
  const fakt = (i, name) => { const f = i && (i.fakten || []).find((x) => x[0] === name); return f ? String(f[1]) : null; };
  const abtVon = (f) => { const x = A.funktionen().find((y) => y.id === f); return x ? x.abteilung : null; };
  const hat = (p) => P.has(`prof.${p}`);
  const KETTE_VON = { abwesenheit: "abwesenheit", neuerAuftrag: "neuer_auftrag", baustellenende: "baustellenende", aufnahme: "aufnahme", erneuerung: "erneuerung_nachweis" };
  const STARTER_VON = { krank: (s) => s.art === "krank", aufnahme: (s) => s.quelle === "kette:aufnahme", ablauf: (s) => s.quelle === "kette:erneuerung_nachweis" };
  const TRAEGER = { Einsatzleitung: "einsatzleiter", Unterkunft: "unterkunft", Teamleiter: "teamleiter", Verwaltung: "verwaltung", Materialwirtschaft: "material", "LN-Management": "lnb", Projektmanager: "projektmanager", Qualitätsmanagement: "qm", Fuhrpark: "fuhrpark", Lohnbuchhaltung: "lohn", Geschäftsführung: "chefin", Administrator: "master", Fahrgemeinschaft: "fahrgemeinschaft" };

  function ablaufSchritte(a, einleitung) {
    const i = schichtInfo(`abl.${a.id}`), name = (i && i.name) || a.id; const roh = (fakt(i, "Schritte") || "").split(" · ").map((x) => x.trim());
    const out = []; let vor = null;
    if (einleitung !== false) out.push({ titel: name, text: `Der Ablauf „${name}“ fährt los: ${a.schritte.length} Schritte. Ein Zug ist ein Dossier, er hält bei jeder Abteilung, die einen Schritt trägt.`, licht: a.schritte.map((s) => `prof.${abtVon(s.f)}`).filter((x) => Z.ESS.get(x)), fx: () => { zugPos = null; } });
    a.schritte.forEach((s, n) => {
      const p = abtVon(s.f), txt = (roh[n] || "").replace(/^\d+\.\s*/, ""), id = `prof.${p}`, lohn = p === "lohn";
      const fi = schichtInfo(`fn.${s.f}`), fname = ((fi && fi.name) || s.f).replace(/^Funktion\s+/, "");
      if (!p || !hat(p)) { out.push({ titel: `Schritt ${s.nr} · ${fname}`, text: `${txt || fname}. Diese Funktion gehört noch zu keiner Abteilung: der Zug hat hier keinen Halt.`, gestrichelt: true, licht: vor ? [vor] : [], fx: () => {} }); return; }
      const von = vor; vor = id;
      out.push({ titel: `Schritt ${s.nr} · ${pname(p)}`, text: `${txt || fname}${lohn ? " Lohn: nur sichtbar, grau, ohne Link." : ""}`, licht: [id], fx: () => { fxZug(von, id); fxFrist(id, `${s.frist} ${s.frist === 1 ? "Werktag" : "Werktage"}`); }, ziel: id });
    });
    const danach = fakt(i, "Danach"); out.push({ titel: "Ende des Ablaufs", text: danach && danach !== "—" ? `Der Zug kommt an. Danach kann starten: ${danach}.` : "Der Zug kommt an: das Dossier ist geschlossen und bleibt im Verlauf.", licht: vor ? [vor, "zw.tuerme"] : ["zw.tuerme"], fx: () => { if (vor) fxSignal(vor); } });
    return out;
  }
  function ketteSchritte(code, einleitung) {
    const def = A.ketten().find((x) => x.code === code); if (!def) return [];
    const ki = schichtInfo(`kette.${code}`), name = ((ki && ki.name) || code).replace(/^Kette · /, ""); const out = [];
    if (einleitung !== false) out.push({ titel: `Handlungskette „${name}“`, text: `${def.schritte.length} Schritte. Der Zwilling führt jeden Schritt selbst aus, aber nur nach einem ausdrücklichen „Ja“. Ein „Ja“ für alle auf einmal gibt es nicht.`, licht: ["zw.tuerme"], fx: () => {} });
    def.schritte.forEach((_, n) => {
      const si = schichtInfo(`kette.${code}.${n + 1}`), tr = fakt(si, "Träger"), p = TRAEGER[tr] || null, id = p && hat(p) ? `prof.${p}` : "zw.tuerme";
      const was = si ? String(si.satz || "").replace(/^Schranke \d+ von „[^“]*“:\s*/, "").split(". Träger")[0] : "";
      out.push({ ja: true, titel: `Schritt ${n + 1} nach „Ja“${tr ? ` · ${tr}` : ""}`, text: `${was || "Schritt der Kette"}. Goldene Hand: der Zwilling setzt es um${fakt(si, "Umkehrbar") === "nein" ? "; dieser Schritt ist nicht umkehrbar" : ""}.`, licht: [id, "zw.tuerme"], fx: () => fxHand(id), ziel: id });
    });
    return out;
  }
  function stoerungSchritte(ev) {
    const out = [], gl = (ev.glieder || []).map((n) => `g${n}`), an = (ev.an || []).filter(hat);
    out.push({ titel: `Störung · ${ev.t}`, text: `Blauer Blitz: die Störung „${ev.t}“ trifft die Baustelle B (erfunden). Sie berührt ${gl.length ? "Bahnhof " + (ev.glieder || []).join(", ") : "die Kette"}.`, licht: ["bs.B", ...gl], fx: () => fxBlitz("bs.B"), ziel: "bs.B" });
    out.push({ titel: "Das Signal steigt zum Zwilling", text: "Ein Licht steigt zum Turm: der Zwilling erfährt es sofort und misst die Wirkung auf die Stunden.", licht: ["bs.B", "zw.tuerme", ...gl], fx: () => { fxBlitz("bs.B"); fxSignal("bs.B"); } });
    if (ev.alarm && hat("chefin")) out.push({ titel: "Alarm direkt an die Geschäftsführung", text: "Rote Linie: ein Arbeitsunfall geht direkt an die Geschäftsführung, ohne Umweg.", licht: ["bs.B", "prof.chefin"], fx: () => fxAlarm("bs.B", "prof.chefin"), ziel: "prof.chefin" });
    out.push({ titel: `${an.length} Profile erfahren es zugleich`, text: `Fliegende Karten: der Zwilling schickt die Entscheidung an ${an.map(pname).join(", ")}. Jedes Profil bekommt nur seinen Teil.`, licht: ["zw.tuerme", ...an.map((p) => `prof.${p}`)], fx: () => an.forEach((p, i) => fxKarte(`prof.${p}`, { spaeter: i * 0.35 })) });
    const code = KETTE_VON[ev.kette];
    if (code && A.ketten().some((x) => x.code === code)) out.push(...ketteSchritte(code, true));
    else out.push({ titel: "Keine Handlungskette", text: "Gestrichelte Hand: für diese Störung handelt der Zwilling noch nicht selbst. Die Profile entscheiden und handeln in ihren Fenstern. Noch nicht programmiert.", gestrichelt: true, licht: ["zw.tuerme", ...an.map((p) => `prof.${p}`)], fx: () => fxHand("zw.tuerme", { gestrichelt: true }) });
    const st = STARTER_VON[ev.id] ? A.starter().find((s) => s.wirkung === "startet" && STARTER_VON[ev.id](s)) : null;
    if (st) { const a = A.ablaeufe().find((x) => x.id === st.ablauf); if (a) { const s = ablaufSchritte(a, true); s[0].text = `Die Störung startet den Ablauf (Draht ${st.draht}). ${s[0].text}`; out.push(...s); } }
    out.push({ titel: "Neue Messung", text: `Der Zwilling misst neu${gl.length ? ": Bahnhof " + (ev.glieder || []).join(", ") : ""}. Alles bleibt im Gedächtnis, für die nächste Vorhersage.`, licht: ["zw.tuerme", ...gl], fx: () => gl.forEach((g) => fxSignal(g)) });
    return out;
  }
  function stundenSchritte() {
    const k = A.kette(), gl = [1, 2, 3, 4, 5, 6, 7].map((n) => A.glied(n)), e = A.glied(k.engpass), lg = A.goldwert ? A.goldwert("Z-MON-04") : null;
    return [
      { titel: "Jede Stunde fährt durch 7 Bahnhöfe", text: "Goldene Lichter sind Stunden. Sie fahren im Kreis: beauftragt, geplant, bestätigt, durchgeführt, nachgewiesen, freigegeben, Bilanz.", licht: gl.map((_, i) => `g${i + 1}`), fx: () => {} },
      { titel: "Was diese Woche gemessen ist", text: gl.filter((g) => g.gemessen).map((g) => `${g.label}: ${std(g.stunden)}`).join(" · ") + ". Die grauen Bahnhöfe sind nicht gemessen: keine falsche 0.", licht: gl.map((g, i) => (g.gemessen ? `g${i + 1}` : null)).filter(Boolean), fx: () => {} },
      { titel: `Hier hakt es: ${e.label}`, text: `Der Bahnhof pulsiert: hier bleiben die meisten Stunden stehen. ${lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`}, noch nicht verloren.`, licht: [`g${k.engpass}`, "luecke", `prof.${e.profil}`], fx: () => fxSignal(`g${k.engpass}`), ziel: `g${k.engpass}` },
      { titel: "Wer den Bahnhof hält", text: `${pname(e.profil)} hält diesen Bahnhof. Der Zwilling schickt die Entscheidung dorthin: eine Karte, wenige Optionen, ein Knopf.`, licht: [`g${k.engpass}`, `prof.${e.profil}`, "zw.tuerme"], fx: () => fxKarte(`prof.${e.profil}`), ziel: `prof.${e.profil}` },
    ];
  }

  // ---------- lecteur ----------
  // Mein Zwilling : un profil, sa Rolle, ses haltes, puis chaque Ziel avec ses Hebel (stadt.json › profile)
  const gliedNr = (key) => { for (let n = 1; n <= 7; n += 1) if (A.glied(n).key === key) return n; return 0; };
  function profilSchritte(p) {
    const pr = A.stadt().profile[p] || {}, id = `prof.${p}`, hl = (pr.glieder || []).map(gliedNr).filter(Boolean).map((n) => `g${n}`), zu = {}; hl.forEach((g) => { zu[g] = ["hält diese Halte", "blau"]; });
    const out = [{ titel: pname(p), text: `${pr.rolle || ""} ${hl.length ? `Hält ${hl.length === 1 ? "eine Halte" : `${hl.length} Halten`} der Kette.` : "Hält keine Halte der Kette."}`, licht: [id, ...hl], fx: () => hl.forEach((g) => fxSignal(g, id)), zustand: zu }];
    (pr.ziele || []).forEach((z, n) => { const hb = z.hebel || [];
      out.push({ titel: `Ziel ${n + 1} von ${pr.ziele.length} · ${z.text}`, text: `${z.messbar ? "Messbar." : "Noch nicht messbar."} ${hb.length ? `Hebel: ${hb.join(" · ")}. Der Zwilling schlägt vor, starten muss ein Mensch.` : "Ohne Hebel: dafür gibt es noch keine Aktion."}`, licht: [id, "zw.tuerme"], gestrichelt: !z.messbar, fx: () => { fxSignal(id); if (hb.length) fxKarte(id); else fxHand(id, { gestrichelt: true }); }, zustand: { [id]: [`Ziel ${n + 1} · ${hb.length} Hebel`, z.messbar ? "gold" : "kommt"] } }); });
    return out;
  }
  // ein Signal : où il naît, à qui il est rattaché (listen.signale : typ, stand, funktion_id, aufgabe)
  const STAND_TEXT = { zugeordnet: "zugeordnet", ohne_funktion: "noch keiner Funktion zugeordnet", ohne_aufgabe: "noch keiner Aufgabe zugeordnet", paie: "Lohn · bleibt außen" };
  function signalSchritte(sg) {
    const i = schichtInfo(`sig.${sg.typ}`), nm = (i && i.name) || sg.typ, abt = sg.funktion_id ? abtVon(sg.funktion_id) : null, id = abt && hat(abt) ? `prof.${abt}` : null, fi = sg.funktion_id ? schichtInfo(`fn.${sg.funktion_id}`) : null, lohn = sg.stand === "paie" || abt === "lohn";
    const out = [{ titel: nm, text: `${(i && i.satz) || "Ein Signal entsteht."}`, licht: ["zw.tuerme", ...(id ? [id] : [])], fx: () => { if (id) fxSignal(id); else fxSignal("bs.B"); }, zustand: id ? { [id]: ["Signal", "blau"] } : { "bs.B": ["Signal", "blau"] } }];
    if (lohn) out.push({ titel: "Lohn bleibt außen", text: "Dieses Signal gehört zur Lohnbuchhaltung. Der Zwilling zeigt es grau, ohne Link, und handelt hier nie.", licht: ["zw.tuerme"], fx: () => {}, zustand: {} });
    else if (sg.stand === "zugeordnet" && id) out.push({ titel: `Zugeordnet · ${pname(abt)}`, text: `Der Zwilling ordnet das Signal zu: Funktion „${(fi && fi.name) || sg.funktion_id}“${sg.aufgabe ? `, Aufgabe „${sg.aufgabe}“` : ""}. Die Karte fliegt zu ${pname(abt)}.`, licht: ["zw.tuerme", id], ziel: id, fx: () => fxKarte(id) });
    else out.push({ titel: "Noch nicht zugeordnet", gestrichelt: true, text: `Stand im Code: ${STAND_TEXT[sg.stand] || sg.stand}. Das Signal kommt beim Zwilling an, aber es fliegt noch keine Karte.`, licht: ["zw.tuerme"], fx: () => fxHand("zw.tuerme", { gestrichelt: true }), zustand: { "zw.tuerme": ["wartet auf Zuordnung", "kommt"] } });
    return out;
  }
  // un Szenario du concept (ZS.SZENARIEN) joué en 2D : chaque étape éclaire ce qui est sur le dessin et liste tout ce qui y participe
  function szenSchritte(sz) {
    return (sz.schritte || []).map((x) => { let alle = []; try { alle = [...new Set([...(x.licht || []), ...(x.effekte || []).flatMap((f) => (f ? [f.von, f.nach] : []))].filter((y) => y && schichtInfo(y)))]; } catch (e) { alle = []; } const eff = x.effekte || [];
      return { titel: x.t && !/^[—–-]$/.test(String(x.t).trim()) ? x.t : sz.titel, text: x.text || "", licht: alle.filter((id) => P.has(id)), alle, fx: () => eff.forEach((f) => { if (f && P.has(f.von) && P.has(f.nach)) fxSignal(f.von, f.nach); else if (f && P.has(f.von)) fxSignal(f.von); }) }; });
  }
  // les trois gestes des premières versions, lus dans les couches (warum, verlauf, undWenn) et joués sur le dessin 2D
  const gesteLesen = (fn, id) => { for (const sch of Z.SCHICHTEN) if (sch[fn]) { try { const r = sch[fn](id, CTX); if (r && (!Array.isArray(r) || r.length)) return r; } catch (e) { /* */ } } return null; };
  const idsDa = (l) => [...new Set((l || []).filter((x) => x && schichtInfo(x)))];
  function gesteSchritte(art, id) {
    const nm = (x) => (schichtInfo(x) || {}).name || x, satz = (x) => (schichtInfo(x) || {}).satz || "";
    if (art === "warum") { const w = idsDa(gesteLesen("warum", id) || []); const voll = w.length > 1, weg = voll ? w : idsDa([id, ...bezugVon(id)]).slice(0, 6);
      return weg.map((x, n) => ({ titel: n === 0 ? `Warum? · ${nm(x)}` : n === weg.length - 1 && voll ? `Die erste Ursache · ${nm(x)}` : `Ursache ${n} · ${nm(x)}`, text: `${satz(x)}${voll ? "" : n === 0 ? " Für dieses Element ist kein eigener Weg der Ursachen hinterlegt: hier sind seine Verbindungen." : ""}`, licht: weg.slice(0, n + 1).filter((y) => P.has(y)), alle: weg.slice(0, n + 1), fx: () => { if (P.has(x)) fxSignal(x); } })); }
    if (art === "verlauf") { const v = gesteLesen("verlauf", id) || []; if (!v.length) return [{ titel: `Verlauf · ${nm(id)}`, text: "Noch kein Verlauf gelesen.", licht: P.has(id) ? [id] : [], alle: [id], fx: () => {} }];
      return v.map((e) => { const l = idsDa(e.ids); return { titel: `${e.t ? `${e.t} · ` : ""}${nm(id)}`, text: e.text || "", licht: l.filter((y) => P.has(y)), alle: l, fx: () => l.filter((y) => P.has(y)).slice(0, 3).forEach((y) => fxSignal(y)) }; }); }
    const u = gesteLesen("undWenn", id) || {}, l = idsDa([...(u.ids || []), u.simulator]);
    return [{ titel: `Und wenn? · ${nm(id)}`, text: u.text || "Für dieses Element ist kein eigenes „Und wenn?“ hinterlegt.", licht: l.filter((y) => P.has(y)), alle: l, fx: () => l.filter((y) => P.has(y)).slice(0, 4).forEach((y) => fxHand(y, { gestrichelt: true })) },
      ...(u.simulator && schichtInfo(u.simulator) ? [{ titel: `Der Simulator · ${nm(u.simulator)}`, text: `${satz(u.simulator)} Nur simuliert: nichts wird geändert.`, licht: [], alle: [u.simulator], fx: () => {} }] : [])];
  }
  // le Regelkreis joué pas à pas (textes réels des éléments rk.* du concept)
  function regelSchritte() {
    const s = (id) => { const i = schichtInfo(id); return (i && i.satz) || ""; }, k = A.kette(), lg = A.goldwert ? A.goldwert("Z-MON-04") : null, wert = lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`;
    return [
      { titel: "Eine Störung trifft die Kette", text: s("rk.stoerung"), licht: ["rk.stoerung", "rk.kette"], fx: () => fxBlitz("rk.kette"), zustand: { "rk.kette": ["gestört", "rot"] } },
      { titel: "Messen", text: "Die Kette wird gemessen: jede Halte meldet ihre Stunden an den Vergleich.", licht: ["rk.kette", "rk.messung", "rk.vergleich"], fx: () => { fxSignal("rk.kette", "rk.messung"); fxSignal("rk.messung", "rk.vergleich"); }, zustand: { "rk.kette": ["gestört", "rot"], "rk.messung": ["misst", "blau"] } },
      { titel: "Vergleichen", text: s("rk.vergleich"), licht: ["rk.ziel", "rk.vergleich", "rk.messung"], fx: () => fxSignal("rk.ziel", "rk.vergleich"), zustand: { "rk.kette": ["gestört", "rot"], "rk.vergleich": [wert, "rot"] } },
      { ja: true, ziel: "rk.hebel", titel: "Handeln · nur nach deinem Ja", text: s("rk.hebel"), licht: ["rk.vergleich", "rk.hebel"], fx: () => fxHand("rk.hebel"), zustand: { "rk.kette": ["gestört", "rot"], "rk.vergleich": [wert, "rot"] } },
      { jaVon: 3, titel: "Die Wirkung läuft in die Kette", text: "Der Hebel wirkt in der Kette. Ob es gereicht hat, zeigt erst die nächste Messung; der Kreis läuft weiter.", textNein: "Ohne dein Ja geschieht nichts: die Abweichung bleibt offen und steht weiter in der Liste.", licht: ["rk.hebel", "rk.kette", "rk.messung"], fx: () => fxSignal("rk.hebel", "rk.kette"), zustand: { "rk.kette": ["wird neu gemessen", "blau"] }, zustandNein: { "rk.kette": ["gestört", "rot"], "rk.vergleich": [wert, "rot"] } },
      { titel: "Vorsteuerung", text: s("rk.vorsteuerung"), licht: ["rk.stoerung", "rk.vorsteuerung", "rk.hebel"], fx: () => { fxSignal("rk.stoerung", "rk.vorsteuerung"); fxSignal("rk.vorsteuerung", "rk.hebel"); }, zustand: { "rk.vorsteuerung": ["vor der Abweichung", "blau"] } },
      { titel: "Lernen", text: s("rk.lernen"), licht: ["rk.lernen", "rk.ziel", "rk.vergleich"], fx: () => fxSignal("rk.lernen", "rk.ziel"), zustand: { "rk.lernen": ["monatlich", "gold"], "rk.ziel": ["Vorschlag an die Leitung", "gold"] } },
      { titel: "Alarm", text: s("rk.alarm"), licht: ["rk.stoerung", "rk.alarm"], fx: () => fxAlarm("rk.stoerung", "rk.alarm"), zustand: { "rk.alarm": ["sofort", "rot"] } },
    ];
  }
  // ---------- le lecteur : une étape à la fois, avec l'état de chaque élément ----------
  let LAUF = null, lz = 0, timer = null, auto = true, UI = null, bw = "stunden", INNEN = null;
  function zustaende() {
    const zs = {}, S_ = LAUF.schritte, st = S_[lz]; let nr = 0; const num = S_.map((s) => (s.ziel ? (nr += 1) : 0));
    for (let i = S_.length - 1; i > lz; i -= 1) if (S_[i].ziel) zs[S_[i].ziel] = [`Schritt ${num[i]} · kommt`, "kommt"];
    for (let i = 0; i < lz; i += 1) if (S_[i].ziel) zs[S_[i].ziel] = S_[i].ja ? (LAUF.ja[i] ? ["ausgeführt", "ok"] : ["nicht ausgeführt · offen", "rot"]) : ["erledigt", "ok"];
    if (LAUF.ort && lz < S_.length - 1) zs[LAUF.ort] = ["Störung", "rot"];
    const nein = st.jaVon != null && LAUF.ja[st.jaVon] === false; Object.assign(zs, (nein ? st.zustandNein : st.zustand) || {});
    if (st.ziel) zs[st.ziel] = st.ja ? (LAUF.ja[lz] === true ? ["ausgeführt", "ok"] : LAUF.ja[lz] === false ? ["nicht ausgeführt · offen", "rot"] : ["wartet auf dein Ja", "gold"]) : ["jetzt", "jetzt"];
    return zs;
  }
  function schrittZeigen() {
    if (!LAUF) return; const st = LAUF.schritte[lz], wartet = st.ja && LAUF.ja[lz] === undefined, nein = (st.ja && LAUF.ja[lz] === false) || (st.jaVon != null && LAUF.ja[st.jaVon] === false); fxLeeren();
    try { if (wartet) fxHand(st.ziel, { gestrichelt: true }); else if (!nein) st.fx(); } catch (e) { console.warn("essenz", e && e.message); }
    if (RUHE) FX.forEach((f) => { try { f(9); } catch (e) { /* */ } });
    fokus(st.licht && st.licht.length ? st.licht : null); zustandZeigen(zustaende()); kamera(st.ziel ? [st.ziel] : st.licht);
    zeichneSpiel(); clearTimeout(timer); if (auto && !wartet && lz < LAUF.schritte.length - 1) timer = setTimeout(() => { lz += 1; schrittZeigen(); }, st.ja ? 2600 : 5200);
  }
  // petit écran : le dessin défile jusqu'à l'élément de l'étape
  function kamera(ids) { if (!RAHMEN) return; const sc = RAHMEN.querySelector(".e2-bild"); if (!sc || sc.scrollWidth <= sc.clientWidth + 2) return; const pk = (ids || []).map((i) => P.get(i)).filter(Boolean); if (!pk.length) return; const x = pk.reduce((a, p) => a + p.x, 0) / pk.length; sc.scrollTo({ left: (x / W) * sc.scrollWidth - sc.clientWidth / 2, behavior: RUHE ? "auto" : "smooth" }); }
  function starten(titel, schritte, ort) { innenZu(); LAUF = { titel, schritte, ja: {}, ort: ort || null }; lz = 0; auto = true; zugPos = null; schrittZeigen(); }
  function beenden() { LAUF = null; clearTimeout(timer); fxLeeren(); fokus(null); zustandZeigen(null); zeichneWahl(); }

  // ---------- les Blickwinkel : un seul angle de vue à la fois ----------
  const SYMBOL = { stunde: ["g-stunde", "Stunde"], zug: ["g-zug", "Ablauf"], signal: ["g-signal", "Signal"], blitz: ["g-blitz", "Störung"], karte: ["g-karte", "Entscheidung"], hand: ["g-hand", "Zwilling handelt"], puls: ["g-puls", "Hier hakt es"], mint: ["g-mint", "gemessen"], grau: ["g-grau", "nicht gemessen"], punkt: ["g-punkt", "noch nicht programmiert"] };
  const BW = {
    stunden: { t: "Stunden", titel: "Die Kette der Stunde", leg: ["stunde", "mint", "grau", "puls"], satz: () => { const k = A.kette(), lg = A.goldwert ? A.goldwert("Z-MON-04") : null; return `Jede Stunde fährt von „${A.glied(1).label}“ bis „${A.glied(7).label}“. ${lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`} · es hakt bei „${A.glied(k.engpass).label}“.`; } },
    selbst: { t: "Läuft allein", titel: "Alles läuft · nach deiner Stufe", leg: [], satz: () => `${A.ablaeufe().length} Abläufe fahren zugleich durch die Abteilungen. Die Stufe oben am Zwilling bestimmt, was er selbst macht und was auf dich wartet. Stelle sie im Bild um und sieh, was sich ändert.` },
    stoerung: { t: "Störungen", titel: "Eine Störung trifft", leg: ["blitz", "signal", "karte", "hand", "zug", "punkt"], satz: () => "Wähle eine Störung. Du siehst, wo sie trifft, wer es erfährt und was der Zwilling vorschlägt. Er handelt erst nach deinem Ja." },
    ablauf: { t: "Abläufe", titel: "Ein Ablauf fährt", leg: ["zug", "punkt"], satz: () => "Ein Ablauf ist ein Dossier: es fährt als Zug von Abteilung zu Abteilung, jede mit ihrer Frist." },
    zwilling: { t: "Zwilling handelt", titel: "Der Zwilling handelt", leg: ["hand", "punkt"], satz: () => "Was der Zwilling selbst ausführen kann. Jeder Schritt braucht dein Ja; ein Ja für alle gibt es nicht." },
    mein: { t: "Mein Zwilling", titel: "Mein Zwilling", leg: ["signal", "karte", "punkt"], satz: () => "Wähle ein Profil. Du siehst, welche Halten es hält, seine Ziele und die Hebel zu jedem Ziel." },
    signale: { t: "Signale", titel: "Ein Signal steigt", leg: ["signal", "karte", "grau", "punkt"], satz: () => "Jedes Signal steigt zum Zwilling. Er ordnet es einer Funktion zu; dann fliegt die Karte zur Abteilung." },
    szenario: { t: "Szenarien", titel: "Ein Szenario durchspielen", leg: ["signal"], satz: () => `${(Z.SZENARIEN || []).length} Szenarien aus dem Konzept. Jeder Schritt zeigt, was beteiligt ist; jedes beteiligte Element lässt sich öffnen.` },
    einstellen: { t: "Einstellen", titel: "Den Zwilling einstellen", leg: ["signal", "hand"], satz: () => "Jede Einstellung des Motors, an ihrem Ort im Bild. Wähle eine Gruppe oder klicke auf ein Gebäude: du stellst den Wert, der Motor prüft ihn, das Bild zeigt, worauf er wirkt." },
    alles: { t: "Alles", titel: "Der ganze Zwilling", leg: [], satz: () => { const F = familien(); return `${Object.values(F).reduce((a, l) => a + l.length, 0)} Elemente in ${Object.keys(F).length} Familien. Wähle einen Bereich: du siehst, womit er verbunden ist. Dann eine Familie, dann ein Element. Oder suche direkt.`; } },
    regelkreis: { t: "Regelkreis", titel: "Der Regelkreis", leg: ["signal", "blitz", "hand"], satz: () => "Messen, vergleichen, handeln, wieder messen: so hält der Zwilling die Kette am Ziel. Löse eine Störung aus und entscheide selbst." },
  };
  function blickwinkel(name) { if (!BW[name]) return; if (LAUF) { LAUF = null; clearTimeout(timer); fxLeeren(); fokus(null); zustandZeigen(null); } innenZu(); bw = name; Object.keys(BW).forEach((k) => SVG.classList.toggle(`bw-${k}`, k === name)); if (name !== "alles" || alBer != null) { alBer = null; alFam = null; alSuche = ""; const q = SVG.querySelector("#e2-alquer"); if (q) q.textContent = ""; SVG.querySelectorAll("[data-al]").forEach((g) => g.classList.remove("aus")); } if (name === "selbst") { slStart(); kamera(["zw.tuerme"]); } else if (SELBST) { slStopp(); zustandZeigen(null); } zeichneWahl(); if (name === "selbst") slStand(); }
  function oberflaeche() {
    const b = document.querySelector("#zs-buehne"); if (!b || b.querySelector(".es-ui")) return;
    UI = document.createElement("div"); UI.className = "es-ui"; b.appendChild(UI);
    const klick = (e) => {
      const t = e.target.closest("button"); if (!t) return; const d = t.dataset; if (d.k) return;   // data-k : la page ouvre le Fenster der App
      e.stopPropagation();
      if (d.bw) { stT = null; stG = null; stK = null; stNeu = null; stOrt = null; stVerlauf = false; stNein = ""; stQ = ""; return blickwinkel(d.bw); }
      if (d.stellort) return stOeffnen(d.stellort);
      if (d.is) return innenSetzen(d.is, d.iv, d.von);
      if (d.isz !== undefined) { if (MOTOR.v[0]) stZurueck(MOTOR.v[0].nr); isOk = ""; isNein = ""; stBild(null); return innen(d.von); }
      if (d.geste) { const nm = (schichtInfo(d.von) || {}).name || d.von; return starten(`${d.geste === "warum" ? "Warum?" : d.geste === "verlauf" ? "Verlauf" : "Und wenn?"} · ${nm}`, gesteSchritte(d.geste, d.von)); }
      if (bw === "selbst" && slKlick(d)) return;
      if (d.salle !== undefined) { stAlle = !stAlle; return zeichneWahl(); }
      if (bw === "einstellen" && stKlick(d)) return;
      if (d.ev) { const ev = A.stadt().konzept.ereignisse.find((x) => x.id === d.ev); return starten(`Störung · ${ev.t}`, stoerungSchritte(ev), "bs.B"); }
      if (d.abl) { const a = A.ablaeufe().find((x) => x.id === d.abl); return starten("Ablauf", ablaufSchritte(a, true)); }
      if (d.kette) return starten("Der Zwilling handelt", ketteSchritte(d.kette, true));
      if (d.stunden !== undefined) return starten("Die Stunden", stundenSchritte());
      if (d.rk !== undefined) return starten("Regelkreis", regelSchritte());
      if (d.prof) return starten("Mein Zwilling", profilSchritte(d.prof));
      if (d.szen2) { const sz = (Z.SZENARIEN || []).find((x) => x.id === d.szen2); return sz ? starten(`Szenario · ${sz.titel}`, szenSchritte(sz)) : null; }
      if (d.sig) { const sg = A.signale()[+d.sig]; return starten("Signal", signalSchritte(sg)); }
      if (d.gruppe) return innen(d.von, d.gruppe);
      if (d.bn !== undefined) return alWahl(d.bn === "" ? null : +d.bn);
      if (d.fam2 !== undefined) { alFam = d.fam2 || null; alSuche = ""; return zeichneWahl(); }
      if (d.links) { const i = schichtInfo(d.links) || {}; return liste(`${i.name || d.links} · alle Verbindungen`, alleLinks(d.links), d.links); }
      if (d.innen) return innen(d.innen);
      if (d.innenZu !== undefined) return innenZu();
      if (d.sp === "zu") return beenden();
      if (d.sp === "ja" || d.sp === "nein") { LAUF.ja[lz] = d.sp === "ja"; return schrittZeigen(); }
      if (d.sp === "weiter") { auto = false; lz = Math.min(LAUF.schritte.length - 1, lz + 1); return schrittZeigen(); }
      if (d.sp === "zurueck") { auto = false; lz = Math.max(0, lz - 1); delete LAUF.ja[lz]; return schrittZeigen(); }
      if (d.sp === "auto") { auto = !auto; return schrittZeigen(); }
      if (d.stadt !== undefined) return ganzeStadt(true);
    };
    UI.addEventListener("click", klick); RAHMEN.addEventListener("click", (e) => {
      const mehr = e.target.closest(".e2-mehr"); if (mehr) { e.stopPropagation(); return innen(mehr.dataset.von, mehr.dataset.gruppe); }
      const sk = e.target.closest("[data-sl]"); if (sk) { e.stopPropagation(); return slSetzen(sk.dataset.sl); }
      const zg = e.target.closest("[data-zug]"); if (zg) { e.stopPropagation(); const z = slZ[+zg.dataset.zug]; if (z) { slAbl = z.a.id; slWegZeigen(); zeichneWahl(); slStand(); } return; }
      const sn = bw === "selbst" && !INNEN ? e.target.closest(".e2n[data-e^=\"prof.\"], .e2n.lohn") : null; if (sn && !sn.closest("button")) { e.stopPropagation(); slOrt = sn.dataset.e; slAbl = null; slWegZeigen(); zeichneWahl(); slStand(); return; }
      const qr = e.target.closest("g.e2-quer"); if (qr) { e.stopPropagation(); return querListe(+qr.dataset.qa, +qr.dataset.qb); }
      const bn = e.target.closest("g.e2-ber"); if (bn) { e.stopPropagation(); return alWahl(alBer === +bn.dataset.bn ? null : +bn.dataset.bn); }
      const kn = e.target.closest(".e2n[data-k], [data-innen]"); if (kn && !kn.closest("button") && bw === "einstellen" && !INNEN && (stFuer(kn.dataset.k || "").length || stHierher(kn.dataset.k || "").length)) { e.stopPropagation(); return stOeffnen(kn.dataset.k); }
      if (kn && !kn.closest("button")) { e.stopPropagation(); return innen(kn.dataset.innen || kn.dataset.k); }   // un nœud : son schéma s'ouvre
      klick(e); });
    RAHMEN.addEventListener("keydown", (e) => { const sk = e.target.closest && e.target.closest("[data-sl], [data-zug]"); if (sk && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); return sk.dispatchEvent(new MouseEvent("click", { bubbles: true })); } const kn = e.target.closest && e.target.closest(".e2n[data-k]"); const qr = e.target.closest && e.target.closest("g.e2-quer"); if (qr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); return querListe(+qr.dataset.qa, +qr.dataset.qb); } const mehr = e.target.closest && e.target.closest(".e2-mehr"); if (mehr && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); return innen(mehr.dataset.von, mehr.dataset.gruppe); }
      const bn = e.target.closest && e.target.closest("g.e2-ber"); if (bn && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); return alWahl(alBer === +bn.dataset.bn ? null : +bn.dataset.bn); }
      if (kn && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); innen(kn.dataset.innen || kn.dataset.k); } if (e.key === "Escape" && INNEN) { e.stopPropagation(); innenZu(); } });
    ganzeStadt(false); blickwinkel("stunden");
  }
  // ---------- Einstellen : le dessin comme instrument de réglage ----------
  // Les réglages et les gestes viennent des relevés stadt/einstellungen-*.json (tirés des inventaires du moteur : valeur de départ, bornes,
  // règles, refus, droits), fusionnés par scripts/planspiel-1215/stell-bauen.mjs dans window.ZS_STELL. Rien n'est inventé ici.
  // Dans la maquette, le « Motor der Übung » (Z.MOTOR) garde les valeurs réglées et le Verlauf ; en production, le même geste écrit dans le moteur nommé à chaque réglage.
  let STELL = null;
  function stellKatalog() {
    if (STELL) return STELL;
    STELL = (window.ZS_STELL || []).map((e) => { const ort = [...e.gl.map((n) => `g${n}`), ...e.pr.map((p) => `prof.${p}`)].filter((x) => P.has(x)), wirkt = e.wg.map((n) => `g${n}`).filter((x) => P.has(x) && !ort.includes(x));
      return Object.assign({}, e, { ort: ort.length ? ort : ["zw.tuerme"], wirkt, el: schichtInfo(e.k) ? e.k : null }); });   // sans lieu propre : le réglage vit dans le Zwilling (la tour)
    return STELL;
  }
  const MOTOR = (() => { let m = { w: {}, v: [] }; try { const r = JSON.parse(localStorage.getItem("planspiel-motor-1215b") || "null"); if (r && r.w && Array.isArray(r.v)) m = r; } catch (e) { /* ohne Speicher */ } return m; })();
  Z.MOTOR = MOTOR; const motorMerken = () => { try { localStorage.setItem("planspiel-motor-1215b", JSON.stringify(MOTOR)); } catch (e) { /* ohne Speicher */ } };
  let stT = null, stG = null, stK = null, stNeu = null, stOrt = null, stNein = "", stVerlauf = false, stRw = null, stRolle = "chefin", stQ = "", stMehr = false, stGespielt = false, stAlle = false;
  const stKey = (s) => (s.rw.length > 1 && stRw && stRw !== s.rw[0] ? `${s.k}@${stRw}` : s.k);
  const stHat = (s) => Object.keys(MOTOR.w).some((k) => k === s.k || k.startsWith(`${s.k}@`));
  const stWert = (s, key) => { const k = key || stKey(s); return Object.prototype.hasOwnProperty.call(MOTOR.w, k) ? MOTOR.w[k] : k === s.k ? s.s : null; };
  const stSchritt = (s) => s.st || (s.e === "Std." && typeof s.s === "number" && s.s >= 24 ? 12 : 1);
  function stText(s, v) {
    if (s.art === "sperre") return v == null ? "Schloss" : `${typeof v === "number" ? A.zahl(v) : v}${s.e ? ` ${s.e}` : ""}`;
    if (s.art === "geste") return "Geste";
    if (v == null) return s.rw.length > 1 && stRw && stRw !== s.rw[0] ? "nicht eingestellt" : "nicht gelesen";
    if (s.art === "schalter") return v === true || v === "an" ? "an" : v === false || v === "aus" ? "aus" : String(v);
    if (s.art === "wahl" || s.art === "stufe") { const o = s.opt.find((x) => String(x.w) === String(v)); return o ? (s.art === "stufe" && String(o.n) !== String(o.w) ? `Stufe ${o.w} · ${o.n}` : o.n) : String(v); }
    return `${typeof v === "number" ? A.zahl(v) : v}${s.e ? ` ${s.e}` : ""}`;
  }
  const stFuer = (id) => stellKatalog().filter((s) => s.ort.includes(id) || s.el === id);
  const stHierher = (id) => stellKatalog().filter((s) => s.wirkt.includes(id));
  const ROLLEN = ["chefin", "master", "teamleiter", "einsatzleiter"];
  // les règles du moteur : ce qu'il refuse (texte de refus réel quand le relevé le donne)
  const ablText = (s, re, sonst) => s.abl.find((t) => re.test(t)) || sonst;
  function stPruefen(s, v) {
    if (s.art === "sperre" || s.zu) return s.reg[0] || "Dieser Wert wird hier nicht gestellt.";
    if (s.prog === false) return "Noch nicht programmiert: im Konzept vorgesehen, der Motor kennt diese Einstellung noch nicht.";
    if (s.wer.length && !s.wer.includes(stRolle)) return ablText(s, /^Nur |nur die |nur der |darf/i, `Das stellt nur ein: ${s.wer.map(pname).join(", ")}.`);
    if (s.art === "zahl" && typeof v === "number") { const unter = s.min != null && (s.mx ? v <= s.min : v < s.min), ueber = s.max != null && v > s.max; if (unter || ueber) return ablText(s, /gültig|zwischen|höchstens|mindestens|über 0/i, `Erlaubt ist ${s.mx ? "über " : ""}${s.min != null ? A.zahl(s.min) : "…"} bis ${s.max != null ? A.zahl(s.max) : "…"}${s.e ? ` ${s.e}` : ""}.`);
      const m = /^soll\.glied\.(\d)$/.exec(s.k); if (m && +m[1] > 2) { const vor = stellKatalog().find((x) => x.k === `soll.glied.${+m[1] - 1}`), w = vor ? stWert(vor, vor.k) : null; if (typeof w === "number" && v > w) return `Gedeckelt: das Soll eines Bahnhofs liegt nie über dem des vorigen (Bahnhof ${+m[1] - 1}: ${A.zahl(w)} %).`; } }
    if (s.art === "stufe") { const alt = stWert(s), hoch = ablText(s, /Verlauf/i, ""), fuenf = ablText(s, /Stufe 5|noch nicht/i, ""); if (+v === 5 && fuenf) return fuenf; if (+v > 2 && typeof alt === "number" && +v > alt && hoch) return hoch; }
    return "";
  }
  function stFolgen(s, v) { const m = /^soll\.glied\.(\d)$/.exec(s.k), out = []; if (m && typeof v === "number") for (let n = +m[1] + 1; n <= 7; n += 1) { const x = stellKatalog().find((y) => y.k === `soll.glied.${n}`); if (x && x.art === "zahl" && !x.zu && typeof stWert(x, x.k) === "number" && stWert(x, x.k) > v) out.push(x); } return out; }
  function stBild(s, phase) {
    fxLeeren(); if (!s) { fokus(null); return zustandZeigen(null); }
    const v = stNeu != null ? stNeu : stWert(s), K = {}, geaendert = stNeu != null && stNeu !== stWert(s);
    s.wirkt.forEach((x) => { K[x] = [phase === "gespeichert" ? "Wirkung · wird gemessen" : "wirkt hier · angenommen", "kommt"]; });
    const kz = (t) => (String(t).length > 26 ? `${String(t).slice(0, 25)}…` : String(t));
    s.ort.forEach((x) => { K[x] = [s.art === "geste" ? (phase === "gespeichert" ? "ausgeführt (Übung)" : "Geste") : phase === "gespeichert" ? `gespeichert · ${kz(stText(s, v))}` : kz(stText(s, v)), phase === "gespeichert" ? "ok" : geaendert ? "jetzt" : s.art === "sperre" || s.zu ? "kommt" : "blau"]; });
    fokus(s.ort.length ? [...s.ort, ...s.wirkt, "zw.tuerme"] : ["zw.tuerme"]); zustandZeigen(s.ort.length ? K : { "zw.tuerme": [s.art === "geste" ? "Geste" : kz(stText(s, v)), geaendert ? "jetzt" : "blau"] });
    if (phase) { (s.ort.length ? s.ort : []).forEach((x) => fxSignal(x)); s.wirkt.forEach((x) => fxHand(x, { gestrichelt: phase !== "gespeichert" })); if (!s.ort.length) fxHand("zw.tuerme", { gestrichelt: phase !== "gespeichert" }); if (s.pr.length > 1 && s.ort.length > 1) fxKarte(s.ort[s.ort.length - 1]); }
  }
  function stSpeichern(s, v, warum, geste) {
    const key = stKey(s), vorher = stWert(s); if (!geste && v === vorher) return; const mit = [];
    if (!geste) { MOTOR.w[key] = v; if (key === s.k) stFolgen(s, v).forEach((x) => { mit.push([x.k, stWert(x, x.k)]); MOTOR.w[x.k] = v; }); }
    MOTOR.v.unshift({ k: s.k, key, n: s.n, rw: key === s.k ? null : stRw, vorher: geste ? null : vorher, nachher: geste ? (v != null && s.opt.length ? `${(s.opt.find((o) => String(o.w) === String(v)) || {}).n || v} · ausgeführt (Übung)` : "ausgeführt (Übung)") : v, warum: String(warum || "").slice(0, 300), wer: stRolle, mit, geste: !!geste, nr: (MOTOR.v[0] ? MOTOR.v[0].nr : 0) + 1 }); motorMerken();
  }
  function stZurueck(nr) { if (!MOTOR.v[0] || MOTOR.v[0].nr !== nr) return; const e = MOTOR.v.shift(), L = stellKatalog(); const setz = (k, v) => { const x = L.find((y) => y.k === k.split("@")[0]); if (v == null || (x && k === x.k && v === x.s)) delete MOTOR.w[k]; else MOTOR.w[k] = v; }; if (!e.geste) { setz(e.key, e.vorher); (e.mit || []).forEach(([k, v]) => setz(k, v)); } motorMerken(); }
  function stPanel() {
    const L = stellKatalog(), geaendert = (l) => l.filter(stHat).length, nm = (id) => (schichtInfo(id) || {}).name || id;
    const punkt = (s) => (s.art === "sperre" || s.zu ? "" : s.prog === false ? "" : stHat(s) ? "gold" : s.art === "geste" ? "blau" : "mint");
    const zeile = (s) => `<button data-st="${esc(s.k)}"><i class="es-p ${punkt(s)}"></i>${esc(s.n)}<small>${esc(s.art === "sperre" || s.zu ? "Schloss" : s.prog === false ? "Konzept" : s.art === "geste" ? "Geste" : stText(s, stWert(s, s.k)))}</small></button>`;
    const rolle = `<div class="es-st-rolle" role="group" aria-label="Du stellst als"><span>Du stellst als</span>${ROLLEN.map((r) => `<button data-srolle="${r}" aria-pressed="${stRolle === r}">${esc(pname(r))}</button>`).join("")}</div>`;
    if (stVerlauf) return `<button class="es-zur" data-sg="">← Alle Einstellungen</button><b class="es-al-t">Verlauf · ${MOTOR.v.length}</b>` + (MOTOR.v.length ? MOTOR.v.map((e, i) => { const s = L.find((x) => x.k === e.k) || { art: "zahl", opt: [], rw: [] }; return `<div class="es-st-v"><b>${esc(e.n)}${e.rw ? ` · ${esc(e.rw)}` : ""}</b><span>${e.geste ? "Geste ausgeführt (Übung)" : `${esc(stText(s, e.vorher))} → ${esc(stText(s, e.nachher))}`}</span>${e.mit && e.mit.length ? `<span>${e.mit.length} weitere Bahnhöfe mitgedeckelt</span>` : ""}<span>Wer: ${esc(pname(e.wer || "chefin"))} (Übung)${e.warum ? ` · Warum: ${esc(e.warum)}` : ""}</span>${i === 0 ? `<button data-stz="${e.nr}">Rückgängig</button>` : ""}</div>`; }).join("") : `<p class="es-leer">Noch nichts eingestellt.</p>`);
    if (stK) { const s = L.find((x) => x.k === stK), zu = s.art === "sperre" || s.zu || s.prog === false, heute = stWert(s), v = stNeu != null ? stNeu : heute, folgen = zu ? [] : stFolgen(s, v), reg = stMehr ? s.reg : s.reg.slice(0, 3);
      const regler = zu ? `<p class="es-st-nein">${esc(s.prog === false && !s.zu && s.art !== "sperre" ? "Noch nicht programmiert: im Konzept vorgesehen." : s.reg[0] || "Dieser Wert wird hier nicht gestellt.")}</p>`
        : s.art === "zahl" ? `<div class="es-st-r"><button data-sv="-1" aria-label="weniger">−</button><b>${esc(v == null ? "—" : stText(s, v))}</b><button data-sv="1" aria-label="mehr">+</button></div>`
        : s.art === "stufe" || s.art === "wahl" ? `<div class="es-st-s">${s.opt.map((o, n) => `<button data-sw="${n}" aria-pressed="${String(v) === String(o.w)}">${s.art === "stufe" ? `<b>${esc(o.w)}</b>` : ""}${esc(o.n)}</button>`).join("") || `<p class="es-leer">Die Auswahl kommt aus den Daten des Tages (in der Übung nicht gelesen).</p>`}</div>`
        : s.art === "geste" && s.opt.length ? `<div class="es-st-s">${s.opt.map((o, n) => (o.zu ? `<button disabled title="Schloss: nie automatisch, auf keiner Stufe">${esc(o.n)} · Schloss</button>` : `<button data-sw="${n}" aria-pressed="${String(v) === String(o.w)}">${esc(o.n)}</button>`)).join("")}</div>`
        : s.art === "schalter" ? `<div class="es-st-s zwei"><button data-sw="an" aria-pressed="${v === true}">an</button><button data-sw="aus" aria-pressed="${v === false}">aus</button></div>` : "";
      const waehlen = s.art === "geste" && s.opt.length > 0, kann = !zu && (s.art === "geste" ? !waehlen || stNeu != null : v != null && v !== heute);
      return `<button class="es-zur" data-st="">← ${esc(stQ ? "Suche" : stG ? s.g : stOrt ? nm(stOrt) : s.g)}</button><b class="es-al-t">${esc(s.n)}</b>${s.unsicher ? `<p class="es-al-h">Der Name ist in den Unterlagen nicht belegt (nur der Code).</p>` : ""}
${s.rw.length > 1 && !zu ? `<div class="es-st-rolle" role="group" aria-label="Reichweite"><span>Reichweite</span>${s.rw.map((r) => `<button data-srw="${esc(r)}" aria-pressed="${(stRw || s.rw[0]) === r}">${esc(r)}</button>`).join("")}</div>` : ""}
${s.art === "geste" ? "" : `<p class="es-al-z"><span>Heute im Motor<b>${esc(stText(s, heute))}</b></span><span>Startwert<b>${esc(s.s == null ? "—" : stText(s, s.s))}</b></span></p>`}${regler}
${stNein ? `<p class="es-st-nein">Der Motor lehnt ab: ${esc(stNein)}</p>` : ""}${(zu ? s.reg.slice(1, stMehr ? 99 : 3) : reg).map((r) => `<p class="es-al-h">${esc(r)}</p>`).join("")}${s.reg.length > 3 ? `<button data-smehr>${stMehr ? "Weniger Regeln" : `Alle ${s.reg.length} Regeln`}</button>` : ""}
${s.wirkt.length ? `<p class="es-al-h">Wirkt auf: ${esc(s.wirkt.map(nm).join(", "))} (angenommen, nicht gemessen).</p>` : ""}${folgen.length ? `<p class="es-al-h">Folge im Motor: ${esc(folgen.map((x) => x.n.replace(/^Soll · /, "")).join(", "))} ${folgen.length > 1 ? "werden" : "wird"} mitgedeckelt.</p>` : ""}${s.ein.length ? `<p class="es-al-h">Eingaben: ${esc(s.ein.join(", "))}</p>` : ""}
<p class="es-al-h">${s.fen ? `In der App: ${esc(s.fen)}. ` : ""}${s.wer.length ? `Stellen darf: ${esc(s.wer.map(pname).join(", "))}. ` : ""}${s.prog === "teil" ? "Zum Teil programmiert. " : ""}${s.sch ? `Hinter dem Schalter ${esc(s.sch)}. ` : ""}</p><p class="es-al-h">Im Motor: ${esc(s.code || "—")}${s.inv.length ? ` · Inventar ${esc(s.inv.join(" · "))}` : ""}</p>
${zu ? "" : `<label class="es-suche"><span>${s.netz ? "Grund (nötig, 3 bis 300 Zeichen)" : "Warum? (für den Verlauf)"}</span><input type="text" id="es-st-w" maxlength="300" autocomplete="off"></label><button data-sd>${s.netz ? "Simulieren im Bild" : "Durchspielen im Bild"}${stGespielt ? " ✓" : ""}</button><button class="es-haupt" data-ss ${kann ? "" : "disabled"}>${s.art === "geste" ? "Ausführen (Übung)" : s.netz ? "Übernehmen" : "Speichern"}</button>${stHat(s) && Object.prototype.hasOwnProperty.call(MOTOR.w, stKey(s)) ? `<button data-sr>Zurück auf den Startwert</button>` : ""}`}${s.el ? `<button data-innen="${esc(s.el)}">Schema dieses Elements</button>` : ""}`; }
    if (stOrt && !stT && !stG && stFuer(stOrt).length <= 40) { const l = stFuer(stOrt), h = stHierher(stOrt); return `<button class="es-zur" data-sg="">← Alle Einstellungen</button><b class="es-al-t">${esc(nm(stOrt))}</b>${l.length ? `<span class="es-lab">Hier gestellt · ${l.length}</span>${l.map(zeile).join("")}` : `<p class="es-leer">An diesem Element gibt es keine eigene Einstellung.</p>`}${h.length ? `<span class="es-lab">Wirkt hierher · ${h.length}</span>${h.map(zeile).join("")}` : ""}`; }
    const such = `<label class="es-suche"><span>Suchen</span><input type="search" id="es-st-q" value="${esc(stQ)}" placeholder="in ${stBasis().length} Einstellungen und Gesten" autocomplete="off"></label><div id="es-st-l">${stListe()}</div>`;
    if (stG) return `<button class="es-zur" data-sg="${esc(stT || "")}" data-sebene="t">← ${esc(stT || "Alle Einstellungen")}</button><b class="es-al-t">${esc(stG)} · ${stBasis().filter((s) => s.g === stG && s.t === stT).length}</b>${such}`;
    if (stT) return `<button class="es-zur" data-sg="">← Alle Einstellungen</button><b class="es-al-t">${esc(stT)} · ${stBasis().filter((s) => s.t === stT).length}</b>${such}`;
    if (stOrt) return `<button class="es-zur" data-sg="">← Alle Einstellungen</button><b class="es-al-t">${esc(nm(stOrt))} · ${stBasis().length}</b>${stHierher(stOrt).length ? `<p class="es-al-h">Dazu wirken ${stHierher(stOrt).length} Einstellungen anderer Orte hierher.</p>` : ""}${such}`;
    return `${rolle}<p class="es-al-h">Im Bild: klicke einen Bahnhof, eine Abteilung oder den Zwilling. Du siehst, was dort gestellt wird.</p><p class="es-al-z"><span><b>${L.length}</b> Einstellungen und Gesten</span><span><b>${geaendert(L)}</b> von dir geändert</span><span>Übungswelt: was du stellst, gilt hier im Bild und im Verlauf. In der App schreibt derselbe Griff in den Motor.</span></p>${such}<button data-sverlauf><i class="es-p blau"></i>Verlauf<small>${MOTOR.v.length}</small></button>`;
  }
  function stListe() {
    const L = stellKatalog(), q = stQ.trim().toLowerCase(), geaendert = (l) => l.filter(stHat).length;
    const punkt = (s) => (s.art === "sperre" || s.zu ? "" : s.prog === false ? "" : stHat(s) ? "gold" : s.art === "geste" ? "blau" : "mint");
    const zeile = (s) => `<button data-st="${esc(s.k)}"><i class="es-p ${punkt(s)}"></i>${esc(s.n)}<small>${esc(s.art === "sperre" || s.zu ? "Schloss" : s.prog === false ? "Konzept" : s.art === "geste" ? "Geste" : stText(s, stWert(s, s.k)))}</small></button>`;
    const B = stBasis(), pool = stG ? B.filter((s) => s.g === stG && s.t === stT) : stT ? B.filter((s) => s.t === stT) : B;
    if (q.length >= 2) { const l = pool.filter((s) => `${s.n} ${s.g} ${s.k}`.toLowerCase().includes(q)); return l.length ? `<p class="es-leer">${l.length} Treffer${l.length > 60 ? " · die ersten 60" : ""}</p>${l.slice(0, 60).map(zeile).join("")}` : `<p class="es-leer">Keine Einstellung mit „${esc(stQ)}“.</p>`; }
    if (stG) return pool.map(zeile).join("");
    const zeig = (name, l, attr) => { const n = geaendert(l), zu = l.every((s) => s.art === "sperre" || s.zu); return `<button ${attr}><i class="es-p ${zu ? "" : n ? "gold" : "mint"}"></i>${esc(name)}<small>${l.length}${n ? ` · ${n} geändert` : zu ? " · Schloss" : ""}</small></button>`; };
    if (stT) return [...new Set(pool.map((s) => s.g))].map((g) => zeig(g, pool.filter((s) => s.g === g), `data-sg="${esc(g)}"`)).join("");
    const themen = [...new Set(B.map((s) => s.t))].map((t) => zeig(t, B.filter((s) => s.t === t), `data-sthema="${esc(t)}"`)).join("");
    if (stOrt || stAlle) return (stOrt ? "" : `<button data-salle>← Zurück zu den Fragen</button>`) + themen;
    // l'entrée simple : une question, pas 1270 réglages
    const FRAGEN = [["Wie selbstständig soll er arbeiten?", null, "5 Stufen"], ["Ein Ziel (Soll) ändern", "Soll"], ["Eine Frist ändern", "Fristen"], ["Wer macht was, wer vertritt wen?", "Profile und Vertretung"], ["Wer bekommt welche Meldung?", "Verteilung"], ["Einen Ablauf einstellen", "Netz und Abläufe"], ["Etwas ein- oder ausschalten", "Schalter"]];
    return `<p class="es-leer">Was willst du tun?</p>` + FRAGEN.map(([f, t, k]) => (t ? `<button data-sthema="${esc(t)}"><i class="es-p mint"></i>${esc(f)}<small>${B.filter((s) => s.t === t).length}</small></button>` : `<button data-bw="selbst"><i class="es-p gold"></i>${esc(f)}<small>${k}</small></button>`)).join("") + `<p class="es-leer">Oder tippe im Bild auf ein Gebäude: du siehst nur seine Einstellungen.</p><button data-salle><i class="es-p"></i>Alle Einstellungen nach Thema<small>${B.length}</small></button>`;
  }
  const stBasis = () => (stOrt ? stellKatalog().filter((s) => s.ort.includes(stOrt) || s.el === stOrt) : stellKatalog());
  function stKlick(d) {
    const L = stellKatalog(), s = stK ? L.find((x) => x.k === stK) : null, neinAlt = stNein; stNein = "";
    if (d.sthema !== undefined) { stT = d.sthema || null; stG = null; stK = null; stQ = ""; stBild(null); }
    else if (d.sg !== undefined) { if (d.sebene === "t") { stG = null; } else if (d.sg === "") { stT = null; stG = null; stOrt = null; } else stG = d.sg; stK = null; stNeu = null; stVerlauf = false; stQ = ""; stBild(null); }
    else if (d.srolle) { stRolle = d.srolle; }
    else if (d.srw && s) { stRw = d.srw; stNeu = null; stBild(s); }
    else if (d.smehr !== undefined) { stMehr = !stMehr; }
    else if (d.sverlauf !== undefined) { stVerlauf = true; stK = null; stBild(null); }
    else if (d.stz) { stZurueck(+d.stz); stNeu = null; stBild(null); }
    else if (d.st !== undefined) { stK = d.st || null; stNeu = null; stMehr = false; stGespielt = false; const n = stK ? L.find((x) => x.k === stK) : null; stRw = n && n.rw.length > 1 ? n.rw[0] : null; stBild(n); }
    else if (d.sv && s) { const alt = stNeu != null ? stNeu : stWert(s), st = stSchritt(s), v = typeof alt === "number" ? Math.round((alt + +d.sv * st) * 100) / 100 : +d.sv > 0 ? (s.mx ? (s.min || 0) + st : s.min != null ? s.min : st) : (s.min != null ? s.min : 0); stNein = stPruefen(s, v); if (!stNein) stNeu = v; stGespielt = false; stBild(s); }
    else if (d.sw !== undefined && s) { const v = s.art === "schalter" ? d.sw === "an" : s.opt[+d.sw].w; stNein = stPruefen(s, v); if (!stNein) stNeu = v; stGespielt = false; stBild(s); }
    else if (d.sd !== undefined && s) { const w0 = UI.querySelector("#es-st-w"), grund = w0 ? w0.value : ""; stNein = s.art === "geste" ? stPruefen(s, null) : stNeu == null ? neinAlt : ""; stBild(s, "spiel"); if (!stNein) stGespielt = true; zeichneWahl(); const w1 = UI.querySelector("#es-st-w"); if (w1) w1.value = grund; return true; }
    else if (d.ss !== undefined && s) { const w = UI.querySelector("#es-st-w"), g = s.art === "geste"; stNein = stPruefen(s, g ? null : stNeu); if (!stNein && s.netz) { const t = String(w ? w.value : "").trim(); if (t.length < 3 || t.length > 300) stNein = "Ein Grund ist nötig: 3 bis 300 Zeichen."; else if (!stGespielt) stNein = "Erst simulieren, dann übernehmen."; }
      if (stNein) { const grund = w ? w.value : ""; zeichneWahl(); const w1 = UI.querySelector("#es-st-w"); if (w1) w1.value = grund; return true; }
      if (!stNein && (g || stNeu != null)) { stSpeichern(s, stNeu, w ? w.value : "", g); stBild(s, "gespeichert"); stNeu = null; stGespielt = false; } }
    else if (d.sr !== undefined && s) { stNein = stPruefen(s, s.s); if (!stNein) { const key = stKey(s), vorher = stWert(s); delete MOTOR.w[key]; MOTOR.v.unshift({ k: s.k, key, n: s.n, rw: key === s.k ? null : stRw, vorher, nachher: key === s.k ? s.s : null, warum: "Zurück auf den Startwert", wer: stRolle, mit: [], nr: (MOTOR.v[0] ? MOTOR.v[0].nr : 0) + 1 }); motorMerken(); stNeu = null; stBild(s, "gespeichert"); } }
    else return false;
    zeichneWahl(); return true;
  }
  function stOeffnen(id) { blickwinkel("einstellen"); stT = null; stG = null; stK = null; stNeu = null; stVerlauf = false; stQ = ""; stOrt = id; fokus([id, "zw.tuerme"]); zeichneWahl(); }

  // ---------- Läuft allein : tous les Abläufe en circulation, selon le degré d'autonomie réglé sur le dessin ----------
  // Les 5 niveaux, les 10 Bereiche, le verrou Lohn et les deux clés Autopilot viennent du relevé (ZS_STELL : selbst.*, autopilot.*).
  // Règle lue dans l'app : « ab Stufe 4 handelt ein Bereich selbst, bei 3 bereitet er vor und wartet auf ein Ja, bis 2 schlägt er vor ».
  // Les dossiers qui roulent sont des exemples (erfunden) : un par Ablauf, sur ses vraies étapes, ses vraies Abteilungen et ses vrais délais.
  let SELBST = null, slG = null, slZ = [], slLauf = true, slOrt = null, slAbl = null, slNeu = null, slNein = "", slTakt = 1, slSig = "", slUhr = 0;
  const slZahl = { allein: 0, du: 0 };
  const SL_WORT = ["", "meldet nur", "schlägt vor", "fragt dich", "macht selbst", "lernt dazu"];
  const SL_MODUS = ["", "informiert dich", "schlägt vor", "wartet auf dein Ja", "macht es selbst", "macht es selbst und lernt"];
  const slS = (k) => stellKatalog().find((x) => x.k === k);
  const slNum = (k) => { const s = slS(k), v = s ? stWert(s, s.k) : null; return typeof v === "number" ? v : null; };
  const slGlobal = () => slNum("selbst.global") || 4;
  const slStufe = () => slNum("selbst.bereich.ablaeufe") || slGlobal();
  const slAn = (k) => { const s = slS(k), v = s ? stWert(s, s.k) : null; return v === true || v === "an"; };
  const slSchluessel = () => slAn("autopilot.meister") && slAn("autopilot.domaene.netz");
  const slBereiche = () => stellKatalog().filter((s) => /^selbst\.bereich\./.test(s.k));
  const slName = (a) => { const i = schichtInfo(`abl.${a.id}`); return (i && i.name) || a.id; };
  const slPunkt = (id) => { const p = P.get(id); if (!p) return null; return id === "zw.tuerme" ? { x: p.x, y: p.y - 40 } : { x: p.x, y: p.y }; };
  function slStart() {
    if (!slG) { slG = el("g", { id: "e2-selbst" }); SVG.insertBefore(slG, SVG.querySelector("#e2-zustand")); }
    slG.innerHTML = `<g id="e2-sl-netz"></g><g id="e2-sl-weg"></g><g id="e2-sl-zug"></g><g id="e2-sl-ber"></g><g id="e2-sl-skala"></g>`;
    const netz = slG.querySelector("#e2-sl-netz"), zg = slG.querySelector("#e2-sl-zug"), kanten = new Map();
    slZ = A.ablaeufe().map((a, n) => { const halte = a.schritte.map((s) => { const p = abtVon(s.f); return p && hat(p) ? { id: `prof.${p}`, lohn: p === "lohn", frist: s.frist, nr: s.nr } : { id: null, frist: s.frist, nr: s.nr }; });
      let vor = "zw.tuerme"; halte.forEach((h) => { if (!h.id) return; if (h.id !== vor) { const k = [vor, h.id].sort().join("|"); kanten.set(k, (kanten.get(k) || 0) + 1); } vor = h.id; });
      const c = el("circle", { r: 5, class: "e2-sl-z", "data-zug": n, tabindex: 0, role: "button", "aria-label": `Dossier · ${slName(a)}`, opacity: 0 }, zg);
      return { n, a, halte, c, i: -1, ph: "pause", t: n * 0.45, von: null, x: 0, y: 0, lauf: 0 }; });
    kanten.forEach((z, k) => { const [a, b] = k.split("|").map(slPunkt); if (!a || !b) return; el("path", { d: slBogen(a, b), fill: "none", stroke: "#7FE3FF", "stroke-opacity": Math.min(0.5, 0.1 + z * 0.035).toFixed(2), "stroke-width": Math.min(4, 0.8 + z * 0.22).toFixed(1) }, netz); });
    slZahl.allein = 0; slZahl.du = 0; slSig = ""; slSkala(); SELBST = slTick;
  }
  function slStopp() { SELBST = null; if (slG) slG.textContent = ""; slZ = []; slNeu = null; slNein = ""; slOrt = null; slAbl = null; }
  const slBogen = (a, b) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 - 46).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  const slAuf = (a, b, t) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 46, u = 1 - t; return { x: u * u * a.x + 2 * u * t * mx + t * t * b.x, y: u * u * a.y + 2 * u * t * my + t * t * b.y }; };
  function slWeiter(z) { z.i += 1; while (z.i < z.halte.length && !z.halte[z.i].id) z.i += 1; if (z.i >= z.halte.length) { z.ph = "ende"; z.t = 1.6; return; } const ziel = slPunkt(z.halte[z.i].id); if (z.von && Math.abs(z.von.x - ziel.x) < 1 && Math.abs(z.von.y - ziel.y) < 1) return slAnkunft(z); z.ph = "fahrt"; z.t = 0; }
  function slAnkunft(z) { const h = z.halte[z.i]; z.von = slPunkt(h.id); z.x = z.von.x; z.y = z.von.y; if (h.lohn) { z.ph = "lohn"; z.t = 3; } else if (slStufe() >= 4) { z.ph = "halt"; z.t = 0.9; slZahl.allein += 1; } else z.ph = "wartet"; }
  function slJa(z) { if (!z || z.ph !== "wartet") return; slZahl.du += 1; z.ph = "halt"; z.t = 0.35; z.ja = true; }
  function slTick(dt) {
    if (!slZ.length) return; const d = slLauf ? dt * slTakt : 0, L = slStufe(), key = slSchluessel(), reihe = {};
    slZ.forEach((z) => {
      if (z.ph === "pause") { z.t -= d; if (z.t <= 0) { z.lauf += 1; z.i = -1; z.von = slPunkt("zw.tuerme"); z.ja = false; slWeiter(z); } }
      else if (z.ph === "fahrt") { z.t += d / 2.4; const p = slAuf(z.von, slPunkt(z.halte[z.i].id), Math.min(1, z.t)); z.x = p.x; z.y = p.y; if (z.t >= 1) slAnkunft(z); }
      else if (z.ph === "halt" || z.ph === "lohn") { z.t -= d; if (z.t <= 0) { z.ja = false; slWeiter(z); } }
      else if (z.ph === "wartet") { if (L >= 4) { z.ph = "halt"; z.t = 0.6; slZahl.allein += 1; } }
      else if (z.ph === "ende") { z.t -= d; if (z.t <= 0) { z.ph = "pause"; z.t = 2.5; } }
      let x = z.x, y = z.y; const c = z.c, wahl = slAbl === z.a.id;
      if (z.ph === "wartet" || z.ph === "lohn") { const id = z.halte[z.i].id, k = (reihe[id] = (reihe[id] || 0) + 1) - 1; x += 24 + (k % 5) * 11; y += -6 + Math.floor(k / 5) * 11; }
      c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("opacity", z.ph === "pause" ? 0 : z.ph === "ende" ? Math.max(0, z.t / 1.6).toFixed(2) : 1);
      const art = z.ph === "wartet" ? "w" : z.ph === "lohn" ? "l" : z.ph === "halt" ? (z.ja ? "j" : key ? "s" : "g") : "f"; if (c.dataset.art !== art) c.dataset.art = art; c.setAttribute("r", wahl ? 8.5 : art === "f" ? 5.2 : 5.8); c.classList.toggle("wahl", wahl);
    });
    slUhr += dt; if (slUhr > 0.5) { slUhr = 0; slStand(); }
  }
  // l'état écrit sous chaque Abteilung + les compteurs du panneau (texte seulement : les boutons ne bougent pas)
  function slStand() {
    const L = slStufe(), key = slSchluessel(), K = {}, w = {}; let warten = 0; slZ.forEach((z) => { if (z.ph === "wartet") { const id = z.halte[z.i].id; w[id] = (w[id] || 0) + 1; warten += 1; } });
    new Set(slZ.flatMap((z) => z.halte.map((h) => h.id).filter(Boolean))).forEach((id) => { K[id] = id === "prof.lohn" ? ["Lohn · bleibt bei dir", "kommt"] : w[id] ? [`${w[id]} ${w[id] === 1 ? "wartet" : "warten"} auf ${L === 3 ? "dein Ja" : "dich"}`, "jetzt"] : L >= 4 ? [key ? "läuft allein" : "liefe allein · Autopilot aus", key ? "gold" : "kommt"] : ["frei", "ok"]; });
    const sig = JSON.stringify(K); if (sig !== slSig) { slSig = sig; zustandZeigen(K); }
    const set = (id, v) => { const e = UI && UI.querySelector(id); if (e && e.textContent !== String(v)) e.textContent = v; }; set("#es-sl-a", slZahl.allein); set("#es-sl-w", warten); set("#es-sl-d", slZahl.du);
  }
  // la jauge des 5 niveaux sur la tour, les deux clés, et les 10 Bereiche + Lohn au pied du dessin : on règle ici, sur le dessin
  function slSkala() {
    if (!slG) return; const g = slG.querySelector("#e2-sl-skala"), gb = slG.querySelector("#e2-sl-ber"); if (!g) return;
    const S = slS("selbst.global"), G = slGlobal(), neuG = slNeu && slNeu.k === "selbst.global" ? slNeu.v : null, x0 = TURM.x - 196, y0 = 100, key = slSchluessel(); let h = "";
    h += `<rect x="${x0}" y="${y0}" width="392" height="${neuG != null || (slNeu && /^autopilot/.test(slNeu.k)) ? 162 : 124}" rx="14" filter="url(#e2-schatten)" fill="url(#e2-kartenglas)" stroke="#9FEAFF" stroke-opacity=".55" stroke-width="1.2"/><text x="${x0 + 16}" y="${y0 + 22}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="#9FB6C6">DER ZWILLING · WIE SELBSTSTÄNDIG · ÜBERALL</text>`;
    for (let n = 1; n <= 5; n += 1) { const an = n <= G, neu = neuG != null && n <= neuG, x = x0 + 16 + (n - 1) * 73; h += `<g class="e2n e2-sl-k" data-sl="g:${n}" tabindex="0" role="button" aria-pressed="${n === G}" aria-label="Stufe ${n} · ${esc(S.opt[n - 1].n)}"><rect x="${x}" y="${y0 + 32}" width="67" height="46" rx="8" fill="${neuG != null ? (neu ? "#FFB547" : "#10222E") : an ? "#7FE3FF" : "#10222E"}" fill-opacity="${neuG != null ? (neu ? 0.9 : 1) : an ? 0.28 + n * 0.13 : 1}" stroke="${n === (neuG != null ? neuG : G) ? "#FFFFFF" : "#9FEAFF"}" stroke-opacity="${n === (neuG != null ? neuG : G) ? 1 : 0.35}" stroke-width="${n === (neuG != null ? neuG : G) ? 2 : 1}"${n === 5 ? ` stroke-dasharray="4 3"` : ""}/><text x="${x + 33.5}" y="${y0 + 51}" text-anchor="middle" font-size="16" font-weight="800" fill="${(neuG != null ? neu : an) ? "#06141D" : "#9FB6C6"}">${n}</text><text x="${x + 33.5}" y="${y0 + 70}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${(neuG != null ? neu : an) ? "#06141D" : "#9FB6C6"}">${SL_WORT[n]}</text></g>`; }
    h += `<text x="${x0 + 16}" y="${y0 + 98}" font-size="12.5" font-weight="700" fill="#F2F7FA">${esc(kurz(`Stufe ${neuG != null ? neuG : G} · ${S.opt[(neuG != null ? neuG : G) - 1].n}`, 54))}</text><text x="${x0 + 16}" y="${y0 + 115}" font-size="11.5" fill="${neuG != null ? "#FFD9A0" : "#9FB6C6"}">${neuG != null ? "noch nicht gespeichert" : "Tippe eine Stufe an, um sie zu stellen."}</text>`;
    // les deux clés Autopilot : petits interrupteurs
    [["autopilot.meister", "Autopilot"], ["autopilot.domaene.netz", "Autopilot · Netz"]].forEach(([k, t], n) => { const s = slS(k); if (!s) return; const an = slNeu && slNeu.k === k ? slNeu.v : slAn(k), neu = slNeu && slNeu.k === k, x = x0 + 404, y = y0 + 8 + n * 50;
      h += `<g class="e2n e2-sl-k" data-sl="s:${k}" tabindex="0" role="switch" aria-checked="${an}" aria-label="${esc(t)} (Schlüssel)"><rect x="${x}" y="${y}" width="176" height="42" rx="11" fill="url(#e2-kartenglas)" stroke="${neu ? "#FFB547" : "#9FEAFF"}" stroke-opacity=".5"/><rect x="${x + 10}" y="${y + 11}" width="38" height="20" rx="10" fill="${an ? (neu ? "#FFB547" : "#FFD27A") : "#22343F"}"/><circle cx="${x + (an ? 38 : 20)}" cy="${y + 21}" r="7.5" fill="#F2F7FA"/><text x="${x + 56}" y="${y + 19}" font-size="12" font-weight="700" fill="#F2F7FA">${esc(t)}</text><text x="${x + 56}" y="${y + 33}" font-size="10.5" fill="#9FB6C6">${an ? "an · darf allein handeln" : "aus · nichts läuft allein"}${neu ? " · neu" : ""}</text></g>`; });
    if (slNeu) { const s = slS(slNeu.k), ob = /^selbst\.global|^autopilot/.test(slNeu.k), x = ob ? x0 + 14 : 398, y = ob ? y0 + 122 : 836; h += `<g class="e2n e2-sl-k" data-sl="ja" tabindex="0" role="button" aria-label="Ja, so einstellen"><rect x="${x}" y="${y}" width="222" height="32" rx="16" fill="#FFD27A"/><text x="${x + 111}" y="${y + 21}" text-anchor="middle" font-size="13.5" font-weight="800" fill="#06141D">Ja, so einstellen</text></g><g class="e2n e2-sl-k" data-sl="nein" tabindex="0" role="button" aria-label="Abbrechen"><rect x="${x + 232}" y="${y}" width="132" height="32" rx="16" fill="#10222E" stroke="#9FEAFF" stroke-opacity=".5"/><text x="${x + 298}" y="${y + 21}" text-anchor="middle" font-size="13" font-weight="700" fill="#F2F7FA">Abbrechen</text></g>${ob ? "" : `<text x="${x + 376}" y="${y + 21}" font-size="12.5" font-weight="700" fill="#FFD9A0">${esc(kurz(`${s.n} → ${stText(s, slNeu.v)}`, 60))}</text>`}`; }
    if (slNein) h += `<g><rect x="${x0}" y="${y0 + (slNeu ? 170 : 132)}" width="${Math.min(640, 28 + breite(slNein, 12.5))}" height="28" rx="14" fill="#2A1216" stroke="#FF5A4E" stroke-opacity=".8"/><text x="${x0 + 14}" y="${y0 + (slNeu ? 170 : 132) + 18.5}" font-size="12.5" font-weight="700" fill="#FFB0A8">${esc(kurz(slNein, 86))}</text></g>`;
    g.innerHTML = h;
    // les Bereiche : une rangée au pied du dessin
    const B = slBereiche(), bw0 = 128, by0 = 878, bx0 = 398; let hb = `<text x="${bx0}" y="${by0 - 10}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="#9FB6C6">FÜR EINEN BEREICH ANDERS · tippe eine Stufe an, noch einmal = wie überall</text>`;
    B.forEach((s, n) => { const x = bx0 + (n % 6) * (bw0 + 6), by = by0 + Math.floor(n / 6) * 60, eig = slNum(s.k), neu = slNeu && slNeu.k === s.k ? slNeu.v : undefined, zeig = neu !== undefined ? (typeof neu === "number" ? neu : null) : eig, wert = zeig || G, kb = s.k.split(".")[2];
      hb += `<g data-e2b="${kb}"><rect x="${x}" y="${by}" width="${bw0}" height="54" rx="11" fill="url(#e2-kartenglas)" stroke="${neu !== undefined ? "#FFB547" : kb === "ablaeufe" ? "#FFD27A" : "#9FEAFF"}" stroke-opacity="${kb === "ablaeufe" || neu !== undefined ? 0.8 : 0.35}"/><text x="${x + 9}" y="${by + 16}" font-size="11.5" font-weight="700" fill="#F2F7FA">${esc(kurz(s.n, 19))}</text>`;
      for (let k = 1; k <= 5; k += 1) hb += `<g class="e2n e2-sl-k" data-sl="b:${kb}:${k}" tabindex="0" role="button" aria-pressed="${zeig === k}" aria-label="${esc(s.n)} · Stufe ${k}"><rect x="${x + 8 + (k - 1) * 23}" y="${by + 22}" width="20" height="16" rx="4" fill="${k <= wert ? (neu !== undefined ? "#FFB547" : "#7FE3FF") : "#10222E"}" fill-opacity="${k <= wert ? (zeig ? 0.9 : 0.3) : 1}" stroke="#9FEAFF" stroke-opacity="${k === wert ? 0.9 : 0.25}"${k === 5 ? ` stroke-dasharray="3 2"` : ""}/><text x="${x + 18 + (k - 1) * 23}" y="${by + 34}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${k <= wert && zeig ? "#06141D" : "#9FB6C6"}">${k}</text></g>`;
      hb += `<text x="${x + 9}" y="${by + 49}" font-size="10.5" fill="${zeig ? "#F2F7FA" : "#8FA6BC"}">${zeig ? `eigene Stufe ${zeig}` : `wie überall · ${G}`}</text></g>`; });
    { const n = B.length, x = bx0 + (n % 6) * (bw0 + 6), by = by0 + Math.floor(n / 6) * 60 - 5; hb += `<g aria-label="Lohn: Stufe 1, bleibt immer bei dir"><title>Lohn bleibt immer bei dir: kein Regler</title><rect x="${x}" y="${by + 5}" width="${bw0}" height="54" rx="11" fill="#0D1820" stroke="#7D8590" stroke-opacity=".6"/><text x="${x + 10}" y="${by + 18}" font-size="11.5" font-weight="700" fill="#8FA0AE">Lohn</text><path d="M${x + 12} ${by + 34}v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#8FA0AE" stroke-width="1.8"/><rect x="${x + 9}" y="${by + 33}" width="16" height="11" rx="2.5" fill="#8FA0AE"/><text x="${x + 32}" y="${by + 42}" font-size="10.5" font-weight="700" fill="#8FA0AE">Stufe 1</text><text x="${x + 10}" y="${by + 57}" font-size="10.5" fill="#8FA0AE">bleibt bei dir</text></g>`; }
    gb.innerHTML = hb;
  }
  function slSetzen(code) {
    const [art, k, n] = code.split(":"); slNein = ""; stRw = null;
    if (art === "ja") { if (slNeu) { const s = slS(slNeu.k), nein = stPruefen(s, slNeu.v); if (nein) slNein = nein; else { stSpeichern(s, slNeu.v, "Im Bild gestellt"); slNeu = null; } } }
    else if (art === "nein") slNeu = null;
    else { const key = art === "g" ? "selbst.global" : art === "b" ? `selbst.bereich.${k}` : code.slice(2), s = slS(key); if (!s) return; const alt = stWert(s, s.k); let v;
      if (art === "s") v = !(alt === true || alt === "an"); else { v = +(art === "g" ? k : n); if (art === "b" && alt === v) v = "Wie überall"; }
      const nein = stPruefen(s, v); if (nein) { slNein = nein; slNeu = null; } else slNeu = v === alt ? null : { k: key, v }; }
    slSkala(); slSig = ""; zeichneWahl();
  }
  function slWegZeigen() { const g = slG && slG.querySelector("#e2-sl-weg"); if (!g) return; g.textContent = ""; const z = slZ.find((x) => x.a.id === slAbl); if (!z) return fokus(slOrt ? [slOrt, "zw.tuerme"] : null); let vor = slPunkt("zw.tuerme"); const ids = ["zw.tuerme"]; z.halte.forEach((h) => { if (!h.id) return; const p = slPunkt(h.id); ids.push(h.id); if (Math.abs(p.x - vor.x) > 1) el("path", { d: slBogen(vor, p), fill: "none", stroke: "#FFFFFF", "stroke-width": 2.4, "stroke-opacity": 0.9, filter: "url(#e2-glut)" }, g); vor = p; }); fokus(ids); }
  function slPanel() {
    const L = slStufe(), key = slSchluessel(), eig = slNum("selbst.bereich.ablaeufe"), S = slS("selbst.global"); let karte = "";
    const zLeg = `<p class="es-sl-leg"><span><i data-art="f"></i>fährt</span><span><i data-art="${key ? "s" : "g"}"></i>${key ? "Zwilling macht es selbst" : "liefe allein · Autopilot aus"}</span><span><i data-art="w"></i>wartet auf dich</span><span><i data-art="l"></i>Lohn · außen</span></p>`;
    if (slAbl) { const z = slZ.find((x) => x.a.id === slAbl); if (z) { const wo = z.ph === "pause" ? "startet gleich neu" : z.ph === "ende" ? "angekommen" : z.ph === "fahrt" ? `fährt zu ${pname(z.halte[z.i].id.slice(5))}` : z.ph === "wartet" ? `wartet bei ${pname(z.halte[z.i].id.slice(5))}` : z.ph === "lohn" ? "bei Lohn · außerhalb des Zwillings" : `bei ${pname(z.halte[z.i].id.slice(5))}`;
      karte = `<div class="es-sl-b"><b>${esc(slName(z.a))}</b><p>Dossier Nr. ${z.lauf || 1} (erfunden) · ${esc(wo)}</p>${z.halte.map((h, n) => `<p class="es-sl-s${n === z.i && z.ph !== "pause" && z.ph !== "ende" ? " jetzt" : ""}">${h.nr}. ${h.id ? esc(pname(h.id.slice(5))) : "ohne Abteilung · kein Halt"} <small>${h.frist} ${h.frist === 1 ? "Werktag" : "Werktage"}${h.lohn ? " · Lohn bleibt bei dir" : ""}</small></p>`).join("")}</div>${z.ph === "wartet" ? `<button class="es-haupt" data-slja="${z.n}">Ja · diesen Schritt freigeben</button>` : ""}<div class="es-st-s zwei"><button data-abl="${esc(z.a.id)}">Schritt für Schritt</button><button data-innen="abl.${esc(z.a.id)}">Schema</button></div><button data-slzu>← Alle Abläufe</button>`; } }
    else if (slOrt) { const p = slOrt.slice(5), lohn = p === "lohn", durch = slZ.filter((z) => z.halte.some((h) => h.id === slOrt)), w = slZ.filter((z) => z.ph === "wartet" && z.halte[z.i].id === slOrt);
      karte = `<div class="es-sl-b"><b>${esc(pname(p))}</b><p>${lohn ? "Lohn bleibt immer bei dir: der Zwilling zeigt nur, dass ein Dossier dort liegt. Nichts wird hier gespielt." : `Hier ${SL_MODUS[L]} der Zwilling (Stufe ${L}). ${durch.length} von ${slZ.length} Abläufen halten hier.`}</p></div>${lohn ? "" : w.length ? `<p class="es-leer">${w.length} ${w.length === 1 ? "wartet" : "warten"} · jedes Ja einzeln</p>${w.slice(0, 8).map((z) => `<button data-slja="${z.n}"><i class="es-p gold"></i>Ja · ${esc(slName(z.a))}<small>Schritt ${z.halte[z.i].nr}</small></button>`).join("")}` : `<p class="es-leer">Nichts wartet hier.</p>`}<p class="es-leer">Abläufe, die hier halten</p>${durch.map((z) => `<button data-slabl="${esc(z.a.id)}"><i class="es-p"></i>${esc(slName(z.a))}<small>${z.halte.length}</small></button>`).join("")}${lohn ? "" : `<div class="es-st-s zwei"><button data-innen="${esc(slOrt)}">Schema</button><button data-stellort="${esc(slOrt)}">Einstellen · ${stFuer(slOrt).length}</button></div>`}<button data-slzu>← Zurück</button>`; }
    else karte = `<button data-slnext><i class="es-p gold"></i>Nächstes wartendes Dossier zeigen</button><button data-sthema="Selbstständigkeit" data-slmehr><i class="es-p mint"></i>Mehr: je Zeile, Grenzen, Autopilot<small>${stellKatalog().filter((s) => s.t === "Selbstständigkeit").length}</small></button><p class="es-leer">Tippe auf eine Abteilung oder auf einen Punkt: du siehst, was dort läuft und was wartet.</p>`;
    return `<div class="es-sl"><div class="es-sl-z"><span><b id="es-sl-a">${slZahl.allein}</b>Schritte ${key ? "allein" : "ohne dich (Übung)"}</span><span><b id="es-sl-w">0</b>warten auf dich</span><span><b id="es-sl-d">${slZahl.du}</b>von dir freigegeben</span></div>
<div class="es-st-s zwei"><button data-slp aria-pressed="${!slLauf}">${slLauf ? "Anhalten" : "Weiter"}</button><button data-slt>Tempo ×${slTakt}</button></div>
<div class="es-sl-g" role="group" aria-label="Stufe überall">${[1, 2, 3, 4, 5].map((n) => `<button data-slg="g:${n}" aria-pressed="${n === slGlobal()}"${slNeu && slNeu.k === "selbst.global" && slNeu.v === n ? ` class="neu"` : ""} title="${SL_WORT[n]}">${n}</button>`).join("")}</div>${slNeu ? `<button class="es-haupt" data-slg="ja">Ja, so einstellen · ${esc(kurz(stText(slS(slNeu.k), slNeu.v), 34))}</button><button data-slg="nein">Abbrechen</button>` : ""}${slNein ? `<p class="es-st-nein">${esc(slNein)}</p>` : ""}<div class="es-sl-b"><b>Stufe ${L} · der Zwilling ${SL_MODUS[L]}</b><p>${esc(S.opt[L - 1].n)}.${eig ? " Eigene Stufe für „Abläufe & Netz“." : " Wie überall."} ${L >= 4 ? (key ? "Die Dossiers fahren von Abteilung zu Abteilung, ohne auf dich zu warten." : "Die Übung zeigt, wie es liefe. In der App läuft erst etwas allein, wenn die zwei Schlüssel „Autopilot“ und „Autopilot · Netz“ an sind.") : L === 3 ? "Der Zwilling bereitet jeden Schritt vor und wartet auf dein Ja." : "Die Schritte bleiben bei den Menschen: die Dossiers stauen sich, bis jemand handelt."}</p></div>${zLeg}${karte}
<p class="es-leer">Übung: ein Dossier je Ablauf (erfunden), auf den echten Schritten, Abteilungen und Fristen. Was heute in der App ausgeführt wurde: nicht gelesen.</p></div>`;
  }
  function slKlick(d) {
    if (d.slg) { slSetzen(d.slg); slStand(); return true; }
    if (d.slp !== undefined) slLauf = !slLauf; else if (d.slt !== undefined) slTakt = slTakt === 1 ? 3 : 1;
    else if (d.slja !== undefined) slJa(slZ[+d.slja]);
    else if (d.slabl) { slAbl = d.slabl; slWegZeigen(); }
    else if (d.slzu !== undefined) { if (slAbl) slAbl = null; else slOrt = null; slWegZeigen(); }
    else if (d.slnext !== undefined) { const z = slZ.find((x) => x.ph === "wartet"); if (z) { slAbl = z.a.id; slWegZeigen(); } else slNein = ""; }
    else if (d.slmehr !== undefined) { blickwinkel("einstellen"); stAlle = true; stT = "Selbstständigkeit"; stG = null; stK = null; stOrt = null; zeichneWahl(); return true; }
    else return false;
    slStand(); zeichneWahl(); slStand(); return true;
  }

  function zeichneWahl() {
    if (!UI) return; const ev = A.stadt().konzept.ereignisse, K = A.ketten(), B = BW[bw], k = A.kette();
    const name = (id) => { const i = schichtInfo(id); return (i && i.name) || id; };
    const liste = bw === "stoerung" ? ev.map((x) => `<button data-ev="${esc(x.id)}"><i class="es-p blau"></i>${esc(x.t)}</button>`).join("")
      : bw === "ablauf" ? A.ablaeufe().map((a) => `<button data-abl="${esc(a.id)}"><i class="es-p"></i>${esc(name(`abl.${a.id}`))}<small>${a.schritte.length}</small></button>`).join("")
      : bw === "zwilling" ? K.map((x) => `<button data-kette="${esc(x.code)}"><i class="es-p gold"></i>${esc(name(`kette.${x.code}`).replace(/^Kette · /, ""))}<small>${x.schritte.length}</small></button>`).join("")
      : bw === "mein" ? [...NORD, ...SUED].map(([p]) => (p === "lohn" ? `<button disabled><i class="es-p"></i>${esc(pname(p))}<small>ohne Link</small></button>` : `<button data-prof="${esc(p)}"><i class="es-p" style="background:var(--abt-${p},#9AA7BC)"></i>${esc(pname(p))}<small>${((A.stadt().profile[p] || {}).ziele || []).length} Ziele</small></button>`)).join("")
      : bw === "signale" ? A.signale().map((sg, n) => `<button data-sig="${n}"><i class="es-p ${sg.stand === "zugeordnet" ? "blau" : ""}"></i>${esc(name(`sig.${sg.typ}`))}${sg.stand === "zugeordnet" ? "" : `<small>${esc(sg.stand === "paie" ? "Lohn" : "offen")}</small>`}</button>`).join("")
      : bw === "szenario" ? (Z.SZENARIEN || []).map((x) => `<button data-szen2="${esc(x.id)}"><i class="es-p blau"></i>${esc(x.titel)}<small>${(x.schritte || []).length}</small></button>`).join("")
      : bw === "selbst" ? slPanel()
      : bw === "einstellen" ? stPanel()
      : bw === "alles" ? `<div id="es-al"></div>`
      : bw === "regelkreis" ? `<button class="es-haupt" data-rk>Störung auslösen</button>` + [["rk.ziel", "Ziel"], ["rk.vergleich", "Vergleich"], ["rk.hebel", "Hebel"], ["rk.stoerung", "Störung"], ["rk.vorsteuerung", "Vorsteuerung"], ["rk.lernen", "Lernen"], ["rk.alarm", "Alarm"]].map(([id, t]) => `<button data-innen="${id}"><i class="es-p"></i>${t}</button>`).join("")
      : `<button class="es-haupt" data-stunden>Abspielen: wie die Stunden fahren</button>` + [1, 2, 3, 4, 5, 6, 7].map((n) => { const g = A.glied(n), e = n === k.engpass; return `<button data-innen="g${n}"><i class="es-p ${n === 6 || !g.gemessen ? "" : e ? "rot" : "mint"}"></i>${n} · ${esc(g.label)}<small>${esc(std(g.stunden))}</small></button>`; }).join("");
    UI.innerHTML = `<div class="es-wahl" role="group" aria-label="${esc(B.titel)}"><span class="es-lab">Blickwinkel</span><b>${esc(B.titel)}</b><p>${esc(B.satz())}</p>
<div class="es-liste">${liste}</div></div>`;
    if (bw === "alles") allesPanel();
    if (bw === "einstellen") { const q = UI.querySelector("#es-st-q"); if (q) q.addEventListener("input", (e) => { stQ = e.target.value; const l = UI.querySelector("#es-st-l"); if (l) l.innerHTML = stListe(); }); }
    const tabs = RAHMEN.querySelector(".es-bw"); if (tabs) tabs.innerHTML = Object.entries(BW).map(([key, v]) => `<button data-bw="${key}" aria-pressed="${bw === key}">${v.t}</button>`).join("");
    const leg = RAHMEN.querySelector(".es-leg"); if (leg) leg.innerHTML = B.leg.map((s) => `<span><i class="${SYMBOL[s][0]}"></i>${SYMBOL[s][1]}</span>`).join("");
  }
  // le panneau « Alles » : domaines → familles → éléments, et une recherche dans tous les éléments
  const treffer = (l, q) => l.filter(([id, i]) => String(i.name || id).toLowerCase().includes(q));
  const elKnopf = ([id, i]) => (i.lohn ? `<button disabled data-lohn="${esc(id)}"><i class="es-p"></i>${esc(i.name || id)}</button>` : `<button data-innen="${esc(id)}"><i class="es-p ${i.zustand === "ok" ? "mint" : i.zustand === "eng" ? "rot" : i.zustand === "zb" ? "gold" : ""}"></i>${esc(i.name || id)}${i.programmiert === false ? `<small>Konzept</small>` : ""}</button>`);
  function allesListe() {
    const F = familien(), q = alSuche.trim().toLowerCase(), z = UI.querySelector("#es-al-l"); if (!z) return;
    if (alFam) { const l = q ? treffer(F[alFam] || [], q) : F[alFam] || []; z.innerHTML = l.length ? l.map(elKnopf).join("") : `<p class="es-leer">Kein Element mit „${esc(alSuche)}“.</p>`; return; }
    if (q.length >= 2) { const pool = alBer != null ? BEREICHE[alBer][2].flatMap((g) => F[g] || []) : Object.values(F).flat(), l = treffer(pool, q); z.innerHTML = l.length ? `<p class="es-leer">${l.length} Treffer${l.length > 60 ? " · die ersten 60" : ""}</p>` + l.slice(0, 60).map(elKnopf).join("") : `<p class="es-leer">Kein Element mit „${esc(alSuche)}“.</p>`; return; }
    if (alBer != null) { const [, f, fams] = BEREICHE[alBer]; z.innerHTML = fams.filter((g) => F[g]).map((g) => { const k = F[g].filter((x) => x[1].programmiert === false).length; return `<button data-fam2="${esc(g)}"><i class="es-p" style="background:${f}"></i>${esc(g)}<small>${F[g].length}${k ? ` · ${k} Konzept` : ""}</small></button>`; }).join(""); return; }
    z.innerHTML = BEREICHE.map(([nm, f, fams], n) => { const m = fams.filter((g) => F[g]).reduce((a, g) => a + F[g].length, 0); return m ? `<button data-bn="${n}"><i class="es-p" style="background:${f}"></i>${esc(nm)}<small>${m}</small></button>` : ""; }).join("");
  }
  function allesPanel() {
    const z = UI.querySelector("#es-al"); if (!z) return; const F = familien(); let kopf = "";
    if (alFam) kopf = `<button class="es-zur" data-fam2="">← ${esc(alBer != null ? BEREICHE[alBer][0] : "Alle Bereiche")}</button><b class="es-al-t">${esc(alFam)} · ${(F[alFam] || []).length}</b>`;
    else if (alBer != null) { const [nm, , fams] = BEREICHE[alBer], alle = fams.flatMap((g) => F[g] || []), k = alle.filter((x) => x[1].programmiert === false).length, Q = querRechnen(), aus = Q[alBer].reduce((a, v) => a + v, 0);
      kopf = `<button class="es-zur" data-bn="">← Alle Bereiche</button><b class="es-al-t">${esc(nm)}</b><p class="es-al-z"><span><b>${alle.length}</b> Elemente</span><span><b>${alle.length - k}</b> programmiert</span><span><b>${k}</b> Konzept</span><span><b>${aus}</b> Verbindungen zu anderen Bereichen</span></p><p class="es-al-h">Die Zahl auf einer Linie: so viele Verbindungen gibt es zwischen den zwei Bereichen. Ein Klick auf die Zahl zeigt sie einzeln.</p>`; }
    z.innerHTML = `${kopf}<label class="es-suche"><span>Suchen</span><input type="search" id="es-al-q" value="${esc(alSuche)}" placeholder="${alFam ? "in dieser Familie" : alBer != null ? "in diesem Bereich" : "in allen 1320 Elementen".replace("1320", String(Object.values(F).reduce((a, l) => a + l.length, 0)))}" autocomplete="off"></label><div id="es-al-l" class="es-al-l"></div>`;
    z.querySelector("#es-al-q").addEventListener("input", (e) => { alSuche = e.target.value; allesListe(); }); allesListe();
  }
  function zeichneSpiel() {
    if (!UI || !LAUF) return; const st = LAUF.schritte[lz], n = LAUF.schritte.length, wartet = st.ja && LAUF.ja[lz] === undefined, nein = st.jaVon != null && LAUF.ja[st.jaVon] === false;
    UI.innerHTML = `<div class="es-spiel" role="group" aria-label="${esc(LAUF.titel)}" aria-live="polite"><div class="es-kopf"><span class="es-lab">${esc(LAUF.titel)} · ${lz + 1} / ${n}</span><button data-sp="zu" aria-label="Schließen">×</button></div>
<div class="es-fort">${LAUF.schritte.map((s, i) => `<i class="${i < lz ? "war" : i === lz ? "ist" : ""}${s.ja ? " ja" : ""}"></i>`).join("")}</div>
<b>${esc(st.titel)}</b><p>${esc(nein && st.textNein ? st.textNein : st.text)}</p>${st.gestrichelt ? `<p class="es-ng">noch nicht programmiert</p>` : ""}
${st.alle && st.alle.length ? `<span class="es-lab">Beteiligt · ${st.alle.length}</span><div class="es-bet">${st.alle.map((id) => { const i = schichtInfo(id) || {}; return i.lohn ? `<button disabled data-lohn="${esc(id)}">${esc(i.name || id)}</button>` : `<button data-innen="${esc(id)}">${esc(i.name || id)}</button>`; }).join("")}</div>` : ""}
${st.ja && LAUF.ja[lz] === false ? `<p class="es-nein">Du hast Nein gesagt: der Zwilling führt diesen Schritt nicht aus.</p>` : ""}
${wartet ? `<p class="es-frage">Soll der Zwilling das ausführen?</p><div class="es-knoepfe"><button data-sp="nein">Nein</button><button data-sp="ja" class="haupt">Ja</button></div>`
      : `<div class="es-knoepfe"><button data-sp="zurueck" ${lz === 0 ? "disabled" : ""}>Zurück</button><button data-sp="auto" aria-pressed="${auto}">${auto ? "Pause" : "Abspielen"}</button><button data-sp="weiter" class="haupt" ${lz === n - 1 ? "disabled" : ""}>Weiter</button></div>`}</div>`;
  }

  // ---------- « Alles » : tous les éléments du Zwilling, rangés par famille dans huit domaines ----------
  const BEREICHE = [
    ["Kette und Zeit", "#3FE0B0", ["Kette der Stunde", "Bahnhof-Instrumente", "Lücke", "Zeit", "Zeitfenster", "Rückblick", "Nächste 28 Tage", "Zeitregler", "Vier Geschwindigkeiten", "Montag", "Geld"]],
    ["Regelung", "#FFD27A", ["Regelkreis", "Regelkreis · Kette", "Regler", "Ziele", "Hebel", "Fristen", "Selbstständigkeit", "Leitstand", "Blicke", "Und wenn?", "Querwirkungen"]],
    ["Der Zwilling handelt", "#FFB547", ["Handlungsketten", "Kettenschritte", "Hände", "Starter", "Umsetzung", "Umsetzungsschritte", "Schutz", "Audit", "Schalter"]],
    ["Abläufe und Aufgaben", "#7CC0FF", ["Abläufe", "Etappen", "Aufgaben", "Funktionen", "Phasen", "Vorgänge", "LN-Schritte", "Weichen", "Eskalation"]],
    ["Störungen und Signale", "#FF8A80", ["Störungen", "Ereignisse", "Signale", "Ausnahmen", "Optionen", "Blockaden", "Bedingungen"]],
    ["Menschen und Profile", "#B9A6FF", ["Profile", "Vertretung", "Verteilung", "Bereiche", "Organe", "Assistenten", "Fähigkeiten"]],
    ["App und Netz", "#9FEAFF", ["Module", "Verhalten", "Katalog", "Netz", "Netz-Zentrale", "Anschlüsse", "Wechselwirkungen", "Zwilling"]],
    ["Orte und Korrekturen", "#F2A33A", ["Baustellen", "Terrain", "Korrekturen"]],
  ];
  // « Alles » sur le dessin : d'abord seulement les domaines autour du Zwilling ; on en choisit un, ses liens réels vers les autres
  // apparaissent (comptés dans bezug() des couches) ; ses familles puis ses éléments se lisent dans le panneau. Rien d'autre à l'écran.
  const AL_ORT = [[250, 360 + OY - 130], [560, 280 + OY - 130], [1290, 310 + OY - 130], [1410, 545 + OY - 130], [1250, 790 + OY - 130], [900, 860 + OY - 130], [520, 820 + OY - 130], [235, 620 + OY - 130], [760, 610 + OY - 130]];
  let alBer = null, alFam = null, alSuche = "", QUER = null, PAAR = null, BER_VON = null;
  function allesBild() {
    const F = familien(), tx = TURM.x, ty = TURM.y; let wege = "", knot = "";
    BEREICHE.forEach(([nm, f, fams], n) => { const da = fams.filter((g) => F[g]); if (!da.length || !AL_ORT[n]) return; const [x, y] = AL_ORT[n], summe = da.reduce((a, g) => a + F[g].length, 0), d = `M${tx} ${ty}Q${(tx + x) / 2} ${(ty + y) / 2 + (y < ty ? -28 : 28)} ${x} ${y}`;
      P.set(`ber.${n}`, { x, y });
      wege += `<g data-al="${n}"><path d="${d}" fill="none" stroke="#071620" stroke-opacity=".85" stroke-width="12"/><path d="${d}" fill="none" stroke="${f}" stroke-opacity=".3" stroke-width="8" filter="url(#e2-weich)"/><path class="e2-al-weg" d="${d}" fill="none" stroke="${f}" stroke-width="2.2"/></g>`;
      const t2 = `${summe} Elemente · ${da.length} ${da.length === 1 ? "Familie" : "Familien"}`, w = 46 + Math.max(breite(nm, 15), breite(t2, 12)), kx = x - w / 2, ky = y - 34 - 46;
      knot += `<g class="e2n e2-ber" data-al="${n}" data-bn="${n}" tabindex="0" role="button" aria-label="${esc(nm)}: ${esc(t2)}"><ellipse cx="${x}" cy="${y}" rx="36" ry="18" fill="none" stroke="${f}" stroke-opacity=".22" stroke-width="1.5"/><ellipse class="e2-ber-ring" cx="${x}" cy="${y}" rx="24" ry="12" fill="${f}" fill-opacity=".12" stroke="${f}" stroke-opacity=".55" stroke-width="1.5"/>
<line x1="${x}" y1="${y - 8}" x2="${x}" y2="${ky + 46}" stroke="${f}" stroke-opacity=".75" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="9" fill="#0A1B27" stroke="${f}" stroke-width="3.4" filter="url(#e2-glut)"/>
<rect class="e2-karte" x="${kx}" y="${ky}" width="${w}" height="46" rx="11" filter="url(#e2-schatten)" fill="url(#e2-kartenglas)" stroke="${f}" stroke-opacity=".6" stroke-width="1.2"/><rect x="${kx + 7}" y="${ky + 12}" width="22" height="22" rx="6" fill="${f}"/><text x="${kx + 18}" y="${ky + 28}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#06141D">${n + 1}</text>
<text x="${kx + 37}" y="${ky + 20}" font-size="15" font-weight="800" fill="#FFFFFF">${esc(nm)}</text><text x="${kx + 37}" y="${ky + 36}" font-size="12" font-weight="600" fill="#9FB6C6">${esc(t2)}</text></g>`; });
    return `<g class="e2-al"><rect width="${W}" height="${H}" fill="#05131C" fill-opacity=".58"/>${wege}<g id="e2-alquer"></g><g id="e2-alpuls"></g>${knot}</g>`;
  }
  let ALLES = null;
  function allesEinrichten() { const g = SVG.querySelector("#e2-alpuls"); if (!g) return; const W_ = [...SVG.querySelectorAll(".e2-al-weg")].map((p) => [p, p.getTotalLength(), el("circle", { r: 4, fill: "#FFFFFF", filter: "url(#e2-glut)" }, g)]);
    ALLES = (t) => { if (!SVG.classList.contains("bw-alles")) return; W_.forEach(([p, L, c], i) => { const q = p.getPointAtLength((((t * 0.22 + i * 0.13) % 1)) * L); c.setAttribute("cx", q.x); c.setAttribute("cy", q.y); }); }; ALLES(0); }
  // les liens réels entre domaines : pour chaque élément, ses bezug() ; compté une seule fois, à la première demande
  function querRechnen() { if (QUER) return QUER; const F = familien(); BER_VON = new Map(); BEREICHE.forEach(([, , fams], n) => fams.forEach((g) => (F[g] || []).forEach(([id]) => BER_VON.set(id, n))));
    PAAR = BEREICHE.map(() => BEREICHE.map(() => new Map())); const setz = (n, m, a, b) => { const M = PAAR[n][m]; if (!M.has(a)) M.set(a, new Set()); M.get(a).add(b); };
    BER_VON.forEach((n, id) => bezugVon(id).forEach((x) => { const m = BER_VON.get(x); if (m != null && m !== n) { setz(n, m, id, x); setz(m, n, x, id); } }));   // chaque lien compte une fois, dans les deux sens de lecture
    QUER = PAAR.map((z) => z.map((M) => { let k = 0; M.forEach((S2) => { k += S2.size; }); return k; })); return QUER; }
  // les liens entre deux domaines, un par un : chaque élément du premier domaine avec ce qu'il touche dans le second
  function querListe(n, m) { querRechnen(); const gr = [...PAAR[n][m]].map(([a, S2]) => [(schichtInfo(a) || {}).name || a, [...S2].map((b) => [b, schichtInfo(b) || {}])]).sort((x, y) => y[1].length - x[1].length);
    liste(`${BEREICHE[n][0]} ↔ ${BEREICHE[m][0]} · Verbindungen`, gr.map(([g, l]) => [`${g} → ${BEREICHE[m][0]}`, l])); }
  function alWahl(n) {
    alBer = n; alFam = null; alSuche = ""; const q = SVG.querySelector("#e2-alquer"); q.textContent = ""; SVG.querySelectorAll("[data-al]").forEach((g) => g.classList.toggle("aus", n != null && +g.dataset.al !== n));
    if (n != null) { const Q = querRechnen(), a = P.get(`ber.${n}`), f = BEREICHE[n][1], sum = Q[n].slice(), max = Math.max(1, ...sum);
      sum.forEach((v, m) => { if (!v || m === n) return; const b = P.get(`ber.${m}`); if (!b) return; const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.16, my = (a.y + b.y) / 2 - (b.x - a.x) * 0.16, d = `M${a.x} ${a.y}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}`, br = 1.6 + 7 * (v / max);
        el("path", { d, fill: "none", stroke: f, "stroke-opacity": 0.28, "stroke-width": br + 6, filter: "url(#e2-weich)" }, q); el("path", { d, class: "e2-i-linie", fill: "none", stroke: f, "stroke-width": br.toFixed(1), "stroke-dasharray": "10 8", "stroke-linecap": "round" }, q);
        const lx = (a.x + 2 * mx + b.x) / 4, ly = (a.y + 2 * my + b.y) / 4, t = String(v), w = 18 + breite(t, 13), gg = el("g", { class: "e2n e2-quer", "data-qa": n, "data-qb": m, tabindex: 0, role: "button", "aria-label": `${BEREICHE[n][0]} und ${BEREICHE[m][0]}: ${v} Verbindungen zeigen` }, q); el("rect", { class: "e2-karte", x: lx - w / 2, y: ly - 12, width: w, height: 24, rx: 12, fill: "#081721", stroke: f, "stroke-width": 1.4 }, gg); const tt = el("text", { x: lx, y: ly + 4.5, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#FFFFFF" }, gg); tt.textContent = t;
        const zg = SVG.querySelector(`.e2-ber[data-al="${m}"]`); if (zg) zg.classList.remove("aus"); }); }
    zeichneWahl();
  }
  let FAM = null;
  function familien() { if (FAM) return FAM; FAM = {}; const ids = new Set([...(Z.PLATZ ? Z.PLATZ.keys() : [])]); ids.forEach((id) => { const i = schichtInfo(id); if (!i) return; const g = i.gruppe || "Weitere"; (FAM[g] = FAM[g] || []).push([id, i]); });
    Object.values(FAM).forEach((l) => l.sort((a, b) => String(a[1].name || a[0]).localeCompare(String(b[1].name || b[0]), "de"))); const bekannt = new Set(BEREICHE.flatMap((b) => b[2])), rest = Object.keys(FAM).filter((g) => !bekannt.has(g)); if (rest.length && !BEREICHE.some((b) => b[0] === "Weitere")) BEREICHE.push(["Weitere", "#8FA6BC", rest]); return FAM; }
  // une liste complète (une famille, un domaine, ou tous les liens d'un élément) : chaque ligne ouvre le schéma de l'élément
  function liste(titel, gruppen, zurueck) {
    innenZu(); clearTimeout(timer); const n = gruppen.reduce((a, g) => a + g[1].length, 0);
    INNEN = document.createElement("div"); INNEN.className = "e2-innen e2-liste"; INNEN.setAttribute("role", "dialog"); INNEN.setAttribute("aria-label", titel);
    INNEN.innerHTML = `<div class="e2-i-kopf">${zurueck ? `<button data-innen="${esc(zurueck)}">← Zurück</button>` : `<button data-innen-zu>← Zurück</button>`}<b>${esc(titel)} · ${n}</b></div><div class="e2-l-rolle">${gruppen.map(([g, l]) => `<h4>${esc(g)} · ${l.length}</h4><div class="e2-l-gitter">${l.map(([id, i]) => (i.lohn ? `<button disabled data-lohn="${esc(id)}"><i class="es-p"></i>${esc(i.name || id)}</button>` : `<button data-innen="${esc(id)}" title="${esc(String(i.satz || "").slice(0, 180))}"><i class="es-p ${i.zustand === "ok" ? "mint" : i.zustand === "eng" ? "rot" : i.zustand === "zb" ? "gold" : ""}"></i>${esc(i.name || id)}${i.programmiert === false ? `<small>Konzept</small>` : ""}</button>`)).join("")}</div>`).join("")}</div>`;
    RAHMEN.appendChild(INNEN); const b = INNEN.querySelector(".e2-i-kopf button"); if (b) b.focus({ preventScroll: true });
  }
  const alleLinks = (id) => { const GR = {}; bezugVon(id).forEach((x) => { const ix = schichtInfo(x); if (!ix) return; const g = ix.gruppe || String(ix.art || "Weitere").split(" · ")[0]; (GR[g] = GR[g] || []).push([x, ix]); }); return Object.entries(GR).sort((a, b) => b[1].length - a[1].length); };

  // ---------- le schéma d'un élément : le bâtiment au centre, ses liens réels autour ----------
  const bezugVon = (id) => { const s = new Set(); for (const sch of Z.SCHICHTEN) if (sch.bezug) { try { (sch.bezug(id, CTX) || []).forEach((x) => s.add(x)); } catch (e) { /* */ } } s.delete(id); return [...s]; };
  const kurz = (t, n) => (String(t).length > n ? `${String(t).slice(0, n - 1)}…` : String(t));
  function innenZu() { if (INNEN) { INNEN.remove(); INNEN = null; } }
  // régler sur le schéma du bâtiment : les premiers réglages simples de l'élément, avec − / + ; le moteur de l'exercice vérifie, garde, et le schéma dit ce qui suit
  let isFuer = null, isNein = "", isOk = "";
  const isListe = (id) => stFuer(id).filter((s) => !s.netz && s.prog !== false && !s.zu && (s.art === "zahl" || s.art === "schalter" || (s.art === "stufe" && typeof stWert(s, s.k) === "number"))).slice(0, 4);
  function innenStell(id) {
    if (isFuer !== id) { isFuer = id; isNein = ""; isOk = ""; } const l = isListe(id); if (!l.length) return "";
    return `<div class="e2-i-stell" role="group" aria-label="Hier einstellen"><span class="e2-i-st-t">Hier einstellen</span>${l.map((s) => { const v = stWert(s, s.k), an = v === true || v === "an";
      return `<div class="e2-i-st${stHat(s) ? " neu" : ""}"><span>${esc(kurz(s.n, 44))}</span><div>${s.art === "schalter" ? `<button data-is="${esc(s.k)}" data-iv="um" data-von="${esc(id)}" role="switch" aria-checked="${an}">${an ? "an" : "aus"} · umschalten</button>` : `<button data-is="${esc(s.k)}" data-iv="-1" data-von="${esc(id)}" aria-label="${esc(s.n)}: weniger">−</button><b>${esc(stText(s, v))}</b><button data-is="${esc(s.k)}" data-iv="1" data-von="${esc(id)}" aria-label="${esc(s.n)}: mehr">+</button>`}</div></div>`; }).join("")}${isNein ? `<p class="es-st-nein">${esc(isNein)}</p>` : ""}${isOk ? `<p class="e2-i-ok">${esc(isOk)} <button data-isz data-von="${esc(id)}">Rückgängig</button></p>` : ""}</div>`;
  }
  function innenSetzen(k, iv, id) {
    const s = stellKatalog().find((x) => x.k === k); if (!s) return; stRw = null; isNein = ""; isOk = ""; const alt = stWert(s, s.k), st = stSchritt(s);
    const v = s.art === "schalter" ? !(alt === true || alt === "an") : typeof alt === "number" ? Math.round((alt + +iv * st) * 100) / 100 : s.min != null ? s.min : st;
    if (s.art === "stufe" && (v < (s.min || 1) || v > (s.max || 5))) isNein = `Erlaubt ist Stufe ${s.min || 1} bis ${s.max || 5}.`; else isNein = stPruefen(s, v);
    if (!isNein) { const folgen = stFolgen(s, v), nm = (x) => (schichtInfo(x) || {}).name || x; stSpeichern(s, v, "Im Schema gestellt"); stBild(s, "gespeichert");
      isOk = `Gespeichert im Motor der Übung: ${s.n} → ${stText(s, v)}.${s.wirkt.length ? ` Wirkt auf: ${s.wirkt.map(nm).join(", ")}.` : ""}${folgen.length ? ` Mitgezogen: ${folgen.map((x) => x.n).join(", ")}.` : ""}`; }
    innen(id);
  }
  function innen(id, nur) {
    if (!RAHMEN || !id) return; clearTimeout(timer); auto = false; innenZu();
    const i = schichtInfo(id) || { name: id, art: "" }, rel = bezugVon(id), GR = {};
    rel.forEach((x) => { const ix = schichtInfo(x); if (!ix) return; const g = ix.gruppe || String(ix.art || "Weitere").split(" · ")[0]; (GR[g] = GR[g] || []).push([x, ix]); });
    const gruppen = nur && GR[nur] ? [[nur, GR[nur].slice(0, 14)], [`${nur} `, GR[nur].slice(14, 28)]].filter((g) => g[1].length) : Object.entries(GR).sort((a, b) => b[1].length - a[1].length).slice(0, 8), p = /^prof\.(.+)$/.exec(id), farbe = p ? `var(--abt-${p[1]},#9AA7BC)` : /^g\d$/.test(id) ? "#3FE0B0" : /^rk\./.test(id) ? "#FFD27A" : "#9FEAFF";
    const VW = 1200, VH = 700, cx = 600, cy = 400, a = 62, b = 31, h = 190; let fen = "";
    for (let r = 0; r < 12; r += 1) for (let c = 0; c < 4; c += 1) { const ky = cy - 22 - r * 13.6, t = 0.1 + c * 0.22; if (hash(r, c, id.length + 3) < 0.6) fen += `<path d="M${(cx - a + t * a).toFixed(1)} ${(ky + t * b).toFixed(1)}l9.5 4.75v-8l-9.5 -4.75z" fill="#FFE9BE" fill-opacity="${(0.5 + hash(r, c, 8) * 0.5).toFixed(2)}"/>`; if (hash(r, c, id.length + 11) < 0.5) fen += `<path d="M${(cx + t * a).toFixed(1)} ${(ky + b - t * b).toFixed(1)}l9.5 -4.75v-8l-9.5 4.75z" fill="#EAF8FF" fill-opacity="${(0.3 + hash(r, c, 9) * 0.45).toFixed(2)}"/>`; }
    let aussen = "";
    gruppen.forEach(([gname, liste], gi) => { const links = gi % 2 === 0, reihe = Math.floor(gi / 2), x0 = links ? 28 : VW - 28 - 300, y0 = nur ? 84 : 96 + reihe * 116, zeigen = nur ? liste : [], ax = links ? x0 + 300 : x0, ay = y0 + 14, bx = cx + (links ? -a - 6 : a + 6), by = cy - 40 - (1.5 - reihe) * 34;
      const d = `M${bx} ${by}C${(bx + ax) / 2} ${by} ${(bx + ax) / 2} ${ay} ${ax} ${ay}`;
      aussen += `<path d="${d}" fill="none" stroke="${farbe}" stroke-opacity=".28" stroke-width="5" filter="url(#e2-weich)"/><path class="e2-i-linie" d="${d}" fill="none" stroke="${farbe}" stroke-opacity=".85" stroke-width="1.6" stroke-dasharray="4 7"/><circle cx="${ax}" cy="${ay}" r="4.5" fill="${farbe}"/>
${nur ? `<text x="${x0 + (links ? 0 : 300)}" y="${y0 - 8}" text-anchor="${links ? "start" : "end"}" font-size="12" font-weight="700" letter-spacing="1.4" fill="#9FB6C6">${esc(kurz(gname, 30).toUpperCase())}${gi ? "" : ` · ${GR[nur].length}`}</text>` : ""}`;
      zeigen.forEach(([x, ix], n) => { const y = y0 + n * 36, f = ix.lohn ? "#7D8590" : ix.zustand === "ok" ? "#3DDC97" : ix.zustand === "eng" ? "#FF5A4E" : ix.zustand === "zb" ? "#FFB547" : ix.programmiert === false ? "#8FA6BC" : "#CFE3EE";
        aussen += `<g ${ix.lohn ? `class="e2n lohn" aria-disabled="true"` : `class="zs-lab e2n" data-k="${esc(x)}" tabindex="0" role="button" aria-label="${esc(ix.name || x)}"`}><rect class="e2-karte" x="${x0}" y="${y}" width="300" height="30" rx="9" fill="#0B1B27" fill-opacity=".96" stroke="${f}" stroke-opacity=".45" stroke-width="1.1"${ix.programmiert === false ? ` stroke-dasharray="4 3"` : ""}/><circle cx="${x0 + 15}" cy="${y + 15}" r="4.2" fill="${f}"/><text x="${x0 + 28}" y="${y + 19.5}" font-size="13" font-weight="600" fill="${ix.lohn ? "#8FA0AE" : "#F2F7FA"}">${esc(kurz(ix.name || x, 36))}</text></g>`; });
      if (liste.length > zeigen.length) aussen += `<g class="e2n e2-mehr" data-gruppe="${esc(gname)}" data-von="${esc(id)}" tabindex="0" role="button" aria-label="${esc(gname)}: ${liste.length} zeigen"><rect class="e2-karte" x="${x0}" y="${y0 - 2}" width="300" height="34" rx="10" filter="url(#e2-schatten)" fill="url(#e2-kartenglas)" stroke="${farbe}" stroke-opacity=".5" stroke-width="1.2"/><text x="${x0 + 16}" y="${y0 + 20}" font-size="14" font-weight="700" fill="#F2F7FA">${esc(kurz(gname, 26))}</text><text x="${x0 + 284}" y="${y0 + 20}" text-anchor="end" font-size="13" font-weight="800" fill="${farbe}">${liste.length}  ›</text></g>`; });
    if (nur && GR[nur].length > 28) aussen += `<text x="${VW - 28}" y="${VH - 14}" text-anchor="end" font-size="12" fill="#8FA6BC">+ ${GR[nur].length - 28} weitere · im Fenster der App</text>`;
    const zeilen = []; { const w = String(i.satz || "").split(" "); let z = ""; w.forEach((x) => { if ((z + " " + x).length > 62) { zeilen.push(z); z = x; } else z = z ? `${z} ${x}` : x; }); if (z) zeilen.push(z); }
    const fakt = (i.fakten || []).slice(0, 2).map(([k2, v]) => `${k2}: ${v}`);
    INNEN = document.createElement("div"); INNEN.className = "e2-innen"; INNEN.setAttribute("role", "dialog"); INNEN.setAttribute("aria-label", i.name || id);
    INNEN.innerHTML = `<div class="e2-i-kopf">${nur ? `<button data-innen="${esc(id)}">← Zurück zu „${esc(kurz(i.name || id, 26))}“</button>` : `<button data-innen-zu>← Zurück zur Stadt</button>`}${rel.length ? `<button data-links="${esc(id)}">Alle ${rel.length} Verbindungen</button>` : ""}${stFuer(id).length ? `<button data-stellort="${esc(id)}">Einstellen · ${stFuer(id).length}</button>` : ""}<button data-geste="warum" data-von="${esc(id)}">Warum?</button><button data-geste="undwenn" data-von="${esc(id)}">Und wenn?</button><button data-geste="verlauf" data-von="${esc(id)}">Verlauf</button><button class="es-haupt" data-k="${esc(id)}">Fenster der App</button></div>${nur ? "" : innenStell(id)}
<svg class="e2-i-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${esc(i.name || id)} und seine Verbindungen">${aussen}
<ellipse cx="${cx}" cy="${cy + 4}" rx="150" ry="75" fill="${farbe}" fill-opacity=".08"/><ellipse cx="${cx}" cy="${cy + 4}" rx="104" ry="52" fill="none" stroke="${farbe}" stroke-opacity=".4" stroke-width="1.5"/><ellipse class="e2-i-ring" cx="${cx}" cy="${cy + 4}" rx="126" ry="63" fill="none" stroke="${farbe}" stroke-opacity=".25" stroke-width="1.5"/>
<path d="M${cx - a} ${cy}L${cx} ${cy + b}V${cy + b - h}L${cx - a} ${cy - h}z" fill="#1E3A4E"/><path d="M${cx} ${cy + b}L${cx + a} ${cy}V${cy - h}L${cx} ${cy + b - h}z" fill="#14293A"/><path d="M${cx - a} ${cy - h}L${cx} ${cy - b - h}L${cx + a} ${cy - h}L${cx} ${cy + b - h}z" fill="#2F5870"/>${fen}
<path d="M${cx - a} ${cy - h}L${cx} ${cy + b - h}L${cx + a} ${cy - h}L${cx} ${cy - b - h}z" fill="${farbe}" fill-opacity=".85"/><path d="M${cx - a} ${cy - h}L${cx} ${cy + b - h}L${cx + a} ${cy - h}" fill="none" stroke="${farbe}" stroke-width="2.4" filter="url(#e2-glut)"/>
<text x="${cx}" y="${cy + 78}" text-anchor="middle" font-size="12" font-weight="700" letter-spacing="1.6" fill="#9FB6C6">${esc(kurz(String(i.art || "").toUpperCase(), 60))}</text>
<text x="${cx}" y="${cy + 108}" text-anchor="middle" font-size="26" font-weight="800" fill="#FFFFFF">${esc(kurz(i.name || id, 40))}</text>
${zeilen.slice(0, 4).map((z, n) => `<text x="${cx}" y="${cy + 136 + n * 20}" text-anchor="middle" font-size="14" fill="#C9DAE4">${esc(n === 3 && zeilen.length > 4 ? `${z} …` : z)}</text>`).join("")}
${fakt.map((z, n) => `<text x="${cx}" y="${cy + 136 + Math.min(4, zeilen.length) * 20 + 14 + n * 18}" text-anchor="middle" font-size="12" fill="#8FA6BC">${esc(kurz(z, 96))}</text>`).join("")}
${gruppen.length ? "" : `<text x="${cx}" y="120" text-anchor="middle" font-size="14" fill="#8FA6BC">Für dieses Element sind hier keine weiteren Verbindungen hinterlegt.</text>`}</svg>`;
    RAHMEN.appendChild(INNEN); schweben(INNEN); const zu = INNEN.querySelector(".e2-i-kopf button"); if (zu) zu.focus({ preventScroll: true });
  }

  // bascule : le dessin 2D (défaut) ↔ la ville entière en 3D
  function ganzeStadt(ganz) {
    const rahmen = document.querySelector(".zw-buehne"); if (ganz) { if (LAUF) { LAUF = null; clearTimeout(timer); fxLeeren(); } fokus(null); zustandZeigen(null); innenZu(); }
    if (!ganz && Z.rundgangAus) Z.rundgangAus();
    if (Z.gebaut()) Z.essenz(!ganz); if (rahmen) rahmen.dataset.essenz = ganz ? "0" : "1";
    if (ganz) { Z.zoom(1); if (Z.rundgang) Z.rundgang(); if (UI) UI.innerHTML = `<button class="es-zurueck" data-essenzAn>Zurück zum einfachen Bild</button>`; const b = UI && UI.querySelector("button"); if (b) b.addEventListener("click", (e) => { e.stopPropagation(); ganzeStadt(false); }); }
    else zeichneWahl();
    window.dispatchEvent(new Event("resize"));
  }
  // le dessin s'installe dans la scène dès que les données sont là (avec ou sans WebGL)
  function einrichten(ctx) {
    A = ctx.A; CTX = ctx; const b = document.querySelector("#zs-buehne"); if (!b) return void setTimeout(() => einrichten(ctx), 60); if (b.querySelector(".e2-rahmen")) return;
    RAHMEN = document.createElement("div"); RAHMEN.className = "e2-rahmen"; RAHMEN.innerHTML = `<div class="e2-bild"><div class="e2-blatt"><canvas class="e2-stadt" aria-hidden="true"></canvas></div></div><div class="es-bw" role="group" aria-label="Blickwinkel"></div><div class="es-leg" aria-label="Zeichen"></div>`;
    SVG = el("svg", { class: "e2-svg", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMid slice", role: "group", "aria-label": "Der Zwilling als Stadt: die Kette der Stunde mit 7 Halten, 12 Abteilungen, der Zwilling und Baustelle B" }, RAHMEN.querySelector(".e2-blatt"));
    b.appendChild(RAHMEN); stadtMalen(RAHMEN.querySelector("canvas")); zeichnen(); oberflaeche(); requestAnimationFrame(schleife);
  }

  Z.ganzeStadt = ganzeStadt;   // la ville 3D n'est plus proposée dans la maquette ; le banc y accède encore par ici
  Z.schicht({
    name: "essenz",
    plaetze(ctx) { A = ctx.A; setTimeout(() => einrichten(ctx), 0); },
    bauen(ctx) { ctx.gruppe.userData.essenz = true; ctx.gruppe.name = "essenz"; setTimeout(() => einrichten(ctx), 0); },
    info() { return null; },   // les vrais ids : les couches kern / kette répondent
  });
})();
