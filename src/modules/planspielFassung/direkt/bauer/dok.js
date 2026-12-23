// K4 · 23.12.2026 — Bauer « dok » : DOKUMENTE dans la forme de la page (ZUSATZ.dok). Les choses sont nommées par leur numéro dans D1 (KENN du Bauer `haeuser`) :
//   d   : { [numéro de la chose dans D1.o] : { w: [[phrase, numéro ou null]] } }   ce que ce document retient encore
//   neu : [{ z: 'HH:MM', h: maison, o: numéro ou null, t: phrase, c: 'ok'|'w'|'x', f: [[phrase, numéro ou null]], w: [[…]] }]   arrivé ou changé
//   ng  : [ce qui n'est pas lu] · ns : [ce que ce profil n'a pas le droit de voir]
// Une chose que D1 ne montre pas garde sa phrase, sans numéro : la page l'écrit sans la rendre cliquable.
import { wartetSatz } from '../dokumente.js'

const L = (v) => (Array.isArray(v) ? v : [])
const FARBE = { gut: 'ok', bald: 'w', ungeprueft: 'w', abgelehnt: 'x', abgelaufen: 'x', fehlt: 'x' }

/** `montag` : le lundi lu, pour retrouver une Schicht (« schicht:JJJJ-MM-TT:kasten-tag ») depuis sa date. */
export function dokBauen(D, KENN, montag) {
  const nr = (haus, id) => {
    const m = /^schicht:(\d{4}-\d\d-\d\d)\|(\d+)$/.exec(id || ''), tag = m ? Math.round((Date.parse(m[1]) - Date.parse(montag)) / 864e5) : 0, l = L(KENN[m ? `schicht:${montag}:${m[2]}-${tag}` : id]), z = l.find((x) => x[0] === haus) || l[0]
    return z ? z[2] : null
  }
  const d = {}; for (const x of L(D.liste)) { const i = nr(x.haus, x.id); if (i != null && x.haelt.length) d[i] = { w: x.haelt.map((h) => [wartetSatz(h), nr(h.haus, h.id)]) } }
  return { d, neu: L(D.neu).map((n) => ({ z: n.um, h: n.haus, o: nr(n.haus, n.id), t: n.satz, c: FARBE[n.lage] || 's', f: n.frei.map((h) => [h.satz, nr(h.haus, h.id)]), w: n.wartet.map((h) => [h.satz, nr(h.haus, h.id)]) })), ng: L(D.nichtGelesen), ns: L(D.nichtSichtbar) }
}

export const teil = {
  name: 'bau-dok', braucht: ['DOKUMENTE', 'KENN'], liefert: ['Z_dok'], tabellen: [],
  async rechne(K) { return { Z_dok: dokBauen(K.DOKUMENTE, K.KENN, K.montag) } },
}
