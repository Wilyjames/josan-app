// L'intérieur de chaque Baustelle et de chaque personne (script d'origine : ausfuhr/s3.js, 75 s). Les sources sont lues une fois par domaine,
// les deux domaines en parallèle ; ensuite du calcul, par tranches de 12 ms. D'abord ce que la carte montre : les Baustellen et les
// personnes de la semaine en cours. STAMM = les deux listes (stamm.json du script).
import { innenViele, atemNeu } from '../innenViele.js'
import { merkVon, quellenVon, tankZeuge, vorlesen } from '../hilfe/innenLauf.js'

const KEYS = ['conf', 'conf2', 'durchfuehrung', 'ln', 'wa', 'wa_ohne', 'antraege', 'sonstige_antraege', 'msgs', 'fuhrpark', 'fuelreq', 'fahrgemeinschaft', 'unterkunft', 'unterkunft_zuordnungen', 'verwaltung', 'dokumente', 'datencenter', 'dateien_status', 'baustellenfotos', 'rechnungzuordnung', 'psaq', 'buero']

/** Ceux de la semaine en cours d'abord ; l'ordre de départ sinon. */
export function zuerst(liste, schichten, montag, feld) {
  const sonntag = new Date(Date.parse(montag + 'T00:00:00Z') + 6 * 86400000).toISOString().slice(0, 10), da = new Set()
  for (const s of Array.isArray(schichten) ? schichten : []) if (s && s.datum >= montag && s.datum <= sonntag) for (const x of [].concat(s[feld] || [])) da.add(x && typeof x === 'object' ? x.id || x.ma : x)
  return [...liste.filter((x) => da.has(x.id)), ...liste.filter((x) => !da.has(x.id))]
}

export const teil = {
  name: 'einzel', braucht: ['Q', 'IQ'], liefert: ['EINZEL', 'STAMM'],
  // relevé sur le banc, requête par requête : les clés du magasin (« state:… », la sonnette du serveur les nomme), puis les tables où elles vivent
  // uhr : une Schicht finie devient passée sans qu'aucune table ne change (C4-ABNAHME-3, M2)
  tabellen: ['uhr', ...KEYS.map((k) => 'app_state#state:' + k), 'app_state#app:stammdaten', 'psa_quittungen', 'plan_wochen', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'wochen_bestaetigungen', 'wochenplan_versand',
    ...['bestaetigung', 'durchfuehrung', 'antraege', 'fahrgemeinschaft', 'unterkunft', 'rechnung', 'dateien', 'kraftstoff', 'fuhrpark'].map((k) => k + '_kv_eintraege'), 'ln_kv_nachweise', 'chat_kv_nachrichten',
    'fahrzeuge', 'ausgangsdokumente', 'notifications', 'tagesbericht_tage', 'tagesbericht_eintraege', 'tagesbericht_zuordnungen'],
  kopieSelbst: ['state:fuelreq'],   // les lecteurs de l'intérieur le disent eux-mêmes (tankZeuge)
  async rechne(K) {
    const { Q, IQ } = K, tankGefallen = tankZeuge(K)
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
    await tankGefallen()
    return { EINZEL: aus, STAMM: { baustellen: IQ.baustellen, mitarbeiter: IQ.mitarbeiter } }
  },
}
