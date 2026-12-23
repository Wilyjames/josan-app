// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE (C2-VITESSE, 23.12.2026) — LE LANGAGE entre l'app (l'hôte) et la page /planspiel-fassung/ (l'iframe).
//  Même origine des deux côtés, vérifiée des deux côtés. La page ne lit rien et n'écrit rien : l'app lui donne tout.
//
//  App → page
//    { ps: 'josan-fassung', v: 1, art: 'daten', nr, herkunft: 'direkt', gelesen, bloecke, nichtGelesen }
//        nr            numéro du passage (croissant : un numéro plus petit que le dernier reçu s'ignore)
//        gelesen       instant de la lecture (ms) : l'heure du bandeau
//        bloecke       SEULEMENT ce qui a changé : { d1?, d2?, d3? } ; d3 = { kern?, kom?, bew?, … } à fusionner clé par clé
//        nichtGelesen  TOUT ce qui n'est pas lu en ce moment, prêt à montrer (direkt/nichtGelesen.js) :
//                      [{ teil, was, wo, kurz: 'nicht gelesen' | 'für dein Profil nicht sichtbar', satz, weil, zuletzt: 'TT.MM.JJJJ HH:MM' | null }]
//                      le bloc déjà montré reste, avec cette heure ; zuletzt null = jamais lu : « nicht gelesen », jamais 0
//    { …, art: 'stand', netz: 'live' | 'unterbrochen' | 'offline', seit, gelesen, liest }        (liest : un passage est en cours)
//  Page → app
//    { …, art: 'bereit', code }        la page est dessinée et écoute (l'hôte rend aussitôt « stand » puis le dernier passage entier)
//    { …, art: 'angewendet', nr }      ce passage est à l'écran          { …, art: 'wartet', nr }   gardé : une Probe est en cours
//    { …, art: 'neuLesen' }            tout relire maintenant            { …, art: 'schliessen' }   retour à l'app
//    { …, art: 'uebernehmen', wahl }   transmis tel quel à l'app (C2-UEBERNEHMEN) ; l'hôte n'écrit rien
// ============================================================
export const MARKE = 'josan-fassung', V = 1
export const PFAD = '/planspiel-fassung/'
export const PAKET_SCHLUESSEL = 'josan-planspiel-fassung'   // sessionStorage : ce que la page lit à son démarrage (seite/bauen-app.py)
const VON_SEITE = new Set(['bereit', 'angewendet', 'wartet', 'neuLesen', 'schliessen', 'uebernehmen'])

export const nachricht = (art, rest = {}) => ({ ...rest, ps: MARKE, v: V, art })

/** Un message de la page, ou null : autre origine, autre fenêtre, autre langage, geste inconnu → jamais écouté. */
export function vonSeite(e, { ursprung, fenster }) {
  if (!e || !ursprung || e.origin !== ursprung || !fenster || e.source !== fenster) return null
  const d = e.data
  return d && typeof d === 'object' && d.ps === MARKE && d.v === V && VON_SEITE.has(d.art) ? d : null
}

/** Les livraisons des Bauer → les trois blocs de la page. 'D1' → d1, 'D2' → d2, 'Z_kern' → d3.kern. Le reste (BAU, Q, …) ne sort pas. */
export function blockVon(name) {
  if (name === 'D1') return ['d1', null]
  if (name === 'D2') return ['d2', null]
  return /^Z_[a-z]+$/.test(name) ? ['d3', name.slice(2)] : null
}
/** Ce qui a changé depuis `alt` (Map nom → valeur, comparée par référence) : { bloecke, namen }. */
export function bloeckeAus(werte, alt = new Map()) {
  const bloecke = {}, namen = []
  for (const [n, w] of werte) {
    const b = blockVon(n); if (!b || alt.get(n) === w) continue
    namen.push(n); if (b[1]) (bloecke[b[0]] = bloecke[b[0]] || {})[b[1]] = w; else bloecke[b[0]] = w
  }
  return { bloecke, namen }
}
/** Assez pour démarrer la page sans dernière lecture : D1, D2 et les morceaux de D3 que la page exige à l'ouverture. */
export const START_BRAUCHT = Object.freeze(['D1', 'D2', 'Z_kern', 'Z_kom', 'Z_ged', 'Z_betr', 'Z_bew', 'Z_einst'])
export const startFehlt = (werte) => START_BRAUCHT.filter((n) => !werte.has(n))
