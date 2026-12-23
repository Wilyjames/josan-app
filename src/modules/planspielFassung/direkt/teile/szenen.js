// Les 16 Szenarien de l'app, recalculés sur la semaine en cours (dans la maquette : calcul fait à la main ; aucun script ne le livrait).
// Le plus long calcul du passage : il se fait dans un Worker (../hintergrund.js), l'écran et les autres Teile continuent. Sans Worker : ici même, un calcul du
// moteur à la fois (kommt/szenen.js), l'écran respire entre deux.
// Tant que le plan est le même objet, les scènes valent un quart d'heure : l'horloge seule ne refait pas 30 calculs par minute.
// À recalculer : il part à côté dès que l'état est là, et personne ne l'attend (`danach`, lauf.js) ; la ville est complète sans des scènes que le premier écran
// ne montre pas. Un calcul en route pour le même plan est repris au passage suivant ; pour un autre plan, il est arrêté.
import { szenenRechnen } from '../kommt/szenenRechnen.js'
import { szenenImHintergrund } from '../hintergrund.js'
import { kernMerk } from '../kern/merk.js'
const GILT_MIN = 15
const passt = (g, E) => !!g && (g.E === E || !!E.stand && g.stand === E.stand && g.heute === E.heute && E.jetzt >= g.ab && E.jetzt < g.ab + GILT_MIN)
let gemerkt = null   // { E, stand, heute, ab, wert }
let unterwegs = null   // { E, stand, heute, ab, p, halt } : au plus un calcul en route
async function spielen(K, E, signal) {
  const wert = await szenenImHintergrund(E, { signal }); if (wert) return wert
  const [SZ, { rechnen, merkNeu }, da] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/szenarien.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'), kernMerk(K)])
  return szenenRechnen(E, { SZ, rechnen, merk: da || merkNeu(), signal })
}
/** Le calcul de cet état : déjà en route, ou lancé maintenant. */
function rechnung(K, signal) {
  const E = K.EIN, halt = () => { if (unterwegs === u) unterwegs = null; u.steuer.abort(signal && signal.reason) }
  if (unterwegs && !passt(unterwegs, E)) { const alt = unterwegs; unterwegs = null; alt.steuer.abort(new Error('neuer Plan')) }
  let u = unterwegs
  if (!u) {
    u = unterwegs = { E, stand: E.stand, heute: E.heute, ab: E.jetzt, steuer: new AbortController(), p: null }; const ich = u
    u.p = spielen(K, E, u.steuer.signal).then((wert) => { gemerkt = { E: ich.E, stand: ich.stand, heute: ich.heute, ab: ich.ab, wert }; return wert }).finally(() => { if (unterwegs === ich) unterwegs = null }); u.p.catch(() => {})
  }
  if (signal) { if (signal.aborted) halt(); else { signal.addEventListener('abort', halt, { once: true }); u.p.catch(() => {}).then(() => signal.removeEventListener('abort', halt)) } }
  return u.p
}
export const teil = {
  name: 'szenen', daneben: true, braucht: ['EIN'], liefert: ['SZERG'], tabellen: [],
  danach: (K, { signal = null } = {}) => (passt(gemerkt, K.EIN) ? null : rechnung(K, signal)),
  async rechne(K, { signal = null } = {}) { return { SZERG: passt(gemerkt, K.EIN) ? gemerkt.wert : await rechnung(K, signal) } },
}
