// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE (C2-VITESSE, 23.12.2026) — LE LANGAGE avec la page /planspiel-fassung/direkt.html. PUR.
//  Il est écrit par la page : bus reprise/plan-1217, planspiel-direkt-1223/seite/DIREKT-SEITE.md (et direkt-kern.js, buehne-direkt.js).
//  App → page   { von:'josan-app', art:'stand', gelesen: ISO, quelle:'letzte' | 'direkt', d1?, d2?, d3?, nichtGelesen:[{ was, grund?, stand?: ISO }] }
//                  un bloc absent = inchangé ; ici chaque bloc part en texte JSON, seulement si son texte a changé
//               { …, art:'puls', verbunden, netz:'live' | 'minute' | 'weg', laeuft }   ·   { …, art:'autopilot', lesung, mensch }   ·   { …, art:'dran', dran }   ·   { …, art:'wege', wege }   ·   { …, art:'rechte', planspiel:{ lesen, simulieren, einstellen, tief } } (../rechte/)
//  Page → app   { von:'josan-planspiel', art:'bereit' | 'gezeigt' | 'fehler' | 'zurueck' | 'lesen' }
//  « Frage an Josan » (../josan/anschluss.js) et « In der App übernehmen » (../geste/) ont leur propre contrat et leur propre oreille.
// ============================================================
export const PFAD = '/planspiel-fassung/', SEITE = PFAD + 'direkt.html'
export const BLOECKE = Object.freeze(['d1', 'd2', 'd3'])
const VON_SEITE = new Set(['bereit', 'gezeigt', 'fehler', 'zurueck', 'lesen'])
export const nachricht = (art, rest = {}) => ({ ...rest, von: 'josan-app', art })

/** Un message de la page, ou null : autre origine, autre fenêtre, autre langage, geste inconnu → jamais écouté. */
export function vonSeite(e, { ursprung, fenster }) {
  if (!e || !ursprung || e.origin !== ursprung || !fenster || e.source !== fenster) return null
  const d = e.data
  return d && typeof d === 'object' && d.von === 'josan-planspiel' && VON_SEITE.has(d.art) ? d : null
}
export const iso = (ms) => (Number.isFinite(ms) ? new Date(ms).toISOString() : null)

/** Ce que la page exige pour se construire : la ville, les cas, le monde du calcul. Tant qu'il en manque un, rien n'est envoyé. */
export const START_BRAUCHT = Object.freeze(['D1', 'D2', 'Z_kern'])
/** Les pièces dont la page se passe : à leur place elle dit « nicht gelesen » (seite/ungelesen.js). Leur nom vient de SAGT (direkt/nichtGelesen.js). */
export const STUECKE = Object.freeze(['kom', 'ged', 'betr', 'bew', 'einst', 'profil', 'zeit'])
export const startFehlt = (werte) => [...START_BRAUCHT.filter((n) => !werte.has(n)), ...((werte.get('D1') || {}).ohnePlan ? ['Wochenplan'] : [])]
/** Häuser und Rest sind da, nur der Wochenplan (und mit ihm der Rechenkern) nicht: genug, um eine Stadt zu öffnen, die noch nichts zeigt ; zu wenig, um eine gute zu ersetzen. Die Seite sagt „nicht gelesen“ (seite/ungelesen.js, echt.js). */
export const oeffnetOhnePlan = (werte) => werte.has('D1') && werte.has('D2')
/** Ce que `bloeckeVon` prend d'une livraison ; rien d'autre ne quitte le Worker (direkt/arbeiter/motor.js). */
export const BRAUCHT = (n) => n === 'D1' || n === 'D2' || n === 'ENTSCHIEDEN' || /^Z_[a-z]+$/.test(n)
/** Les livraisons des Bauer (Map) → les trois blocs. 'Z_kern' → d3.kern. Le reste (BAU, Q, …) ne sort jamais. */
/** roh : les blocs venus en texte du Worker restent fermés (texte.js), sauf `profil`, que l'hôte complète. */
export function bloeckeVon(werte, roh = false) {
  const hol = (n) => (roh && n !== 'Z_profil' ? werte.roh(n) : werte.get(n))
  const d3 = {}; for (const n of werte.keys()) if (/^Z_[a-z]+$/.test(n)) d3[n.slice(2)] = hol(n)
  if (werte.get('ENTSCHIEDEN')) d3.entschieden = werte.get('ENTSCHIEDEN')   // la page le prend au démarrage (ZUSATZ.entschieden)
  return { d1: hol('D1'), d2: hol('D2'), d3 }
}
