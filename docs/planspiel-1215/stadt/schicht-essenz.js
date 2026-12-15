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
  const NS = "http://www.w3.org/2000/svg", W = 1600, H = 740, AB = 125;
  // la ligne principale : trois tronçons dans les directions isométriques (pente ± 1/2)
  const haupt = (x) => (x <= 370 ? 445 - (x + 30) / 2 : x <= 1010 ? 245 + (x - 370) / 2 : 565 - (x - 1010) / 2);
  const GX = [130, 290, 530, 690, 850, 1170, 1370];
  const NORD = [["chefin", 205], ["projektmanager", 450], ["verwaltung", 610], ["qm", 770], ["lnb", 1175], ["lohn", 1335]];
  const SUED = [["einsatzleiter", 210], ["unterkunft", 450], ["fahrgemeinschaft", 610], ["material", 770], ["fuhrpark", 1090], ["master", 1250]];
  const X_W = 50, X_O = 1560, TURM = { x: 1010, y: 318, h: 172 }, BAU = { x: 1452, y: 588 };
  const HAUPT_P = [[-40, haupt(-40)], [370, 245], [1010, 565], [1640, haupt(1640)]];
  const RING_P = [[X_W, haupt(X_W) - AB], [370, 245 - AB], [1010, 565 - AB], [X_O, haupt(X_O) - AB], [X_O, haupt(X_O) + AB], [1010, 565 + AB], [370, 245 + AB], [X_W, haupt(X_W) + AB]];
  const STICH = [[[1010, 565 - AB], [TURM.x, TURM.y]], [[1340, haupt(1340) + AB], [BAU.x, BAU.y]]];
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
    const bg = g.createRadialGradient(820, 360, 80, 820, 360, 980); bg.addColorStop(0, "#143042"); bg.addColorStop(0.55, "#0E2433"); bg.addColorStop(1, "#081823"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const a = 30, b = 15, mitte = [[560, 250, 150], [1240, 300, 170], [820, 560, 150], [300, 520, 120], [1440, 520, 110], [980, 120, 130]];
    const poly = (pts, f) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = f; g.fill(); };
    const Z_ = []; for (let i = -34; i <= 34; i += 1) for (let j = -34; j <= 34; j += 1) { const cx = 800 + (i - j) * a, cy = 372 + (i + j) * b; if (cx < -50 || cx > W + 50 || cy < -30 || cy > H + 100) continue; Z_.push([i, j, cx, cy]); }
    Z_.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    for (const [i, j, cx, cy] of Z_) {
      const fluss = i === 5 || i === 6, d = abstand(cx, cy), r1 = hash(i, j), r2 = hash(i, j, 1), r3 = hash(i, j, 2);
      if (fluss) { poly([[cx - a, cy], [cx, cy - b], [cx + a, cy], [cx, cy + b]], "#0A2A3D"); if (r1 < 0.5) { g.strokeStyle = "rgba(120,190,215,.10)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 12 + r2 * 10, cy - 2 + r3 * 6); g.lineTo(cx + 2 + r2 * 10, cy - 9 + r3 * 6); g.stroke(); } continue; }
      if (d < 21) { poly([[cx - a, cy], [cx, cy - b], [cx + a, cy], [cx, cy + b]], "rgba(6,18,27,.55)"); continue; }
      if (i === 4 || i === 7 || r1 < 0.07) {   // quai du fleuve et petits parcs : des arbres
        poly([[cx - a * 0.8, cy], [cx, cy - b * 0.8], [cx + a * 0.8, cy], [cx, cy + b * 0.8]], "#10303A");
        for (let t = 0; t < 4; t += 1) { const tx = cx + (hash(i, j, 5 + t) - 0.5) * 30, ty = cy + (hash(i, j, 9 + t) - 0.5) * 12; g.fillStyle = "#0F2F33"; g.beginPath(); g.ellipse(tx, ty, 5, 2.5, 0, 0, 7); g.fill(); g.fillStyle = t % 2 ? "#1F5A55" : "#27695F"; g.beginPath(); g.arc(tx, ty - 5, 4.6, 0, 7); g.fill(); g.fillStyle = "rgba(150,230,205,.18)"; g.beginPath(); g.arc(tx - 1.4, ty - 6.4, 2, 0, 7); g.fill(); }
        continue; }
      let dicht = 0; mitte.forEach(([mx, my, s]) => { dicht = Math.max(dicht, Math.exp(-((cx - mx) ** 2 + ((cy - my) * 1.6) ** 2) / (2 * s * s))); });
      let h = 7 + r1 * 16 + dicht * (18 + r2 * 62); if (d < 62) h = Math.min(h, 10 + r2 * 9); if (Math.hypot(cx - TURM.x, cy - TURM.y) < 96 || Math.hypot(cx - BAU.x, cy - BAU.y - 26) < 70) h = Math.min(h, 9);
      const fa = a * (0.66 + r3 * 0.16), fb = fa / 2, hell = 0.86 + r2 * 0.3; const ton = (r, gg, bb) => `rgb(${Math.round(r * hell)},${Math.round(gg * hell)},${Math.round(bb * hell)})`;
      g.fillStyle = "rgba(4,12,19,.5)"; g.beginPath(); g.ellipse(cx + 5, cy + 3, fa * 1.05, fb * 1.05, 0, 0, 7); g.fill();
      const kasten = (x, y, wa, wb, hh) => { poly([[x - wa, y], [x, y + wb], [x, y + wb - hh], [x - wa, y - hh]], ton(30, 52, 69)); poly([[x, y + wb], [x + wa, y], [x + wa, y - hh], [x, y + wb - hh]], ton(20, 37, 51)); poly([[x - wa, y - hh], [x, y - wb - hh], [x + wa, y - hh], [x, y + wb - hh]], ton(48, 78, 98));
        g.strokeStyle = "rgba(160,215,235,.16)"; g.lineWidth = 1; g.beginPath(); g.moveTo(x - wa, y - hh); g.lineTo(x, y + wb - hh); g.lineTo(x + wa, y - hh); g.stroke(); };
      kasten(cx, cy, fa, fb, h);
      // fenêtres : quelques-unes allumées
      const anteil = 0.1 + dicht * 0.24;
      for (let k = 6; k < h - 3; k += 6.5) for (let u = 0; u < 4; u += 1) { const t = 0.16 + u * 0.23;
        [[cx - fa + t * fa, cy + t * fb - k, 0.5], [cx + t * fa, cy + fb - t * fb - k, -0.5]].forEach(([x, y, s], seite) => { const z = hash(i * 7 + u, j * 5 + Math.round(k), seite + 3);
          if (z < anteil) g.fillStyle = z < anteil * 0.14 ? "rgba(150,225,255,.85)" : `rgba(255,${205 + Math.round(z * 300) % 30},150,${0.55 + (z / anteil) * 0.4})`; else if (h > 26) g.fillStyle = "rgba(120,170,195,.10)"; else return;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3.4, y + 3.4 * s); g.lineTo(x + 3.4, y + 3.4 * s - 3.2); g.lineTo(x, y - 3.2); g.closePath(); g.fill(); }); }
      if (h > 44) kasten(cx - 3, cy - h - 1, fa * 0.36, fb * 0.36, 5 + r3 * 5); else if (h > 22 && r3 < 0.5) kasten(cx + 4, cy - h, fa * 0.26, fb * 0.26, 3);
      if (r2 < 0.1 && h < 30) { g.fillStyle = "rgba(255,196,120,.9)"; g.beginPath(); g.arc(cx - fa - 3, cy + 6, 1.3, 0, 7); g.fill(); g.fillStyle = "rgba(255,196,120,.14)"; g.beginPath(); g.arc(cx - fa - 3, cy + 6, 5, 0, 7); g.fill(); }
    }
    const v = g.createRadialGradient(800, 370, 380, 800, 370, 1000); v.addColorStop(0, "rgba(5,14,21,0)"); v.addColorStop(1, "rgba(5,14,21,.62)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
  }

  // ---------- les branchements du système (SVG) ----------
  const breite = (t, fs = 14) => Math.round(String(t).length * fs * 0.56);
  // un nœud : anneaux au sol, tige, étiquette (comme une halte sur un plan de réseau)
  function knoten(id, x, y, o) {
    P.set(id, { x, y });
    const f = o.farbe, w = Math.max(o.min || 0, 44 + Math.max(breite(o.name), o.wert ? breite(o.wert, 12) : 0)), h = o.wert ? 44 : 30, st = o.stiel ?? 30, ky = y - st - h, kx = x - w / 2;
    const tot = o.lohn; const attr = tot ? `class="e2n lohn" aria-disabled="true"` : `class="zs-lab e2n${o.cls ? ` ${o.cls}` : ""}" data-k="${esc(id)}" tabindex="0" role="button" aria-label="${esc(o.name)}${o.wert ? ` · ${esc(o.wert)}` : ""}"`;
    return `<g ${attr} data-e="${esc(id)}">${tot ? `<title>Lohn bleibt außen: nur sichtbar, ohne Link</title>` : ""}
<ellipse class="e2-r3" cx="${x}" cy="${y}" rx="${o.gross ? 34 : 26}" ry="${o.gross ? 17 : 13}" fill="none" stroke="${f}" stroke-opacity=".22" stroke-width="1.5"/>
<ellipse class="e2-r2" cx="${x}" cy="${y}" rx="${o.gross ? 22 : 17}" ry="${o.gross ? 11 : 8.5}" fill="${f}" fill-opacity=".10" stroke="${f}" stroke-opacity=".5" stroke-width="1.5"/>
<line x1="${x}" y1="${y - 7}" x2="${x}" y2="${ky + h}" stroke="${f}" stroke-opacity=".75" stroke-width="1.5"/>
<circle cx="${x}" cy="${y}" r="${o.gross ? 8.5 : 7}" fill="#0A1B27" stroke="${f}" stroke-width="3.2"${o.glut ? ` filter="url(#e2-glut)"` : ""}/>
<rect class="e2-karte" x="${kx}" y="${ky}" width="${w}" height="${h}" rx="9" fill="#0D1D2A" fill-opacity=".94" stroke="${f}" stroke-opacity=".6" stroke-width="1.2"/>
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
    teil.push(`<g class="e2-netz">`);
    teil.push(gleis(ringD, { b: 8, farbe: "#7FA0B8", deck: 0.7 }));
    STICH.forEach(([a, b]) => teil.push(gleis(`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, { b: 7, farbe: "#7FA0B8", deck: 0.6 })));
    teil.push(gleis(hauptD, { b: 11, farbe: "url(#e2-haupt)", glut: MINT }));
    teil.push(`<path id="e2-ring" d="${ringD}" fill="none" stroke="none"/><path id="e2-hauptweg" d="${hauptD}" fill="none" stroke="none"/></g>`);
    teil.push(`<g id="e2-stunden"></g>`);

    // la Baustelle B (erfunden) : là où les Störungen frappent
    { const x = BAU.x, y = BAU.y; teil.push(`<g class="e2-bau" data-e="bs.B" aria-hidden="true"><path d="M${x + 22} ${y + 26}l58 -29 56 28 -58 29z" fill="#27323A" stroke="#F2A33A" stroke-opacity=".7" stroke-dasharray="7 5" stroke-width="1.5"/>
<path d="M${x + 74} ${y + 30}v-58M${x + 74} ${y - 28}l44 22M${x + 74} ${y - 28}l-16 -8M${x + 74} ${y - 40}l44 34M${x + 74} ${y - 40}v12" stroke="#F2B632" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x + 110} ${y - 10}v14" stroke="#C9D4DC" stroke-width="1"/><rect x="${x + 105}" y="${y + 4}" width="10" height="7" fill="#C9D4DC"/>
<path d="M${x + 44} ${y + 20}l18 9 0 -9 -18 -9z" fill="#3B82B8"/><path d="M${x + 62} ${y + 29}l12 -6 0 -9 -12 6z" fill="#27608C"/><path d="M${x + 44} ${y + 11}l12 -6 18 9 -12 6z" fill="#5BA3D6"/>
<path d="M${x + 88} ${y + 32}l8 -12 8 12z" fill="#8C979F"/><circle cx="${x + 74}" cy="${y - 42}" r="2.6" fill="#FFB547" filter="url(#e2-glut)"/></g>`); }
    // le Zwilling : une tour de verre, seule de son espèce
    { const x = TURM.x, y = TURM.y, h = TURM.h, a = 23, b = 11.5; let fen = "";
      for (let r = 0; r < 13; r += 1) for (let c = 0; c < 3; c += 1) { const ky = y - 14 - r * 11.6, t = 0.16 + c * 0.28; if (hash(r, c, 77) < 0.62) fen += `<path d="M${(x - a + t * a).toFixed(1)} ${(ky + t * b).toFixed(1)}l5 2.5v-6l-5 -2.5z" fill="#FFF1CC" fill-opacity="${(0.55 + hash(r, c, 78) * 0.45).toFixed(2)}"/>`; if (hash(r, c, 79) < 0.5) fen += `<path d="M${(x + t * a).toFixed(1)} ${(ky + b - t * b).toFixed(1)}l5 -2.5v-6l-5 2.5z" fill="#E9FBFF" fill-opacity="${(0.35 + hash(r, c, 80) * 0.4).toFixed(2)}"/>`; }
      teil.push(`<g class="e2-turm" data-e="zw.tuerme" aria-hidden="true"><ellipse cx="${x}" cy="${y + 2}" rx="64" ry="32" fill="#7FE3FF" fill-opacity=".10"/><ellipse cx="${x}" cy="${y + 2}" rx="40" ry="20" fill="none" stroke="#9FEAFF" stroke-opacity=".35"/>
<path d="M${x - a} ${y}L${x} ${y + b}V${y + b - h}L${x - a} ${y - h}z" fill="url(#e2-glasL)" fill-opacity=".9"/><path d="M${x} ${y + b}L${x + a} ${y}V${y - h}L${x} ${y + b - h}z" fill="url(#e2-glasR)" fill-opacity=".92"/>
<path d="M${x - a} ${y - h}L${x} ${y - b - h}L${x + a} ${y - h}L${x} ${y + b - h}z" fill="#E6FBFF"/>${fen}
<path d="M${x - a} ${y - h}L${x} ${y + b - h}L${x + a} ${y - h}" fill="none" stroke="#FFFFFF" stroke-width="1.6" filter="url(#e2-glut)"/>
<path d="M${x} ${y - h - 2}v-26" stroke="#DDF6FF" stroke-width="1.6"/><circle class="e2-bake" cx="${x}" cy="${y - h - 30}" r="3.2" fill="#FFFFFF" filter="url(#e2-glut)"/></g>`); }

    // nœuds : 7 haltes de la Kette, 12 Abteilungen, le Zwilling, la Baustelle
    teil.push(`<g id="e2-knoten">`);
    for (let n = 1; n <= 7; n += 1) { const g = A.glied(n), x = GX[n - 1], y = haupt(x), e = n === eng, f = n === 6 ? "#7D8590" : !g.gemessen ? GRAU : e ? ROT : g.verlust > 0 ? GELB : MINT;
      if (e) teil.push(`<ellipse class="e2-puls" cx="${x}" cy="${y}" rx="30" ry="15" fill="none" stroke="${ROT}" stroke-width="2.5" filter="url(#e2-glut)" data-e="g${n}"/>`);
      if (n === 6) { teil.push(knoten(`g${n}`, x, y, { farbe: f, name: g.label, wert: `${std(g.stunden)} · Lohn außen`, marke: n, cls: "grau" })); continue; }
      teil.push(knoten(`g${n}`, x, y, { farbe: f, name: g.label, wert: e ? `${std(g.stunden)} · hier hakt es` : std(g.stunden), wertFarbe: e ? "#FF9A91" : null, marke: n, glut: g.gemessen, gross: true, cls: g.gemessen ? "" : "grau" })); }
    const abt = (liste, vz) => liste.forEach(([p, x]) => { const y = haupt(x) + vz * AB, lohn = p === "lohn"; HALT[`prof.${p}`] = [x, y];
      teil.push(knoten(`prof.${p}`, x, y, { farbe: lohn ? "#7D8590" : `var(--abt-${p},#9AA7BC)`, name: pname(p), wert: lohn ? "ohne Link" : null, lohn, stiel: 24 })); });
    abt(NORD, -1); abt(SUED, 1);
    teil.push(knoten("bs.B", BAU.x, BAU.y, { farbe: "#F2A33A", name: "Baustelle B (erfunden)", marke: "B", stiel: 64 }));
    teil.push(knoten("zw.tuerme", TURM.x, TURM.y, { farbe: "#9FEAFF", name: "Der Zwilling", marke: "Z", stiel: TURM.h + 46, glut: true, min: 150 }));
    // les heures arrêtées avant le goulot
    { const lg = A.goldwert ? A.goldwert("Z-MON-04") : null, x = xe - 62, y = haupt(x), t = lg ? lg.ziel : `${A.zahl(k.luecke)} Std. zu prüfen`, w = 26 + breite(t, 13); P.set("luecke", { x, y });
      teil.push(`<g class="zs-lab e2n e2-luecke" data-k="luecke" data-e="luecke" tabindex="0" role="button" aria-label="${esc(t)}"><g id="e2-stau"></g><rect x="${x - w / 2}" y="${y + 20}" width="${w}" height="26" rx="13" fill="#2A1216" fill-opacity=".95" stroke="${ROT}" stroke-opacity=".7"/><text x="${x}" y="${y + 37.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#FFB0A8">${esc(t)}</text></g>`); }
    teil.push(`</g><g id="e2-fx"></g>`);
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
    STUNDEN(0);
    // survol = même bulle que le clavier ; la tour et la Baustelle (dessins) renvoient à leur nœud
    SVG.querySelectorAll(".zs-lab.e2n").forEach((n) => { n.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") n.focus({ preventScroll: true }); }); n.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") n.blur(); }); n.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); n.dispatchEvent(new MouseEvent("click", { bubbles: true })); } }); });
  }
  let STUNDEN = () => {};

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
  function fxSignal(von) {
    const a = ort(von), b = spitze(); if (!a) return; const pf = el("path", { d: bogen(a, b, 70), fill: "none", stroke: "#7CC0FF", "stroke-opacity": 0.35, "stroke-width": 1.5, "stroke-dasharray": "3 6" }, FXG), L = pf.getTotalLength(), ku = [];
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
  function schleife(t) { requestAnimationFrame(schleife); const dt = Math.min(0.1, (t - letzte) / 1000 || 0); letzte = t; if (!SVG || !RAHMEN || RAHMEN.offsetParent === null || document.hidden) return; if (RUHE) return; zeit += dt; STUNDEN(zeit);
    const w = Math.sin(zeit * 3.2); SVG.querySelectorAll(".e2-puls").forEach((p) => { p.setAttribute("rx", 34 + 8 * w); p.setAttribute("ry", 17 + 4 * w); p.setAttribute("opacity", 0.55 + 0.4 * w); }); const bk = SVG.querySelector(".e2-bake"); if (bk) bk.setAttribute("opacity", Math.sin(zeit * 2.2) > 0 ? 1 : 0.25);
    for (const f of FX) { try { f(dt); } catch (e) { /* un symbole ne casse jamais le dessin */ } } }
  // mise en lumière : seuls les éléments de l'étape restent pleins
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
      out.push({ titel: `Schritt ${n + 1} nach „Ja“${tr ? ` · ${tr}` : ""}`, text: `${was || "Schritt der Kette"}. Goldene Hand: der Zwilling setzt es um${fakt(si, "Umkehrbar") === "nein" ? "; dieser Schritt ist nicht umkehrbar" : ""}.`, licht: [id, "zw.tuerme"], fx: () => fxHand(id), ziel: id });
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
  let LAUF = null, lz = 0, timer = null, auto = true, UI = null;
  function schrittZeigen() {
    if (!LAUF) return; const st = LAUF.schritte[lz]; fxLeeren(); try { st.fx(); } catch (e) { console.warn("essenz", e && e.message); }
    if (RUHE) FX.forEach((f) => { try { f(9); } catch (e) { /* */ } });
    fokus(st.licht && st.licht.length ? st.licht : null); kamera(st.ziel ? [st.ziel] : st.licht);
    zeichneSpiel(); clearTimeout(timer); if (auto && lz < LAUF.schritte.length - 1) timer = setTimeout(() => { lz += 1; schrittZeigen(); }, 5200);
  }
  // petit écran : le dessin défile jusqu'à l'élément de l'étape
  function kamera(ids) { if (!RAHMEN || RAHMEN.scrollWidth <= RAHMEN.clientWidth + 2) return; const pk = (ids || []).map((i) => P.get(i)).filter(Boolean); if (!pk.length) return; const x = pk.reduce((a, p) => a + p.x, 0) / pk.length; RAHMEN.scrollTo({ left: (x / W) * RAHMEN.scrollWidth - RAHMEN.clientWidth / 2, behavior: RUHE ? "auto" : "smooth" }); }
  function starten(titel, schritte) { LAUF = { titel, schritte }; lz = 0; auto = true; zugPos = null; UI.dataset.spielt = "1"; schrittZeigen(); }
  function beenden() { LAUF = null; clearTimeout(timer); fxLeeren(); fokus(null); delete UI.dataset.spielt; zeichneWahl(); }

  // ---------- surface : « Was willst du sehen? » ----------
  let tab = "stoerung";
  const LEGENDE = [["g-stunde", "Stunde"], ["g-zug", "Ablauf"], ["g-signal", "Signal"], ["g-blitz", "Störung"], ["g-karte", "Entscheidung"], ["g-hand", "Zwilling handelt"], ["g-puls", "Hier hakt es"], ["g-mint", "gemessen"], ["g-grau", "nicht gemessen"], ["g-punkt", "noch nicht programmiert"]];
  function oberflaeche() {
    const b = document.querySelector("#zs-buehne"); if (!b || b.querySelector(".es-ui")) return;
    UI = document.createElement("div"); UI.className = "es-ui"; b.appendChild(UI);
    UI.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t) return; e.stopPropagation(); const d = t.dataset;
      if (d.tab) { tab = d.tab; return zeichneWahl(); }
      if (d.ev) { const ev = A.stadt().konzept.ereignisse.find((x) => x.id === d.ev); return starten(`Störung · ${ev.t}`, stoerungSchritte(ev)); }
      if (d.abl) { const a = A.ablaeufe().find((x) => x.id === d.abl); return starten("Ablauf", ablaufSchritte(a, true)); }
      if (d.kette) return starten("Der Zwilling handelt", ketteSchritte(d.kette, true));
      if (d.stunden !== undefined) return starten("Die Stunden", stundenSchritte());
      if (d.sp === "zu") return beenden();
      if (d.sp === "weiter") { auto = false; lz = Math.min(LAUF.schritte.length - 1, lz + 1); return schrittZeigen(); }
      if (d.sp === "zurueck") { auto = false; lz = Math.max(0, lz - 1); return schrittZeigen(); }
      if (d.sp === "auto") { auto = !auto; return schrittZeigen(); }
      if (d.stadt !== undefined) return ganzeStadt(true);
    });
    ganzeStadt(false);
  }
  function zeichneWahl() {
    if (!UI) return; const ev = A.stadt().konzept.ereignisse, K = A.ketten();
    const name = (id) => { const i = schichtInfo(id); return (i && i.name) || id; };
    const liste = tab === "stoerung" ? ev.map((x) => `<button data-ev="${esc(x.id)}">${esc(x.t)}</button>`).join("")
      : tab === "ablauf" ? A.ablaeufe().map((a) => `<button data-abl="${esc(a.id)}">${esc(name(`abl.${a.id}`))}</button>`).join("")
      : tab === "zwilling" ? K.map((x) => `<button data-kette="${esc(x.code)}">${esc(name(`kette.${x.code}`).replace(/^Kette · /, ""))}</button>`).join("")
      : `<button data-stunden>Wie die Stunden fahren und wo es hakt</button>`;
    const TABS = [["stoerung", "Eine Störung", `${ev.length}`], ["ablauf", "Ein Ablauf", `${A.ablaeufe().length}`], ["zwilling", "Der Zwilling handelt", `${K.length}`], ["stunden", "Die Stunden", ""]];
    UI.innerHTML = `<div class="es-wahl" role="group" aria-label="Was willst du sehen?"><div class="es-kopf"><b>Was willst du sehen?</b><div class="es-tabs">${TABS.map(([k, t, n]) => `<button data-tab="${k}" aria-pressed="${tab === k}">${t}${n ? `<small>${n}</small>` : ""}</button>`).join("")}</div><button class="es-stadt" data-stadt>Ganze Stadt in 3D</button></div>
<div class="es-liste">${liste}</div>
<div class="es-leg">${LEGENDE.map(([c, t]) => `<span><i class="${c}"></i>${t}</span>`).join("")}</div></div>`;
  }
  function zeichneSpiel() {
    if (!UI || !LAUF) return; const st = LAUF.schritte[lz], n = LAUF.schritte.length;
    UI.innerHTML = `<div class="es-spiel" role="group" aria-label="${esc(LAUF.titel)}" aria-live="polite"><div class="es-kopf"><span>${esc(LAUF.titel)} · ${lz + 1} / ${n}</span><button data-sp="zu" aria-label="Schließen">×</button></div>
<b>${esc(st.titel)}</b><p>${esc(st.text)}</p>${st.gestrichelt ? `<p class="es-ng">noch nicht programmiert</p>` : ""}
<div class="es-fort"><i style="width:${((lz + 1) / n) * 100}%"></i></div>
<div class="es-knoepfe"><button data-sp="zurueck" ${lz === 0 ? "disabled" : ""}>Zurück</button><button data-sp="auto" aria-pressed="${auto}">${auto ? "Pause" : "Abspielen"}</button><button data-sp="weiter" class="haupt" ${lz === n - 1 ? "disabled" : ""}>Weiter</button></div></div>`;
  }
  // bascule : le dessin 2D (défaut) ↔ la ville entière en 3D
  function ganzeStadt(ganz) {
    const rahmen = document.querySelector(".zw-buehne"); if (ganz) { if (LAUF) { LAUF = null; clearTimeout(timer); fxLeeren(); } fokus(null); if (UI) delete UI.dataset.spielt; }
    if (!ganz && Z.rundgangAus) Z.rundgangAus();
    if (Z.gebaut()) Z.essenz(!ganz); if (rahmen) rahmen.dataset.essenz = ganz ? "0" : "1";
    if (ganz) { Z.zoom(1); if (Z.rundgang) Z.rundgang(); if (UI) UI.innerHTML = `<button class="es-zurueck" data-essenzAn>Zurück zum einfachen Bild</button>`; const b = UI && UI.querySelector("button"); if (b) b.addEventListener("click", (e) => { e.stopPropagation(); ganzeStadt(false); }); }
    else zeichneWahl();
  }
  // le dessin s'installe dans la scène dès que les données sont là (avec ou sans WebGL)
  function einrichten(ctx) {
    A = ctx.A; CTX = ctx; const b = document.querySelector("#zs-buehne"); if (!b) return void setTimeout(() => einrichten(ctx), 60); if (b.querySelector(".e2-rahmen")) return;
    RAHMEN = document.createElement("div"); RAHMEN.className = "e2-rahmen"; RAHMEN.innerHTML = `<div class="e2-bild"><canvas class="e2-stadt" aria-hidden="true"></canvas></div>`;
    SVG = el("svg", { class: "e2-svg", viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "xMidYMid meet", role: "group", "aria-label": "Der Zwilling als Stadt: die Kette der Stunde mit 7 Halten, 12 Abteilungen, der Zwilling und Baustelle B" }, RAHMEN.firstChild);
    b.appendChild(RAHMEN); stadtMalen(RAHMEN.querySelector("canvas")); zeichnen(); oberflaeche(); requestAnimationFrame(schleife);
  }

  Z.schicht({
    name: "essenz",
    plaetze(ctx) { A = ctx.A; setTimeout(() => einrichten(ctx), 0); },
    bauen(ctx) { ctx.gruppe.userData.essenz = true; ctx.gruppe.name = "essenz"; setTimeout(() => einrichten(ctx), 0); },
    info() { return null; },   // les vrais ids : les couches kern / kette répondent
  });
})();
