// ============================================================
//  JUMEAU-3 (24.12.2026, ordre du Chef : aucun plafond inventé ; décisions COORD 17:38 et 18:21) — LA règle « Historie », une seule fois.
//  Le meilleur niveau DÉJÀ tenu : la médiane des meilleures semaines (quatre au plus) parmi les douze dernières. Elle parle dès DEUX semaines ;
//  `historienWochen` dit sur combien elle repose (2, 3 ou 4), pour que l'écran écrive « aus 2 Wochen ».
//  PUR, sans import : le Regler (stundenKette.js) et le Planspiel (planspiel1215/lesen/einstellung1221.js) appellent la même fonction.
// ============================================================
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : typeof x === "string" && x.trim() !== "" && Number.isFinite(Number(x)) ? Number(x) : null);
const zwoelf = (werte, lesen) => (Array.isArray(werte) ? werte : []).slice(-12).map(lesen).filter((x) => x !== null);

/** @param werte parts ou valeurs, la plus récente à la fin · `lesen` : comment une entrée devient un nombre (par défaut : nombre ou texte chiffré) */
export function historienSoll(werte = [], { hoeherBesser = true, lesen = zahl } = {}) {
  const w = zwoelf(werte, lesen);
  if (w.length < 2) return null;   // une seule semaine n'est pas encore un niveau tenu : la source suivante (Startwert) prend la main
  const beste = w.sort((a, b) => (hoeherBesser ? b - a : a - b)).slice(0, 4).sort((a, b) => a - b), m = beste.length;
  return Math.round(((beste[(m - 1) >> 1] + beste[m >> 1]) / 2) * 10000) / 10000;   // une part (0..1) : quatre décimales, pas un dixième
}
/** Combien de semaines portent ce niveau : 2, 3 ou 4 ; 0 quand il n'y en a pas. */
export function historienWochen(werte = [], { lesen = zahl } = {}) {
  const n = zwoelf(werte, lesen).length;
  return n < 2 ? 0 : Math.min(4, n);
}
