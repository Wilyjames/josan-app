// Les Fälle 7 à 25 (scripts d'origine : ausfuhr/f/f4a.js, f4b.js, f4.js ; maquette-1222/echt/rechnen/f/f6.js, f6b.js, f7.js).
// Livre FAELLE_B = { faelle, nichtGelesen: [{ sorte, grund }] } : un cas qu'on ne peut pas lire est dit, il n'efface pas les autres.
// Attend FW (outils de la première moitié), et WO, FUNKNAME (f/a8.js). MELDTYP (rappels).
import { magasin } from '../schluessel.js'
import { kernMerk } from '../kern/merk.js'
import { hilfen } from '../faelle/hilfe.js'
import * as BE from '../faelle/betrieb.js'
import { BETRIEB } from '../faelle/betrieb.js'
import * as NA from '../faelle/nachlauf.js'
import { NACHLAUF } from '../faelle/nachlauf.js'
import * as BU from '../faelle/buero.js'
import { BUERO } from '../faelle/buero.js'
import { neuerAuftrag } from '../faelle/auftrag.js'   // O1 (planspiel:neuer_auftrag_1223)

/** Le mot d'une sorte illisible. Pas `fn.name` : le build raccourcit les noms, et la page disait « T », « E » (vu dans l'app montée, 23.12.). */
export const SORTE_WORT = new Map([[BE.fahrzeugBedarf, 'Fahrzeug benötigt'], [BE.schaden, 'Panne oder Schaden'], [BE.pflicht, 'Pflicht vor dem Einsatz'], [BE.nachweis, 'Nachweis abgelaufen'], [BE.material, 'Material nicht bereit'],
  [NA.lnFehlt, 'Leistungsnachweis fehlt'], [NA.lnPruefen, 'Leistungsnachweis zu prüfen'], [NA.tankbeleg, 'Tankbeleg fehlt'], [NA.tankanfrage, 'Tankanfrage offen'], [NA.rechnung, 'Rechnung fehlt'], [NA.antrag, 'Antrag offen'],
  [BU.unterkunft, 'Unterkunft'], [BU.dokument, 'Dokument-Auffälligkeit'], [BU.ohneLv, 'Stunden ohne LV-Position'], [BU.aufgabe, 'Aufgabe überfällig'], [BU.ohneRecht, 'Rolle ohne Recht'], [BU.feierabend, 'Schicht nicht beendet'], [BU.planaenderung, 'Planänderung'], [BU.lohn, 'Lohn'], [neuerAuftrag, 'Neuer Auftrag']])

/** Une lecture à part qui échoue rend null : le cas qui en dépend le dit. */
const lese = async (fn) => { try { return await fn() } catch { return null } }
export async function extraLesen(K) {
  const [entscheidungen, kandidaten, vertretung, todos, FP, haeuser] = await Promise.all([
    lese(() => K.alle('unterkunft_entscheidungen')), lese(() => K.alle('unterkunft_kandidaten', 'id')), lese(async () => { const r = await (await import('../../../zwillingRegler/laden.js')).katalogLesen(); return r && Array.isArray(r.vertretungen) ? r.vertretungen : null }),
    lese(async () => { const { todoRepository } = await import('../../../todo/repository.js'); const u = await todoRepository.uebersicht(); return u && Array.isArray(u.todos) ? u.todos : null }),
    lese(async () => (await import('../../../../lib/storage.js')).sGet('state:fuhrpark', null)),
    lese(async () => { const [uk, st, lf] = await Promise.all([import('../../../unterkunft/repository.js'), import('../../../../lib/storage.js'), import('../../../../lib/leseFehler.js')]); const l = await uk.unterkunftRepository.liste(); return lf.leseFehlerFuer(uk.UNTERKUNFT_KEY) || !st.frischGelesen(uk.UNTERKUNFT_KEY) ? null : l }),   // les lits déjà pris : sinon « kein Haus gebucht » pour qui en a un
  ])
  return { entscheidungen, kandidaten, vertretung, todos, FP, haeuser }
}
/** Une fois par passage : la première vague (wellen.js) la commence avant que les maisons soient prêtes. */
export const extraEinmal = (K) => K.einmal('faelle_b:extra', () => extraLesen(K))
/** Les cas, l'un après l'autre. `X` : { K, FW, H, E }. */
export async function faelleBauen(X, liste = [...BETRIEB, ...NACHLAUF, ...BUERO, neuerAuftrag], atmen = null) {
  const faelle = [], nichtGelesen = []
  for (const fn of liste) { try { const f = fn(X); if (f) faelle.push(f) } catch (e) { nichtGelesen.push({ sorte: SORTE_WORT.get(fn) || fn.name, grund: String((e && e.message) || e).slice(0, 160) }) } if (atmen) await atmen() }
  return { faelle, nichtGelesen }
}
export const teil = {
  name: 'faelle_b', braucht: ['FW', 'BAU', 'ABL', 'Q', 'WO', 'FUNKNAME', 'VERLAUF', 'MELDTYP'], liefert: ['FAELLE_B'],
  tabellen: ['zwilling_fakten', 'unterkunft_entscheidungen', 'unterkunft_kandidaten', 'zwilling_vertretung', 'app_state#state:fuhrpark', 'app_state#state:koordination', ...magasin(['state:unterkunft']), 'schichten', 'schicht_zeilen', 'uhr'],
  async rechne(K) {
    // FW peut venir d'un passage d'avant : la mémoire du moteur est celle de CE passage
    const [E, merk] = await Promise.all([extraEinmal(K), kernMerk(K)]), FW = { ...K.FW, kernR: (e, o) => K.FW.kernR(e, { ...o, merk }), WO: K.WO, FP: E.FP, funktion: K.FUNKNAME }
    return { FAELLE_B: await faelleBauen({ K, FW, H: hilfen(K, FW), E }, undefined, () => new Promise((r) => setTimeout(r, 0))) }
  },
}
