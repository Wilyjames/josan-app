// ============================================================
//  Planspiel · PLAN 1222 (clé planspiel:plan_konzept_1222) — LA SILHOUETTE DIT LE MÉTIER : chaque bâtiment d'un profil garde sa place, sa
//  couleur et sa hauteur ; sa forme montre ce qu'on y fait (tour de contrôle, dépôt, pompe, maisons …). Dessin pur : des chaînes SVG,
//  ni DOM, ni horloge, ni lecture. Clé AUS : jamais appelé (p3-karte.js garde les blocs d'hier).
//  PL.planBau(profil, { x, y, h, f, a, b, quader }) → svg ou null (profil sans forme propre : le bloc d'hier)
//    f = la couleur du toit ; a, b = la demi-case du dessin ; quader = le bloc de p3-karte.js
// ============================================================
(() => {
  const PL = window.PL, r1 = (n) => Math.round(n * 10) / 10;
  PL.planBau = (profil, { x, y, h, f, a, b, quader }) => {
    const pt = (i, j, z = 0) => `${r1(x + (i - j) * a)} ${r1(y + (i + j) * b - z)}`, K = "#EAF6FC";
    // un bloc posé en (i, j), demi-côtés p et q, haut de `hh`, à partir de l'étage z
    const Q = (i, j, p, q, hh, o = {}) => quader(x + (i - j) * a, y + (i + j) * b - (o.z || 0), p, q, hh, { saat: Math.round(x + y + i * 7 + j * 3), an: 0.6, l: "#23465C", r: "#142D3F", t: f, tDeck: 0.96, kante: f, kanteB: 1.3, ...o });
    const N = { fenster: false, kante: null }, W = (d, s = K, w = 2, e = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e}/>`, V = (d, s, e = "") => `<path d="${d}" fill="${s}"${e}/>`;
    const flach = (i, j, p, q, z, s) => V(`M${pt(i - p, j + q, z)}L${pt(i + p, j + q, z)}L${pt(i + p, j - q, z)}L${pt(i - p, j - q, z)}z`, s);
    // un toit à deux pans, le faîte le long de i
    const giebel = (i, j, p, q, z, r) => `${V(`M${pt(i - p, j - q, z)}L${pt(i + p, j - q, z)}L${pt(i + p, j, z + r)}L${pt(i - p, j, z + r)}z`, f, ' fill-opacity=".55"')}${V(`M${pt(i - p, j + q, z)}L${pt(i + p, j + q, z)}L${pt(i + p, j, z + r)}L${pt(i - p, j, z + r)}z`, f)}${V(`M${pt(i + p, j + q, z)}L${pt(i + p, j - q, z)}L${pt(i + p, j, z + r)}z`, "#1B3A4E")}${W(`M${pt(i - p, j, z + r)}L${pt(i + p, j, z + r)}`, K, 1.2)}`;
    const haus = (i, j, p, q, hh, r) => Q(i, j, p, q, hh, { kante: null, t: "#1B3A4E" }) + giebel(i, j, p, q, hh, r);
    const tor = (i, j, w, z) => V(`M${pt(i - w, j)}L${pt(i + w, j)}L${pt(i + w, j, z)}L${pt(i - w, j, z)}z`, "#FFE3AE", ' fill-opacity=".8"');   // une porte éclairée sur la face gauche
    const FORM = {
      // la direction : trois étages en retrait et une flèche
      chefin: () => Q(0, 0, 0.62, 0.62, h * 0.4) + Q(0, 0, 0.44, 0.44, h * 0.38, { z: h * 0.4 }) + Q(0, 0, 0.26, 0.26, h * 0.3, { z: h * 0.78 }) + W(`M${pt(0, 0, h * 1.08)}V${r1(y - h * 1.08 - 20)}`, f, 2.4),
      // la salle de contrôle : un fût étroit, une cabine vitrée en haut
      einsatzleiter: () => Q(0, 0, 0.6, 0.6, 10) + Q(0, 0, 0.2, 0.2, h * 0.72, { z: 10, kante: null }) + Q(0, 0, 0.5, 0.5, 15, { z: h * 0.72 + 8, l: "#BDEBFF", r: "#7FBFDB", an: 0, fenster: false }) + W(`M${pt(0, 0, h * 0.72 + 23)}v-13`, K, 2),
      // les archives : un long corps à colonnes et son fronton
      verwaltung: () => { let s = Q(0, 0, 0.82, 0.5, h * 0.62, { ...N, t: "#1B3A4E" }); for (let k = -3; k <= 3; k += 1) s += W(`M${pt(k * 0.24, 0.5, 2)}L${pt(k * 0.24, 0.5, h * 0.62 - 2)}`, "#D6E8F2", 2.2); return s + giebel(0, 0, 0.88, 0.56, h * 0.62, 16); },
      // les justificatifs : un bloc et une grande feuille signée sur le toit
      lnb: () => Q(0, 0, 0.62, 0.5, h * 0.62) + `<g transform="translate(${x - 13} ${r1(y - h * 0.62 - 34)})"><path d="M0 0H19L26 7V34H0z" fill="#F4F8FB" stroke="#0B1A25" stroke-width="1.4"/><path d="M5 10H18M5 16H21M5 22H14" stroke="#5F7C90" stroke-width="2"/><path d="M12 28l4 3 7-9" fill="none" stroke="#0E8F6A" stroke-width="2.6"/></g>`,
      // les projets : deux immeubles reliés
      projektmanager: () => Q(-0.34, 0.34, 0.32, 0.32, h) + Q(0.34, -0.34, 0.32, 0.32, h * 0.7) + Q(0, 0, 0.36, 0.14, 7, { ...N, z: h * 0.42 }),
      // la pompe : un auvent, ses deux poteaux, une pompe dessous, la citerne derrière
      kraftstoff: () => { const cx = x - 26, cy = y - 12; return `<path d="M${cx - 12} ${cy}v-20a12 6 0 0 1 24 0v20a12 6 0 0 1 -24 0z" fill="#23465C"/><ellipse cx="${cx}" cy="${cy - 20}" rx="12" ry="6" fill="${f}"/>` + Q(0.35, 0.05, 0.1, 0.1, 15, { ...N, t: K, l: "#F4F8FB", r: "#9DB6C6" }) + W(`M${pt(-0.35, 0.45)}L${pt(-0.35, 0.45, 30)}M${pt(0.85, 0.45)}L${pt(0.85, 0.45, 30)}M${pt(0.85, -0.35)}L${pt(0.85, -0.35, 30)}`, "#D6E8F2", 2.6) + Q(0.25, 0.05, 0.72, 0.5, 6, { z: 30, fenster: false, l: "#D9A23A", r: "#A97722" }); },
      // le garage : large et bas, trois portes ouvertes, un véhicule devant
      fuhrpark: () => Q(-0.1, -0.15, 0.95, 0.5, 24, { ...N, kante: f }) + [-0.72, -0.1, 0.52].map((i) => tor(i, 0.35, 0.22, 16)).join("") + Q(0.1, 0.78, 0.26, 0.14, 7, { ...N, t: K, l: "#D6E8F2", r: "#8FA6BC" }) + Q(0.02, 0.78, 0.13, 0.12, 5, { ...N, z: 7, t: K, l: "#3B6E8C", r: "#23465C" }),
      // le dépôt : un toit en dents de scie, des caisses devant
      material: () => { let s = Q(0, -0.1, 0.9, 0.55, 22, { ...N, t: "#1B3A4E" }); for (let k = 0; k < 3; k += 1) s += giebel(-0.6 + k * 0.6, -0.1, 0.3, 0.55, 22, 13); return s + Q(-0.35, 0.75, 0.14, 0.14, 9, { ...N, t: "#E3B778", l: "#B98B4C", r: "#8A6332" }) + Q(0.05, 0.75, 0.14, 0.14, 15, { ...N, t: "#E3B778", l: "#B98B4C", r: "#8A6332" }); },
      // les logements : trois maisons à pignon
      unterkunft: () => haus(-0.45, -0.45, 0.34, 0.3, 19, 13) + haus(0.45, -0.3, 0.34, 0.3, 19, 13) + haus(-0.2, 0.5, 0.36, 0.32, 21, 14),
      // le point de départ : un abri et un minibus
      fahrgemeinschaft: () => Q(-0.35, -0.35, 0.7, 0.26, 5, { z: 24, fenster: false }) + W(`M${pt(-0.95, -0.15)}L${pt(-0.95, -0.15, 24)}M${pt(0.25, -0.15)}L${pt(0.25, -0.15, 24)}`, "#D6E8F2", 2.6) + Q(0.05, 0.45, 0.62, 0.24, 17, { ...N, t: K, l: f, r: "#3F7F63" }) + V(`M${pt(-0.45, 0.69, 8)}L${pt(0.55, 0.69, 8)}L${pt(0.55, 0.69, 14)}L${pt(-0.45, 0.69, 14)}z`, "#12303F") + `<circle cx="${r1(x + (-0.3 - 0.69) * a)}" cy="${r1(y + 0.39 * b)}" r="3.4" fill="#0B1A25"/><circle cx="${r1(x + (0.4 - 0.69) * a)}" cy="${r1(y + 1.09 * b)}" r="3.4" fill="#0B1A25"/>`,
      // le contrôle : un bloc, un bouclier coché
      qm: () => Q(0, 0, 0.5, 0.5, h * 0.62) + `<g transform="translate(${x} ${r1(y - h * 0.62 - 20)})"><path d="M0 -17L15 -11V2C15 11 8 16 0 20C-8 16 -15 11 -15 2V-11z" fill="${f}" stroke="#0B1A25" stroke-width="1.6"/><path d="M-7 1l5 6 9-12" fill="none" stroke="#0B1A25" stroke-width="3.4"/></g>`,
      // les chiffres : trois barres qui montent
      statistiker: () => Q(-0.55, 0, 0.22, 0.34, h * 0.35) + Q(0, 0, 0.22, 0.34, h * 0.68) + Q(0.55, 0, 0.22, 0.34, h),
      // le système : une baie de serveurs et son antenne
      master: () => { let s = Q(0, 0, 0.5, 0.5, h * 0.82, { fenster: false }); for (let k = 8; k < h * 0.82 - 4; k += 8) s += W(`M${pt(-0.42, 0.5, k)}L${pt(0.42, 0.5, k)}`, "#7CF0D0", 2, ' stroke-dasharray="9 3 2 3"'); return s + W(`M${pt(0, 0, h * 0.82)}v-20`, K, 2) + `<circle cx="${x}" cy="${r1(y - h * 0.82 - 21)}" r="3.4" fill="#7CF0D0"/>`; },
      // l'équipe : une petite maison et son drapeau
      teamleiter: () => haus(0, 0, 0.46, 0.4, 22, 14) + W(`M${pt(0.7, 0.3)}L${pt(0.7, 0.3, 46)}`, K, 2) + V(`M${pt(0.7, 0.3, 46)}l17 5l-17 6z`, f),
      // le Lohn reste dehors : un coffre fermé, gris, sans fenêtre
      lohn: () => Q(0, 0, 0.6, 0.6, h * 0.7, { ...N, l: "#2B3138", r: "#1D2228", t: "#4A525B" }) + `<circle cx="${r1(x - 0.3 * a)}" cy="${r1(y + 0.3 * b - h * 0.32)}" r="8" fill="none" stroke="#8B95A0" stroke-width="2.4"/>`,
    };
    return Object.prototype.hasOwnProperty.call(FORM, profil) ? FORM[profil]() : null;
  };
})();
