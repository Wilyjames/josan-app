// ============================================================
//  AUTO-RES pour DOK (14.12.2026) — concept CACHÉ (audit AUTO-LN, n° 20, 161, 167) : l'observateur de l'enveloppe LV
//  (maillon 7), les faits LN-Prüfscore / Postfach-Radar (maillon 5) et « Schicht ↔ LV-Position » ne sont rendus que par la
//  chaîne d'heures (StundenKette → KettePremium / KetteReste). Avec zwilling:leitstand_voll_1213, la Lage montre le
//  Leitstand à la place (Lage.jsx:432) : personne ne les voyait. Clé `concept:kette_im_leitstand_1214` : AUS (absente,
//  ≠ « an », carte illisible) = le Leitstand premium d'aujourd'hui, au caractère près. AN : les trois composants d'hier,
//  dans le détail d'un maillon ouvert du Leitstand premium. Aucun calcul neuf : la chaîne d'heures elle-même
//  (ketteBerechnen), avec ses propres clés (fix:stundenkette_wahrheit_1213, zwilling:messung_alles_1213,
//  zwilling:q3_konzept_1213). Rien n'est écrit. Fiche : docs/schalter/concept-kette-im-leitstand-1214.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { ketteBerechnen } from "../kettePremium/wahrheit.js"; import { fensterSollAn, zeitraumText } from "../../../lib/hotfixFensterSoll1216.js";   // FIX-CHIFFRES 16.12 G10

export const KETTE_IM_LEITSTAND_SCHALTER = "concept:kette_im_leitstand_1214";
export const ketteImLeitstandAn = () => { try { return schalterAn(KETTE_IM_LEITSTAND_SCHALTER) === true; } catch { return false; } };

const istObjekt = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const R1 = (x) => Math.round(x * 10) / 10;

/**
 * Ce que la chaîne d'heures montrerait au maillon `nr`, à partir de la lecture du Leitstand (`daten.wahr` porte
 * durch / ist / anwesen / abschluss ; la chaîne d'heures les lit à plat). → { lnFakten, lvBeobachter } (null si rien).
 */
export function ketteImLeitstandRechnen(daten, heute, nr) {
  if (!daten || !Array.isArray(daten.weeks) || (nr !== 5 && nr !== 7)) return { lnFakten: null, lvBeobachter: null };
  const flach = istObjekt(daten.wahr) ? { ...daten, ...daten.wahr } : daten;
  const k = ketteBerechnen(flach, [], heute);
  const g = k && k.kette && Array.isArray(k.kette.glieder) ? k.kette.glieder.find((x) => x.nr === nr) : null;
  return { lnFakten: nr === 5 && g && g.lnFakten ? (fensterSollAn() && zeitraumText(k.zeitraum) ? { ...g.lnFakten, zeitraum: zeitraumText(k.zeitraum) } : g.lnFakten) : null, lvBeobachter: nr === 7 && g && g.lvBeobachter ? g.lvBeobachter : null };   // G10 (hotfix:fenster_soll_1216) : la période de la Kette jointe ; AUS : comme hier
}

/**
 * Les chantiers qui perdent des heures au maillon `nr` (même règle que verlusteJeGlied : passé le maillon mesuré
 * d'avant, pas celui-ci), triés par heures. → [{ baustelle, stunden }]
 */
export function baustellenMitVerlust(nr, einsaetze = [], gemessen = new Set()) {
  if (nr < 2 || nr > 6 || !gemessen || !gemessen.has(nr) || !Array.isArray(einsaetze)) return [];
  const vorher = [...gemessen].filter((n) => n >= 2 && n < nr).sort((a, b) => b - a)[0] || null;
  const m = new Map();
  for (const x of einsaetze) {
    if (!x || !x.stufen || !x.baustelle) continue;
    const passiert = vorher == null ? true : x.stufen[vorher] === true;
    if (!passiert || x.stufen[nr] === true) continue;
    m.set(x.baustelle, (m.get(x.baustelle) || 0) + (Number(x.stunden) || 0));
  }
  return [...m].map(([baustelle, h]) => ({ baustelle, stunden: R1(h) })).filter((b) => b.stunden > 0)
    .sort((a, b) => b.stunden - a.stunden || a.baustelle.localeCompare(b.baustelle, "de"));
}
