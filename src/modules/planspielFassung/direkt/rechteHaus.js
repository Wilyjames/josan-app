// C2-KONZEPT-RECHTE · 23.12.2026 — UNE SOURCE QU'UNE MAISON NE LIT PAS : refus ou panne ? Une maison ouverte à un profil peut contenir une pièce
// dont la source ne l'est pas (les documents des personnes chez l'Einsatzleitung). Elle disait « nicht gelesen », comme une panne.
//  AUCUNE règle ici : les écrans de l'app (ansichtenVon), les écrans que le lecteur exige (W3_ANSICHTEN), les catégories du Datencenter
//  (sichtbareKategorien) et la direction. Un mot inconnu reste « nicht gelesen » : on n'invente pas un refus.
import { LEITUNG } from './rechte.js'
/** Le mot de la maison → l'écran qui ouvre sa source, une catégorie du Datencenter, ou la direction seule (le serveur la juge). */
const SCHIRM = { 'Häuser und Betten': ['unterkunft'], Tankanfragen: ['fuel'], 'Abrufe beim Auftrag': ['projekte'] }
const KATEGORIE = { 'Nachweise zur Abwesenheit': 'au', 'Nachweise der Mitarbeiter': 'ma_dokument' }
const NUR_LEITUNG = new Set(['Zurückgezogene Erinnerungen', 'Letzter Durchgang des Motors', 'Verlauf des Motors', 'Stufen der Aktionen'])
const rein = (t) => String(t || '').replace(/:\s*nicht gelesen\.?$/i, '').trim()

/** Pur. `worte` : nom de source → mot (lesen/…/_w3.js) ; `schirme` : nom de source → écrans. → (texte) ⇒ vrai si CE profil n'a pas le droit. */
export function verdecktNeu({ profil, ansichten, kategorien, worte = {}, schirme = {} }) {
  if (LEITUNG.includes(profil) || !Array.isArray(ansichten)) return () => false
  const je = new Map(Object.entries(worte).filter(([k]) => Array.isArray(schirme[k])).map(([k, w]) => [w, schirme[k]]))
  return (text) => {
    const w = rein(text), s = SCHIRM[w] || je.get(w)
    if (NUR_LEITUNG.has(w)) return true
    if (KATEGORIE[w]) return !ansichten.includes('datencenter') || (Array.isArray(kategorien) && !kategorien.includes(KATEGORIE[w]))
    return !!s && !s.some((x) => ansichten.includes(x))
  }
}
/** Avec les règles de l'app. Une règle pas chargée : rien n'est dit caché. */
export async function verdecktLesen(profil) {
  try {
    const [R, D, W, L] = await Promise.all([import('../../../lib/roles.js'), import('../../datencenter/logic.js'), import('../../planspiel1215/lesen/innen/modell1222/domaenen/_w3.js'), import('../../planspiel1215/host/innenW3Lesen1222.js')])
    return verdecktNeu({ profil, ansichten: R.ansichtenVon(profil), kategorien: D.sichtbareKategorien(profil), worte: W.WORT, schirme: L.W3_ANSICHTEN })
  } catch { return () => false }
}
/** Les manques d'une maison, séparés : { ng: la panne, satz: « A, B: für dein Profil nicht sichtbar. » ou null }. */
export function trennen(liste, verdeckt) {
  const zu = [...new Set(liste.filter(verdeckt).map(rein))]
  return { ng: liste.filter((t) => !verdeckt(t)), satz: zu.length ? `${zu.join(', ')}: für dein Profil nicht sichtbar.` : null }
}
