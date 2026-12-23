// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT · BAUER « kern » → Z_kern (C2-SIM-KERN, 23.12.2026). Scripts d'origine : bauer/welt-bauen.py, uhr-eins.py, f/x2.js.
//  La semaine est lue par le chemin du démarrage de l'app (v2Zufuhr.js), fraîche à chaque passage ; le monde est celui du moteur de l'app (simkern/lesen.js).
//  Une seule heure : K.jetzt (uhr-eins.py réécrivait les heures après coup ; ici il n'y en a qu'une, rien à réécrire).
//  Une source tombée reste `null` dans le monde : le moteur le dit (« nicht gelesen »), jamais un 0. Rien n'est écrit.
// ============================================================
import { kernWelt, scheinZeiten } from '../kern/welt.js'
import { kernSchalter } from '../kern/schalter.js'
import { kernFaelle, faelleKurz } from '../kern/faelle.js'

const oder = (p, sonst = null) => Promise.resolve().then(p).then((x) => x ?? sonst, () => sonst)

/** L'état de l'app pour ce passage : { weeks, sd, … fuhrpark, material, unterkuenfte, fuehrerscheine }. Partagé par les Bauer d'un passage. */
export const standLesen = (K) => K.einmal('kern:stand', async () => {
  const Z = await import('../../../../lib/v2Zufuhr.js')
  const [w, mehr] = await Promise.all([Z.v2WocheLaden(), oder(() => Z.v2ZusatzLaden({ an: () => true, sofort: true }), {})])
  if (!w || !Array.isArray(w.weeks) || !w.weeks.length) throw new Error('Wochenplan: nicht gelesen')
  return { ...w, ...(mehr || {}) }
})

/** Le monde avec les identifiants de l'app : { welt, namen, fremd, schein, mehrdeutig, nichtGelesen, wk, stand }. */
export const weltRoh = (K) => K.einmal('kern:roh', async () => {
  const [stand, S, V, zeit] = await Promise.all([standLesen(K), import('../../../planspiel1215/host/plan1222/simkern/lesen.js'), import('../../../v2/anschluss/echt.js'), import('../../../v2/kern/zeit.js')])
  const w = S.weltLesen(stand, [K.montag]); if (!w.gelesen) throw new Error(w.grund)
  const woche = stand.weeks.find((x) => V.montagVon(x) === K.montag), akten = stand.fuehrerscheine && typeof stand.fuehrerscheine === 'object' ? Object.keys(stand.fuehrerscheine) : []
  const zeiten = [...w.welt.engagements.map((e) => e.segment.bis), zeit.berlinMinuten(zeit.plusTage(K.montag, 6), '23:59'), zeit.berlinMinuten(zeit.plusTage(K.montag, 7), '00:00')], je = new Map(), bei = (id, t) => { if (!je.has(t)) je.set(t, S.scheinVon(stand, t)); return je.get(t)(id) }
  return { welt: w.welt, namen: Object.fromEntries(w.namen), fremd: w.fremd, schein: scheinZeiten(akten, bei, zeiten), mehrdeutig: [...w.mehrdeutig], nichtGelesen: w.nichtGelesen, wk: woche ? String(woche.tag) : 'neu:' + K.montag, stand }
})

export const teil = {
  name: 'kern', braucht: ['IQ', 'D1', 'KENN'], gern: ['FAELLE', 'KOSTENWELT'], liefert: ['Z_kern'],
  tabellen: ['plan_wochen', 'plan_bloecke', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'wochen_bestaetigungen', 'app_state', 'kv_zeilen', 'kraftstoff_kv_eintraege'],
  async rechne(K) {
    const [roh, st, geld, tol, zeit, karte] = await Promise.all([weltRoh(K), import('../../../../lib/storage.js'), import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../kraftstoff/wegToleranz.js'), import('../../../v2/kern/zeit.js'), import('../../../../lib/schalterKarte.js')])
    const darf = geld.betraegeSicht(K.profil).darf   // les prix du contrat et les coûts : seulement avec le droit aux montants, comme dans l'app
    const kosten = K.werte.has('KOSTENWELT') ? K.werte.get('KOSTENWELT') : null   // le Teil « kosten » a déjà tout lu : ces trois lectures ne servent que sans lui
    const [tank, projekte, wirt] = kosten ? [null, null, null] : await Promise.all([oder(() => st.sGet('state:fuelreq', null)), darf ? oder(() => st.sGet('state:projekte', null)) : null,
      darf ? oder(() => K.einmal('wirtschaft', async () => (await import('../../../planspiel1215/host/wirtschaftLesen1222.js')).wirtschaftLesen({ heute: K.heute }))) : null])
    const jetzt = Math.floor(K.jetzt / 60000), sd = roh.stand.sd || {}, zahl = (x) => (x == null || x === '' || !Number.isFinite(Number(x)) ? null : Number(x))
    const faelle = kernFaelle({ faelle: K.werte.has('FAELLE') ? K.werte.get('FAELLE') : null, welt: roh.welt, wk: roh.wk, heute: K.heute, sonntag: zeit.plusTage(K.montag, 6), jetzt, tagVon: zeit.tagVon })
    const mitSchalter = { ...roh, welt: { ...roh.welt, schalter: kernSchalter(karte.readFromKarte()) } }
    return { Z_kern: kernWelt(mitSchalter, { heute: K.heute, jetzt, wk: roh.wk, haeuser: K.D1, kennung: K.KENN, stamm: K.IQ.mitarbeiter, anfragen: tank && tank.anfragen, projekte, karten: wirt && wirt.bild ? wirt.bild.projekte : null,
      tarif: { verbrauch: zahl(sd.verbrauch), preis: zahl(sd.preis), toleranz: tol.wegToleranzWert((tank && tank.verbrauchRegeln) || {}) }, kosten, faelle: (k) => faelleKurz(faelle, k) }) }
  },
}
