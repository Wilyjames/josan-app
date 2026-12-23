// PLANSPIEL-FASSUNG, DIRECT — L'ORDRE DES WEGE D'UN FALL, une seule règle pour l'app, le Planspiel et Josan (Z3, 23.12.2026 ; ordre confirmé par COORD4).
//   0 sans obstacle · 1 quelque chose reste à vérifier · 2 aucun lit n'est libre · 3 ne règle rien (aucune heure sauvée, ou un cas de véhicule sans véhicule)
//   À obstacle égal, ce qui sauve le plus d'heures ; à heures égales, l'ordre du moteur. Josan range ses Ersatzpersonen pareil (lib/planung/wochenVorschlag.js, `rang`).
// Clé `zwilling:wege_folge_1223` ÉTEINTE : le calcul partagé garde l'ordre du moteur, exactement. Le `rang` d'un Weg ne change jamais : le Planspiel retrouve le Weg par lui.
// Pur : rien n'est lu ni écrit.
const L = (x) => (Array.isArray(x) ? x : []), t = (x) => (x == null ? '' : String(x))
export const FOLGE_SCHALTER = 'zwilling:wege_folge_1223'
/** Une sorte dont le problème est un véhicule. */
export const AUTO_SORTE = /Fahrzeug|TÜV|Panne/

/** L'obstacle d'un Weg, dans les deux formes du calcul (`kombi` : des personnes par étape ; `optVon` : une étape par geste). */
export function huerdeVon(o, sorte = '') {
  const st = L(o && o.schritte)
  if (!st.length) return 0   // un geste de l'app, pas un Weg : il garde sa place
  if (o.gerettet === 0) return 3
  // `fahrzeugeBis` : le Weg vient du moteur, le véhicule est donc dans une étape ; ailleurs il est dans le texte
  if (AUTO_SORTE.test(t(sorte)) && o.fahrzeugeBis !== undefined && !st.some((s) => (s.fahrzeug && (s.fahrzeug.name || typeof s.fahrzeug === 'string')))) return 3
  if (st.some((s) => /^Bett suchen/.test(t(s.text)) || L(s.personen).some((p) => /Unterkunft suchen/.test(t(p.unterkunft))))) return 2
  return st.some((s) => L(s.zuBestaetigen).length || L(s.personen).some((p) => p.sicher !== true)) ? 1 : 0
}
/** Les Wege dans l'ordre à montrer ; une liste neuve, les Wege eux-mêmes inchangés. */
export function wegeOrdnen(optionen, sorte = '') {
  return L(optionen).map((o, i) => ({ o, i, h: huerdeVon(o, sorte), g: o && o.gerettet != null ? o.gerettet : -1 })).sort((a, b) => a.h - b.h || b.g - a.g || a.i - b.i).map((x) => x.o)
}
