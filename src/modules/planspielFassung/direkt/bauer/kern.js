// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · BAUER « kern » → Z_kern (C2-SIM-KERN, 23.12.2026). Scripts d'origine : bauer/welt-bauen.py, uhr-eins.py, f/x2.js.
//  La semaine vient d'APPSTAND (Teil « appstand » : l'état de l'app, relu à chaque passage, ce qui n'est pas lu y est null) ; le monde est celui du moteur de l'app (simkern/lesen.js).
//  Une seule heure : K.jetzt (uhr-eins.py réécrivait les heures après coup ; ici il n'y en a qu'une, rien à réécrire).
//  Une source tombée reste `null` dans le monde : le moteur le dit (« nicht gelesen »), jamais un 0. Rien n'est écrit.
// ============================================================
import { kernWelt, scheinZeiten } from '../kern/welt.js'
import { kernSchalter } from '../kern/schalter.js'
import { kernFaelle, faelleKurz, faelleDanach, ohneSchichten } from '../kern/faelle.js'

/** Une clé du magasin : { wert, gefallen }. Tombée = dit dans « nicht gelesen », jamais une liste vide qui passerait pour « rien ». */
const lies = (st, key) => st.sGetStand(key, null).then((r) => (r && r.gefallen ? { wert: null, gefallen: true } : { wert: (r && r.wert) ?? null, gefallen: false }), () => ({ wert: null, gefallen: true }))

/** Le monde d'une semaine avec les identifiants de l'app : { welt, namen, fremd, schein, mehrdeutig, nichtGelesen, wk, stand }. */
export const weltRoh = (K, montag = K.montag) => K.einmal('kern:roh:' + montag, async () => {
  const stand = K.APPSTAND, [S, V, zeit] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/lesen.js'), import('../../../v2/anschluss/echt.js'), import('../../../v2/kern/zeit.js')])
  const w = S.weltLesen(stand, [montag]); if (!w.gelesen) throw new Error(w.grund)
  const woche = stand.weeks.find((x) => V.montagVon(x) === montag), akten = stand.fuehrerscheine && typeof stand.fuehrerscheine === 'object' ? Object.keys(stand.fuehrerscheine) : []
  const zeiten = [...w.welt.engagements.map((e) => e.segment.bis), zeit.berlinMinuten(zeit.plusTage(montag, 6), '23:59'), zeit.berlinMinuten(zeit.plusTage(montag, 7), '00:00')], je = new Map(), bei = (id, t) => { if (!je.has(t)) je.set(t, S.scheinVon(stand, t)); return je.get(t)(id) }
  return { welt: w.welt, namen: Object.fromEntries(w.namen), fremd: w.fremd, schein: scheinZeiten(akten, bei, zeiten), mehrdeutig: [...w.mehrdeutig], nichtGelesen: w.nichtGelesen, wk: woche ? String(woche.tag) : 'neu:' + montag, stand }
})
/** La semaine d'après : { montag, sonntag, kern, grund }. `kern` a la forme entière de Z_kern avec `heute` = son lundi ; la page le donne tel quel à son Rechner
 *  (los({ kern })), rien d'autre à changer. Ses identifiants courts sont à lui : on retrouve chacun par `p` et `f`, comme cette semaine. Semaine jamais planifiée,
 *  ou présente dans le plan mais pas lue : `kern` null et la raison, jamais une semaine vide qui passerait pour « alles in Ordnung ». */
export async function naechsteWoche(K, bauen) {
  const { plusTage } = await import('../../../v2/kern/zeit.js'), montag = plusTage(K.montag, 7), kopf = { montag, sonntag: plusTage(montag, 6) }
  try {
    const roh = await weltRoh(K, montag)
    if (!roh.wk.startsWith('neu:')) return { ...kopf, schichten: roh.welt.engagements.filter((e) => String(e.engagementId).startsWith(roh.wk + '|')).length, kern: bauen(roh, montag), grund: null }
    const [pl, h] = await Promise.all([import('../../../../data/repositories/planung.js'), import('../motoren/hilfen.js')]), index = await pl.planungRepository.listWeeks().catch(() => null)
    return { ...kopf, kern: null, grund: h.wochenStand({ montag, wochen: L(roh.stand.weeks), gefallen: [], index }) === 'fehlt' ? 'Für die nächste Woche gibt es noch keinen Plan.' : 'Die nächste Woche ist nicht gelesen.' }
  } catch (e) { console.error(e); return { ...kopf, kern: null, grund: 'Die nächste Woche ist nicht gelesen.' } }
}
const L = (x) => (Array.isArray(x) ? x : [])

