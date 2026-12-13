// ============================================================
//  Z1 · Q6 (13.12.2026) — concept 15.14 / 15.15 : « le paramétrage tient sur une page ; trois réglages au plus par
//  profil ». Une ligne par profil (la matrice du Regler, préremplie) avec AU PLUS trois éléments :
//    ① Ziel        — le Soll du maillon principal du profil (celui qui perd le plus cette semaine) ;
//    ② Vertretung  — qui reprend le profil quand personne n'est là ;
//    ③ Selbstständigkeit — l'état des niveaux des lignes du catalogue du profil (le réglage fin reste dans l'onglet).
//  Un profil sans maillon n'a pas d'élément ①. La règle « ≤ 3 » est une constante vérifiée par le banc.
// ============================================================
import { GLIEDER } from "../stundenKette.js";

export const MAX_ELEMENTE = 3;

/** Le maillon principal d'un profil : celui qui perd le plus cette semaine ; à perte égale, le premier. */
export function hauptGlied(profil, glieder = []) {
  const eigene = GLIEDER.filter((g) => g.profil === profil);
  if (!eigene.length) return null;
  const verlust = (nr) => { const g = glieder.find((x) => x && x.nr === nr); return g && Number.isFinite(g.verlust) ? g.verlust : 0; };
  return eigene.reduce((best, g) => (verlust(g.nr) > verlust(best.nr) ? g : best), eigene[0]);
}

/** Les niveaux des lignes du catalogue d'un profil : { anzahl, min, max } ; null sans ligne. */
export function stufenVon(profil, zeilen = []) {
  const s = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && Array.isArray(z.v) && z.v.includes(profil) && Number.isFinite(z.stufe)).map((z) => z.stufe);
  return s.length ? { anzahl: s.length, min: Math.min(...s), max: Math.max(...s) } : null;
}

/**
 * Une ligne par profil de la matrice, avec ses éléments (≤ MAX_ELEMENTE).
 * @param matrix  [{ profil, abwesend, vertretung }] (zwilling_regler_lesen)
 * @param o.glieder  la chaîne de la semaine (leitstandRechnen(...).kette.glieder) ; o.soll : { [nr]: { wert, quelle } }
 * @param o.autonomie  les lignes de zwilling_autonomie_lesen (null : non lues)
 */
export function einstellZeilen(matrix = [], { glieder = [], soll = {}, autonomie = null } = {}) {
  return (Array.isArray(matrix) ? matrix : []).filter((m) => m && m.profil).map((m) => {
    const g = hauptGlied(m.profil, glieder);
    const kg = g ? glieder.find((x) => x && x.nr === g.nr) : null;
    const glied = g ? { nr: g.nr, label: g.label, soll: soll && soll[g.nr] ? soll[g.nr] : null, verlust: kg && Number.isFinite(kg.verlust) ? kg.verlust : null } : null;
    const stufen = autonomie ? stufenVon(m.profil, autonomie) : null;
    const elemente = [glied ? "ziel" : null, "vertretung", stufen ? "stufe" : null].filter(Boolean).slice(0, MAX_ELEMENTE);
    return { profil: m.profil, abwesend: !!m.abwesend, vertretung: m.vertretung || null, glied, stufen, elemente };
  }).map((z, i) => ({ z, i }))
    // les profils qui tiennent un maillon d'abord (par perte de la semaine), puis l'ordre de la matrice
    .sort((a, b) => (!!b.z.glied - !!a.z.glied) || ((b.z.glied ? b.z.glied.verlust || 0 : 0) - (a.z.glied ? a.z.glied.verlust || 0 : 0)) || (a.i - b.i))
    .map((x) => x.z);
}

/** 15.14 : la réponse de zwilling_q6_titulare en carte { profil → [{ name, abwesend }] } ; illisible : null. */
export function titulareKarte(t) {
  return Array.isArray(t) ? new Map(t.filter((x) => x && x.profil).map((x) => [x.profil, Array.isArray(x.titulare) ? x.titulare : []])) : null;
}
