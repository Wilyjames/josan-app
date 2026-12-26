// ============================================================
//  LES PRIX DU MOTEUR, UNE SEULE RECETTE (26.12.2026) — la page de la ville (teile/kosten.js), les calculs de l'app (preiseLesen.js) et la nuit au serveur
//  (supabase/functions/zwilling-nacht/quellen.js) lisent chacun à leur façon ; ce fichier en fait la même chose pour tous. PUR (l'empreinte du cache de carte est asynchrone).
//  Résultat : la forme de plan1222/optimum/preise.js. Une source non lue (null) laisse le prix inconnu ; jamais 0, jamais un repli inventé. Paie : ni lue ni rendue.
// ============================================================
import * as W from './kostenWelt.js'
import { norm, leitstandAus, verbrauchRegelnAus } from '../../../kraftstoff/fuelreqRein.js'
import { wegToleranzWert } from '../../../kraftstoff/wegToleranz.js'
import { parameterMitStandard, regelMitKraftstoff } from '../../../unterkunft/entscheidung.js'
import { bekannteUnterkuenfte, NAEHE_TEXT } from '../../../unterkunft/erfahrung.js'
import { fahrtMitStandard } from '../../../standardwerte/katalog.js'
import { planungsDistanz, MATRIX_ART } from '../../../einsatzsteuerung/logic.js'
import { baustellenAdresse } from '../../../../lib/baustellen-adresse.js'
import { FAHRT_REGEL } from '../../../fahrgemeinschaft/fahrzeit.js'
import { zieleAus, wegeAufKarte } from '../../../planspiel1215/host/innenWege1223.js'

const liste = (x) => (Array.isArray(x) ? x : [])

/** Les paramètres du logement tels que stockés + la Weg-Toleranz du Tankgeld (comme unterkunftEntscheidungRegelnRepository.lesen). */
export const regelnAus = (gespeichert, tank) => ({ ...parameterMitStandard(gespeichert), wegToleranzProzent: tank ? wegToleranzWert(verbrauchRegelnAus(norm(tank))) : 0 })
/** La règle de trajet : celle du logement, sinon le Kraftstoff du parc, sinon le Standardwert. */
export function tarifVon({ regeln, sd, fuhrpark, satz, tank }) {
  const S = sd || {}, einst = (fuhrpark && fuhrpark.einstellungen) || {}
  const g = regeln ? regelMitKraftstoff(regeln, { verbrauchL100: Number(einst.verbrauchAuto) > 0 ? einst.verbrauchAuto : S.verbrauch, preisEurL: S.preis }) : null
  return W.tarifAus(satz ? fahrtMitStandard(g, satz) : g, { toleranzGelesen: !!tank })
}
/** Les distances mesurées qui complètent les Tankanfragen : la matrice du Wochenplan, puis les routes déjà mesurées de la carte. → { gemessen, auf } ; auf null : la carte n'est pas lue. */
export async function gemesseneWege({ sd, orte, km, eintraege, ziele, karte }) {
  const S = sd || {}, adressen = S.baustellenAdr || {}, klein = new Set(orte.map((o) => o.toLowerCase())), alle = [...orte, ...[...(ziele ? ziele.keys() : [])].filter((o) => !klein.has(String(o).toLowerCase()))]
  const messen = (von, ort) => { for (const nach of [baustellenAdresse(adressen, ort), ...liste(ziele && ziele.get(String(ort).trim().toLowerCase())), ort]) { const d = nach ? planungsDistanz(eintraege, { art: MATRIX_ART.MA_BAU, von, nach }) : null; if (d && d.rankfaehig) return d } return null }
  const gemessen = eintraege ? W.kmAusMatrix({ personen: S.mitarbeiter, orte: alle, km, messen }) : []
  const auf = karte && ziele ? await wegeAufKarte({ personen: S.mitarbeiter, orte: [...ziele.keys()], ziele, karte }) : null
  const da = new Set([...km, ...gemessen].map(([p, b]) => JSON.stringify([p, b.toLowerCase()])))
  return { auf, kmMatrix: [...gemessen, ...liste(auf).filter((x) => x.art === 'karte' && !da.has(JSON.stringify([x.id, x.ort.toLowerCase()]))).map((x) => [x.id, x.ort, x.km])] }
}
/** Le dernier prix payé par nuit, près de chaque Baustelle. */
export const naechteAus = (entscheidungen, orte, adressen) => (entscheidungen ? orte.map((ort) => { const u = bekannteUnterkuenfte({ entscheidungen, baustelle: ort, baustellenAdr: adressen }).find((x) => x.preisProNacht != null); return u ? [ort, u.preisProNacht, NAEHE_TEXT[u.naehe] || '', u.preisVom || null] : null }).filter(Boolean) : [])
export const orteAus = (adressen, projekte) => [...new Set([...Object.keys(adressen || {}), ...liste(projekte).flatMap((p) => liste(p && p.baustellen))].map((x) => String(x).trim()).filter(Boolean))]

/** Tout ensemble. `sd` : les Stammdaten entières (prix du litre, adresses) ; `regeln` : comme regelnAus ; `satz` : standardSatz ou null (clé éteinte). */
export async function preiseAus({ sd, fuhrpark, tank, regeln, matrix, uk, satz = null, karte = null, weeks = [], projekte = [] }) {
  if (!sd || !tank || !regeln) return null
  const ziele = zieleAus(weeks, sd.baustellenAdr || {}, orteAus(sd.baustellenAdr, projekte)), orte = [...new Set([...orteAus(sd.baustellenAdr, projekte), ...ziele.keys()])]
  const km = W.kmAusAnfragen(leitstandAus(norm(tank)).anfragen), { kmMatrix } = await gemesseneWege({ sd, orte, km, eintraege: (matrix && matrix.eintraege) || null, ziele, karte })
  return { km, kmMatrix, tarif: tarifVon({ regeln, sd, fuhrpark, satz, tank }), nacht: naechteAus(uk ? liste(uk.entscheidungen) : null, orte, sd.baustellenAdr || {}).map(([b, eur]) => [b, eur]),
    standard: satz ? { nacht: satz.nacht.wert, fahrzeug: satz.fahrzeug.wert } : null, bett: { km: regeln.kandidatAbKm, min: regeln.kandidatAbMinuten }, kmh: FAHRT_REGEL.kmh }
}