export const teil = {
  name: 'kern', braucht: ['IQ', 'APPSTAND', 'D1', 'KENN'], gern: ['FAELLE', 'KOSTENWELT', 'WIRT'], liefert: ['Z_kern'],
  // la semaine, les personnes et les coûts arrivent par ce qu'il lui faut ; ici ce qu'il lit lui-même : les clés, les Tankanfragen, les contrats, et l'heure
  tabellen: ['app_config', 'plan_wochen', 'app_state#state:fuelreq', 'app_state#state:projekte', 'kraftstoff_kv_eintraege', 'statistik_kv_eintraege', 'uhr'],
  kopieSelbst: ['state:fuelreq', 'state:projekte'],   // lies() le dit déjà : « Entfernungen », « Verträge » nicht gelesen
  async rechne(K) {
    const [roh, st, geld, tol, zeit, karte] = await Promise.all([weltRoh(K), import('../../../../lib/storage.js'), import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../kraftstoff/wegToleranz.js'), import('../../../v2/kern/zeit.js'), import('../../../../lib/schalterKarte.js')])
    const darf = geld.betraegeSicht(K.profil).darf   // les prix du contrat et les coûts : seulement avec le droit aux montants, comme dans l'app
    const kosten = K.werte.has('KOSTENWELT') ? K.werte.get('KOSTENWELT') : null, NICHTS = { wert: null, gefallen: false }   // le Teil « kosten » a déjà tout lu : ces lectures ne servent que sans lui
    const [T, V] = kosten ? [NICHTS, NICHTS] : await Promise.all([lies(st, 'state:fuelreq'), darf ? lies(st, 'state:projekte') : NICHTS]), tank = T.wert, projekte = V.wert, wirt = darf && K.werte.has('WIRT') ? K.werte.get('WIRT') : null
    const jetzt = Math.floor(K.jetzt / 60000), sd = roh.stand.sd || {}, zahl = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x))
    const faelle = kernFaelle({ faelle: K.werte.has('FAELLE') ? K.werte.get('FAELLE') : null, welt: roh.welt, wk: roh.wk, heute: K.heute, sonntag: zeit.plusTage(K.montag, 6), jetzt, tagVon: zeit.tagVon })
    const mitSchalter = (roh) => ({ ...roh, nichtGelesen: [...roh.nichtGelesen, ...(T.gefallen ? ['Entfernungen'] : []), ...(V.gefallen ? ['Verträge'] : [])], welt: { ...roh.welt, schalter: kernSchalter(karte.readFromKarte()) } })
    const bauen = (r, heute, kennung, f) => kernWelt(mitSchalter(r), { heute, jetzt, wk: r.wk, haeuser: K.D1, kennung, stamm: K.IQ.mitarbeiter, anfragen: tank && tank.anfragen, projekte, karten: wirt && wirt.bild ? wirt.bild.projekte : null,
      tarif: { verbrauch: zahl(sd.verbrauch), preis: zahl(sd.preis), toleranz: tol.wegToleranzWert((tank && tank.verbrauchRegeln) || {}) },
      kosten: K.werte.has('KOSTENWELT') ? K.werte.get('KOSTENWELT') : null, faelle: (k) => faelleKurz(f, k) })
    const naechste = await naechsteWoche(K, (r, montag) => bauen(r, montag, ohneSchichten(K.KENN), kernFaelle({ faelle: faelleDanach(K.werte.has('FAELLE') ? K.werte.get('FAELLE') : null), welt: r.welt, wk: r.wk, heute: montag, sonntag: zeit.plusTage(montag, 6), jetzt, tagVon: zeit.tagVon })))
    return { Z_kern: { ...bauen(roh, K.heute, K.KENN, faelle), naechste } }
  },
}
