// ============================================================
//  ZIEL → PLAN · zielPlan1224/offeneZiele.js (ZWILLING-SMART-4, 25.12.2026) — CE QUI MANQUE DANS LES 7 JOURS QUI VIENNENT, comme buts à prendre. PUR.
//  « Ziel suchen » montrait trois variantes à lire, sans rien à prendre. Maintenant : chaque chantier avec des places ouvertes est un but ; la page calcule trois plans pour ces places-là.
//  Place ouverte : la même règle que la carte et la porte d'écriture (platz.js `schichtOffen`). Un but = une semaine, un lieu, une heure (dossierZiel.js `kastenZiel` relit tout au calcul).
// ============================================================
import { wocheEntpacken } from "../v2/ziel/lesen/wocheEntpacken.js";
import { montagVon } from "./montag.js";
import { schichtOffen } from "./platz.js";

export const TAGE_VORAUS = 7;
const L = (v) => (Array.isArray(v) ? v : []), TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const plus = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** → [{ schluessel, montag, kaesten: { jour: [Kasten] }, baustelle, uhrzeit, ab, tage: [mot], posten }], la plus proche d'abord ; null : aucun plan lu. */
export function offeneZiele(stand, { heute, uhrJetzt = "", tage = TAGE_VORAUS } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return null;
  const bis = plus(heute, tage), m = new Map();
  for (const roh of stand.weeks) {
    const montag = montagVon(roh); if (!montag || montag >= bis || plus(montag, 6) < heute) continue;
    const w = wocheEntpacken(roh); if (!w) continue;
    for (let d = 0; d < 7; d += 1) {
      const iso = plus(montag, d); if (iso < heute || iso >= bis) continue;
      L(w.blocks).forEach((_, block) => {
        const s = schichtOffen(w, block, d); if (!s || !s.offen.length || (iso === heute && uhrJetzt && s.uhrzeit.slice(0, 5) <= uhrJetzt)) return;
        const k = `${montag}|${s.baustelle.toLowerCase()}|${s.uhrzeit}`, z = m.get(k) || { schluessel: k, montag, kaesten: {}, baustelle: s.baustelle, uhrzeit: s.uhrzeit, ab: iso, tage: [], posten: 0 };
        (z.kaesten[d] ||= []).push(block); if (!z.tage.includes(TAGE[d])) z.tage.push(TAGE[d]); z.posten += s.offen.length; m.set(k, z);
      });
    }
  }
  return [...m.values()].sort((a, b) => (a.ab < b.ab ? -1 : a.ab > b.ab ? 1 : a.uhrzeit < b.uhrzeit ? -1 : a.uhrzeit > b.uhrzeit ? 1 : a.schluessel < b.schluessel ? -1 : 1));
}
/** Le but de départ du calcul (dreiPlaene.js) pour une ligne de la liste. */
export const zielAusOffen = (o) => ({ montag: o.montag, kaesten: o.kaesten, andereWochen: 0, schluessel: o.schluessel });
/** Les lundis de ces 7 jours qui ne sont pas dans le plan lu : la liste serait incomplète sans le dire. */
export function wochenFehlen(stand, { heute, tage = TAGE_VORAUS } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return [];
  const mo = (iso) => plus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7)), da = new Set(stand.weeks.map((w) => montagVon(w)));
  return [...new Set([mo(heute), mo(plus(heute, tage - 1))])].filter((m) => !da.has(m));
}
