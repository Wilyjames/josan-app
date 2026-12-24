// L'intérieur de chaque Baustelle et de chaque personne (script d'origine : ausfuhr/s3.js, 75 s). Les sources sont lues une fois par domaine,
// les deux domaines en parallèle ; ensuite du calcul, par tranches de 12 ms. D'abord ce que la carte montre : les Baustellen et les
// personnes de la semaine en cours. STAMM = les deux listes (stamm.json du script).
import { innenViele, atemNeu } from '../innenViele.js'
import { merkVon, quellenVon, tankSelbst, vorlesen } from '../hilfe/innenLauf.js'
import { berlin } from '../kontext.js'
import { fallenFuer, worteFuer, davorVon } from '../hilfe/luecke.js'

const KEYS = ['conf', 'conf2', 'durchfuehrung', 'ln', 'wa', 'wa_ohne', 'antraege', 'sonstige_antraege', 'msgs', 'fuhrpark', 'fuelreq', 'fahrgemeinschaft', 'unterkunft', 'unterkunft_zuordnungen', 'verwaltung', 'dokumente', 'datencenter', 'dateien_status', 'baustellenfotos', 'rechnungzuordnung', 'psaq', 'buero']

/** Ceux de la semaine en cours d'abord ; l'ordre de départ sinon. */
export function zuerst(liste, schichten, montag, feld) {
  const sonntag = new Date(Date.parse(montag + 'T00:00:00Z') + 6 * 86400000).toISOString().slice(0, 10), da = new Set()
  for (const s of Array.isArray(schichten) ? schichten : []) if (s && s.datum >= montag && s.datum <= sonntag) for (const x of [].concat(s[feld] || [])) da.add(x && typeof x === 'object' ? x.id || x.ma : x)
  return [...liste.filter((x) => da.has(x.id)), ...liste.filter((x) => !da.has(x.id))]
}

const ORT = { bs: 'baustelle', ma: 'mitarbeiter' }
/**
 * Une clé est tombée : les Baustellen (ou les personnes) gardent leur dernière bonne lecture, avec son heure et le nom de ce qui manque.
 * → { bs?, ma?, luecke } à poser sur la lecture neuve, ou null s'il n'y a rien d'avant à montrer : le Teil échoue alors comme avant.
 */
export function halten({ keys, davor, heute }) {
  const aus = { luecke: {} }
  for (const [feld, ort] of Object.entries(ORT)) {
    const k = fallenFuer(ort, keys); if (!k.length) continue
    if (davor && davor.wert && ((davor.wert.luecke || {})[feld] || {}).seit === null) return null   // d'avant, ce côté n'était déjà pas lu
    if (!davor || !davor.wert || typeof davor.gelesen !== 'number') return null
    const l = (davor.wert.luecke || {})[feld], seit = l ? l.seit : davor.gelesen
    if (berlin(seit).tag !== heute) return null   // hier : « heute » y serait faux
    aus[feld] = davor.wert[feld]; aus.luecke[feld] = { fehlt: worteFuer(k), seit }
  }
  return aus
}

/**
 * Rien d'avant à montrer (première ouverture) : la ville s'ouvre quand même. Le côté touché (toutes les Baustellen, toutes les personnes) dit « nicht gelesen », avec ses
 * pièces (`raeume`) mais aucune chose ; l'autre côté reste ce qui vient d'être lu. Aucune valeur de la copie n'est montrée, donc aucun « 0 » faux.
 */
export function offenLassen({ keys, aus }) {
  const neu = { luecke: {} }
  for (const [feld, ort] of Object.entries(ORT)) {
    const k = fallenFuer(ort, keys); if (!k.length) continue
    const fehlt = worteFuer(k), raeume = (Object.values(aus[feld]).find((m) => m && m.achse) || {}).achse || null
    neu[feld] = Object.fromEntries(Object.keys(aus[feld]).map((id) => [id, { fehler: `${fehlt.join(', ')}: nicht gelesen`, raeume }])); neu.luecke[feld] = { fehlt, seit: null }
  }
  return neu
}

export const teil = {
  name: 'einzel', braucht: ['Q', 'IQ'], liefert: ['EINZEL', 'STAMM'],
  // relevé sur le banc, requête par requête : les clés du magasin (« state:… », la sonnette du serveur les nomme), puis les tables où elles vivent
  // uhr : une Schicht finie devient passée sans qu'aucune table ne change (C4-ABNAHME-3, M2)
  tabellen: ['uhr', ...KEYS.map((k) => 'app_state#state:' + k), 'app_state#app:stammdaten', 'psa_quittungen', 'plan_wochen', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'wochen_bestaetigungen', 'wochenplan_versand',
    ...['bestaetigung', 'durchfuehrung', 'antraege', 'fahrgemeinschaft', 'unterkunft', 'rechnung', 'dateien', 'kraftstoff', 'fuhrpark'].map((k) => k + '_kv_eintraege'), 'ln_kv_nachweise', 'chat_kv_nachrichten',
    'fahrzeuge', 'ausgangsdokumente', 'notifications', 'tagesbericht_tage', 'tagesbericht_eintraege', 'tagesbericht_zuordnungen'],
  async rechne(K, { gefallen = () => [], luecke = () => {} } = {}) {
    const { Q, IQ } = K
    if (!Array.isArray(IQ.baustellen)) throw new Error('Baustellen: nicht gelesen')
    if (!Array.isArray(IQ.mitarbeiter)) throw new Error('Mitarbeiter: nicht gelesen')
    await vorlesen(K).catch(() => {})   // demandé, pas attendu
    const o = { profil: K.profil, heute: K.heute, q: Q, quellen: await quellenVon(K), merk: await merkVon(K), uhr: K.uhr, jetzt: () => new Date(K.jetzt).toISOString() }
    const [bs, ma] = await Promise.all([innenViele('baustelle', o), innenViele('mitarbeiter', o)])
    const leer = (l) => Object.fromEntries(l.map((x) => [x.id, null])), aus = { bs: leer(IQ.baustellen), ma: leer(IQ.mitarbeiter) }, atmen = atemNeu()
    const eins = async (v, ziel, id) => {
      try { const r = await v.lies(id), m = r && r.modell && r.modell.modell1222; ziel[id] = m || { art: r && r.art, titel: r && r.modell && r.modell.titel } } catch (e) { ziel[id] = { fehler: String(e).slice(0, 120) } }
      await atmen()
    }
    for (const b of zuerst(IQ.baustellen, IQ.schichten, K.montag, 'baustelle')) await eins(bs, aus.bs, b.id)
    for (const m of zuerst(IQ.mitarbeiter, IQ.schichten, K.montag, 'ma')) await eins(ma, aus.ma, m.id)
    const tot = gefallen(), davor = davorVon(K, 'EINZEL'); let EINZEL = aus
    if (tot.length && tot[0] !== '*') {
      const h = halten({ keys: tot, davor, heute: K.heute })
      if (h) { EINZEL = { ...aus, ...h }; const s = Object.values(h.luecke).map((x) => x.seit); luecke(tot, { worte: worteFuer(tot), seit: s.length ? Math.min(...s) : null }) }
      else if (await tankSelbst(tot)) luecke(tot, { worte: worteFuer(tot), seit: null })   // rien d'avant : les lecteurs de l'intérieur disent eux-mêmes ce trou (K7)
      else { EINZEL = { ...aus, ...offenLassen({ keys: tot, aus }) }; luecke(tot, { worte: worteFuer(tot), seit: null }) }
    }
    return { EINZEL, STAMM: { baustellen: IQ.baustellen, mitarbeiter: IQ.mitarbeiter } }
  },
}
