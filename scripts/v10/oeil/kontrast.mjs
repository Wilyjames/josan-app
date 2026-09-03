// ============================================================
//  V10 · L'ŒIL — LE CONTRASTE SUR UN DEGRADE, en fonctions PURES.
//
//  03.09.2026 (soir, couloir B). L6 mesure le contraste du texte contre
//  son fond OPAQUE le plus proche. Quand aucun ancetre n'en portait, le
//  texte etait COMPTE (`sansFond`) et l'en-tete s'en excusait : « le texte
//  pose sur image ou video est compte a part (mesure impossible sans
//  compositing) ». L'excuse est vraie pour une PHOTO ou une VIDEO. Elle
//  est FAUSSE pour un DEGRADE CSS : ses couleurs d'arret sont connues, le
//  navigateur les rend en rgb(), et le contraste s'y calcule exactement
//  comme contre un aplat.
//
//  CE QUE LA MESURE A MONTRE, et qui a motive ce fichier : sur l'ecran
//  public — le seul que l'Œil couvre, celui que tout utilisateur voit en
//  premier — les DEUX textes ranges dans « sans fond » etaient les DEUX
//  BOUTONS, « Mitarbeiter » (13 px, .jg-tab.on) et « Anmelden » (15 px),
//  tous deux sur `linear-gradient(135deg,#D4BC85,#B99A56)`. La loi du
//  contraste ne disait donc RIEN des seuls controles de l'ecran, et le
//  rapport n'en donnait meme pas le nom : un « 2 ».
//
//  LA REGLE, prudente et non inventee : on ne cree aucun seuil nouveau —
//  ceux de WCAG que L6 applique deja valent tels quels ; on prend le PIRE
//  arret du degrade (celui qui contraste le moins), parce qu'un texte lu
//  au soleil doit tenir sur toute la surface du bouton, pas seulement sur
//  son coin le plus clair. Un `url(...)` dans la couche de fond (photo,
//  video, sprite) reste NON MESURABLE et se dit tel quel, nomme.
//
//  Pourquoi un fichier a part, et importe : K-1778 (supervision du meme
//  soir) a montre qu'une regle recopiee a la main dans l'organe pendant
//  qu'un banc joue son JUMEAU est une regle sans garde. oeil.mjs importe
//  d'ici, il ne recopie pas. La page rend les FAITS bruts (la couleur du
//  texte, la chaine `background-image` calculee, la taille, la graisse) ;
//  le jugement se rend ici, ou un banc peut le jouer.
// ============================================================

// Une couleur rgb()/rgba() telle que le navigateur la calcule.
export function analyseFarbe(s) {
  const m = String(s ?? "").match(/rgba?\(([^)]+)\)/i);
  if (!m) return null;
  const n = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  if (n.length < 3 || n.slice(0, 3).some((v) => !Number.isFinite(v))) return null;
  const a = n.length >= 4 && Number.isFinite(n[3]) ? n[3] : 1;
  return { r: n[0], g: n[1], b: n[2], a };
}

// Les arrets de couleur d'une couche `background-image`. Le navigateur
// normalise tout en rgb()/rgba() : on n'a pas a comprendre la syntaxe du
// degrade, seulement a en lire les couleurs.
export function farbstopps(backgroundImage) {
  const s = String(backgroundImage ?? "");
  if (!/gradient/i.test(s)) return [];
  return (s.match(/rgba?\([^)]*\)/gi) || []).map(analyseFarbe).filter(Boolean);
}

// Une couche de fond est MESURABLE si elle est un degrade et rien d'autre.
// Un `url(...)` — photo, video, sprite — ne l'est pas sans compositing.
export function istMessbar(backgroundImage) {
  const s = String(backgroundImage ?? "");
  if (/url\(/i.test(s)) return false;
  return /gradient/i.test(s) && farbstopps(s).length > 0;
}

export function relativeLeuchte({ r, g, b }) {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

// Le texte semi-transparent se COMPOSE sur son fond avant la mesure —
// meme geste que L6 fait deja pour un aplat.
export function kontrast(vordergrund, hintergrund) {
  const fg = vordergrund, bg = hintergrund;
  const a = Number.isFinite(fg.a) ? fg.a : 1;
  const komposit = { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a) };
  const l1 = relativeLeuchte(komposit), l2 = relativeLeuchte(bg);
  return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}

// Les seuils WCAG que L6 applique deja — repris a l'identique, pas
// reinventes : 3:1 pour le grand texte (24 px, ou 18.66 px en gras).
export function schwelle(px, gras) {
  const t = Number(px) || 16;
  return t >= 24 || (t >= 18.66 && gras) ? 3.0 : 4.5;
}

// LE JUGEMENT. Rend soit « pas mesurable » (avec sa cause, nommee), soit
// le PIRE arret et le verdict contre le seuil de la taille.
export function verlaufUrteil({ couleur, bild, px, gras } = {}) {
  const fg = analyseFarbe(couleur);
  if (!fg) return { messbar: false, grund: "couleur_de_texte_illisible" };
  if (!istMessbar(bild)) return { messbar: false, grund: "bild_oder_video" };
  const stopps = farbstopps(bild);
  const seuil = schwelle(px, gras);
  let pire = null;
  for (const s of stopps) {
    const ratio = kontrast(fg, s);
    if (!pire || ratio < pire.ratio) pire = { fond: `rgb(${s.r}, ${s.g}, ${s.b})`, ratio };
  }
  return { messbar: true, stopps: stopps.length, seuil, pire, ok: pire.ratio >= seuil };
}
