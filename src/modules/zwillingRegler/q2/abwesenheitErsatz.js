// ============================================================
//  Z1 · Q2 ligne 93 (13.12.2026, clé zwilling:q2_konzept_1213) — 6.P4 « Abwesenheit : couverture » : pour une Urlaub à
//  accorder et pour un Ausfall sans motif, les remplaçants CLASSÉS PAR EFFET. Rien n'est recalculé ici : le moteur est
//  celui de HF3 (« Ersatz nach Wirkung », migration 20261213640300, client verhalten/ersatzNachWirkung.js — copie
//  identique à F5b et hotfix-regler) ; il classe par la semaine la moins chargée, n'écarte personne de déjà planifié, ne
//  lit AUCUN tarif ni motif d'absence.
//  Ici, seulement : retrouver les cases du Wochenplan d'une personne sur une période (pour une Urlaub) — le fait d'un
//  Ausfall porte déjà sa case (zwilling_ersatz_fuer_fakt).
// ============================================================
import { dayDate, isoDay } from "../../../lib/dates.js";
import { gleicherName } from "../../../lib/format.js";
import { istStorniert } from "../../../lib/istStorniert.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const MAX_SCHICHTEN = 3;

/** Les cases du Wochenplan où la personne est eingeplant entre `von` et `bis` :
 *  [{ tag, block, tagnr, pi, datum, baustelle }] (Schicht storniert exclue), par date. */
export function zellenImZeitraum(weeks, { name = "", von = "", bis = "" } = {}) {
  const v = txt(von).slice(0, 10), b = txt(bis || von).slice(0, 10);
  if (!v || !txt(name)) return [];
  const out = [];
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday || !txt(w.tag)) continue;
    let mo, so;
    try { mo = isoDay(dayDate(w.monday, 0)); so = isoDay(dayDate(w.monday, 6)); } catch { continue; }
    if (!mo || !so || so < v || mo > b) continue;
    (Array.isArray(w.blocks) ? w.blocks : []).forEach((bl, bi) => {
      if (!bl) return;
      (Array.isArray(bl.pers) ? bl.pers : []).forEach((p, pi) => {
        for (let d = 0; d < 7; d++) {
          const z = p && p.perDay && p.perDay[d];
          if (!z || !gleicherName(z.gemeldet || z.abgerechnet || "", name)) continue;
          const datum = isoDay(dayDate(w.monday, d));
          const D = (bl.days && bl.days[d]) || {};
          if (!datum || datum < v || datum > b || istStorniert(D.status)) continue;
          out.push({ tag: txt(w.tag), block: bi, tagnr: d, pi, datum, baustelle: txt(bl.titles && bl.titles[d]) || "—" });
        }
      });
    });
  }
  return out.sort((x, y) => x.datum.localeCompare(y.datum) || x.block - y.block);
}
