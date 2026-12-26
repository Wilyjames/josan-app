// LES PRIX POUR LES CALCULS DE L'APP (26.12.2026) : seulement pour un profil qui voit les montants (wirtschaftGeld1222.js, la porte de la page) ; sinon null, et le moteur
// départage sans prix. Lecture seule, gardée cinq minutes : plusieurs calculs de suite ne relisent rien. Une lecture tombée : null, le calcul se fait quand même.
import { verlaufAkteur } from '../../../../lib/akteurKarte.js'

const HALTEN_MS = 300000
let gemerkt = null
export const preiseVergessen = () => { gemerkt = null; wegeGemerkt = null }
async function lesen(weeks) {
  const [{ sGetStand }, P, SW, IW] = await Promise.all([import('../../../../lib/storage.js'), import('./preiseAus.js'), import('../../../standardwerte/repository.js'), import('../../../planspiel1215/host/innenWege1223.js')])
  const kv = (k) => sGetStand(k, null).then((r) => { if (!r || r.gefallen) throw new Error(`${k} nicht gelesen`); return r.wert })
  const [sd, fuhrpark, tank, roh, matrix, uk, projekte, satz, karte] = await Promise.all([kv('app:stammdaten'), kv('state:fuhrpark'), kv('state:fuelreq'), kv('state:unterkunft_entscheidung_regeln'), kv('state:distanzmatrix'), kv('state:unterkunft_entscheidungen'), kv('state:projekte'), SW.standardLaden(), IW.karteLesen()])
  return P.preiseAus({ sd, fuhrpark, tank: tank || {}, regeln: P.regelnAus(roh, tank || {}), matrix, uk: uk || {}, satz, karte, weeks, projekte })
}
/** → PREISE | null. `weeks` : les semaines déjà lues par l'appelant (les adresses écrites dans le plan). */
export async function preiseLesen(weeks = [], { rolle = undefined, jetzt = Date.now() } = {}) {
  let r = rolle; if (r === undefined) { try { r = (verlaufAkteur() || {}).drole } catch { r = null } }
  if (!r || (await import('../../../planspiel1215/host/wirtschaftGeld1222.js')).betraegeSicht(r).darf !== true) return null
  if (gemerkt && gemerkt.rolle === r && jetzt - gemerkt.am < HALTEN_MS) return gemerkt.p
  const p = lesen(weeks).catch((e) => { console.warn('[preise] nicht gelesen', e); gemerkt = null; return null })
  gemerkt = { rolle: r, am: jetzt, p }
  return p
}
let wegeGemerkt = null
/** → { km, kmMatrix, kmh, bett } | null : nur Entfernungen, nie ein Betrag, darum für jedes Profil, wie in der Stadt (kostenWelt.js#ohneBetraege). `preise` : was preiseLesen schon hat. */
export async function wegeLesen(weeks = [], { preise = null, jetzt = Date.now() } = {}) {
  if (preise) return { km: preise.km, kmMatrix: preise.kmMatrix, kmh: preise.kmh, bett: preise.bett }
  if (wegeGemerkt && jetzt - wegeGemerkt.am < HALTEN_MS) return wegeGemerkt.p
  const p = (async () => {
    const [{ sGetStand }, P, W, F, IW, R] = await Promise.all([import('../../../../lib/storage.js'), import('./preiseAus.js'), import('./kostenWelt.js'), import('../../../kraftstoff/fuelreqRein.js'), import('../../../planspiel1215/host/innenWege1223.js'), import('../../../fahrgemeinschaft/fahrzeit.js')])
    const kv = (k) => sGetStand(k, null).then((r) => (!r || r.gefallen ? null : r.wert), () => null)
    const [regeln, sd, tank, matrix, projekte, karte] = await Promise.all([kv('state:unterkunft_entscheidung_regeln'), kv('app:stammdaten'), kv('state:fuelreq'), kv('state:distanzmatrix'), kv('state:projekte'), IW.karteLesen().catch(() => null)]); if (!sd) return null
    const ziele = IW.zieleAus(weeks, sd.baustellenAdr || {}, P.orteAus(sd.baustellenAdr, projekte)), orte = [...new Set([...P.orteAus(sd.baustellenAdr, projekte), ...ziele.keys()])], km = tank ? W.kmAusAnfragen(F.leitstandAus(F.norm(tank)).anfragen) : []
    return { km, kmMatrix: (await P.gemesseneWege({ sd, orte, km, eintraege: (matrix && matrix.eintraege) || null, ziele, karte })).kmMatrix, kmh: R.FAHRT_REGEL.kmh, bett: ((r) => ({ km: r.kandidatAbKm, min: r.kandidatAbMinuten }))(P.regelnAus(regeln, null)) }
  })().catch((e) => { console.warn('[wege] nicht gelesen', e); return null })
  wegeGemerkt = { am: jetzt, p }; p.then((x) => { if (!x) wegeGemerkt = null })
  return p
}
