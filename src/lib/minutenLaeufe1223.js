// 23.12.2026 (C2, vitesse) — LES MINUTES VÉCUES, EN TRANCHES.
//  `zuschlaegeFuer` (lib/lohn.js) relisait chaque minute de la Schicht pour chaque règle. Une Schicht est faite de deux ou trois
//  tranches continues (même jour, minute après minute) ; on compte la part d'une tranche dans la fenêtre d'une règle d'un coup.
//  Le nombre est le même, à la minute : une coupure (minuit, heure sautée ou doublée) ouvre une tranche neuve.
const MERK = new WeakMap();

/** [{ i, a, b, d }] : à partir du rang `i`, les minutes a … b-1 du jour `d`. null : une minute n'est pas entière (l'appelant compte une à une). */
export function minutenLaeufe(gel) {
  let l = MERK.get(gel); if (l !== undefined) return l;
  l = []; let s = null;
  for (let i = 0; i < gel.length; i++) {
    const { t, d } = gel[i]; if (!Number.isInteger(t)) { l = null; break; }
    if (s && s.d === d && s.b === t) s.b = t + 1; else l.push(s = { i, a: t, b: t + 1, d });
  }
  MERK.set(gel, l); return l;
}
const ueber = (a, b, v, w) => Math.max(0, Math.min(b, w) - Math.max(a, v));
/** Les minutes de [a, b[ dans la fenêtre v → w (par-dessus minuit si v > w ; sans borne : toutes). */
export const imFenster = (a, b, v, w) => (v == null || w == null ? b - a : v <= w ? ueber(a, b, v, w) : b - a - ueber(a, b, w, v));
