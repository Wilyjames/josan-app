// Weitere Räume der Häuser Finanzen, Statistik und Zwilling (form/raeumePlus.js). Zwei Schlüssel, die es schon gibt: planspiel:wirtschaft_1222 (Weg des Geldes, Geplant und
// erreicht) und planspiel:ville_prognose_1222 (Was eingetroffen ist, Versprochen und gehalten). AUS: kein Raum, keine Lesung. LECTURE SEULE.
// Beträge nur mit dem Recht darauf (betraegeSicht) ; der Plan nur mit dem Recht auf den Plan. Keine Lohn-Angabe wird hier gelesen.
// PLUS = { finanzen?, statistiker?, zwilling? } : je Haus { stufen, objekte }, von bauer/haeuser.js angehängt. Als `gern` : die Stadt öffnet, ohne darauf zu warten.
import { magasin } from '../schluessel.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
import { wirtschaftAn } from '../../../planspiel1215/host/wirtschaft1222.js'
import { villePrognoseAn } from '../../../planspiel1215/host/plan1222/ville-prognose/schalter.js'
import { geldRaum, wirkungRaum, eingetroffenRaum, versprochenRaum, zusammen } from '../form/raeumePlus.js'
const WOCHEN = 8
const leseOder = async (f) => { try { return (await f()) ?? null } catch (e) { console.warn('[planspiel-fassung] raeumePlus', String((e && e.message) || e).slice(0, 120)); return null } }

export const teil = {
  name: 'raeumePlus', behaelt: true, braucht: ['Q'], gern: ['WIRT', 'STAMM'], liefert: ['PLUS'],
  tabellen: [...magasin(['state:unterkunft', 'state:unterkunft_vertraege', 'state:unterkunft_zahlungen', 'state:unterkunft_zuordnungen', 'state:material', 'state:statistik_befunde', 'state:statistik_entscheidungen', 'state:conf2', 'state:wa', 'state:antraege']),
    'app_config', 'unterkunft_kv_eintraege', 'statistik_kv_eintraege', 'rest_kv_eintraege', 'bestaetigung_kv_eintraege', 'antraege_kv_eintraege', 'event_log'],
  async rechne(K, { an = schalterAn } = {}) {
    const da = (n) => (K.werte.has(n) ? K.werte.get(n) : null), baustellen = (da('STAMM') || {}).baustellen || [], PLUS = {}
    await Promise.all([geld(K, da, baustellen, an, PLUS), rueck(K, baustellen, an, PLUS)])
    return { PLUS }
  },
}

async function geld(K, da, baustellen, an, PLUS) {
  if (!wirtschaftAn(an)) return
  const { betraegeSicht } = await import('../../../planspiel1215/host/wirtschaftGeld1222.js')
  if (betraegeSicht(K.profil).darf !== true) return
  const { geldwegLesen, TUEREN } = await import('../../../planspiel1215/host/plan1222/wirtschaft/geldwegLesen.js'), W = da('WIRT')
  // Kosten und Erlös sind in diesem Durchgang schon gelesen (Teil `wirtschaft`): nie ein zweites Mal
  const r = await leseOder(() => geldwegLesen({ heute: K.heute }, { tueren: { ...TUEREN, wirtschaft: async () => W || { bild: null, regeln: null } } }))
  PLUS.finanzen = geldRaum({ bild: r && r.bild, gebunden: r && r.gebunden, baustellen }); PLUS.statistiker = wirkungRaum({ tabelle: r && r.wirkung, baustellen })
}

async function rueck(K, baustellen, an, PLUS) {
  if (!villePrognoseAn(an)) return
  const [{ aktuellerLeser }, { prognoseLesen }, { schichtenLesen }, R, { versprechenAus }, { tagebuchLesen }, { LIVE_TAGE }] = await Promise.all([import('../../../v2/anschluss/sicht.js'), import('../../../planspiel1215/host/plan1222/ville-prognose/lesen.js'), import('../../../planspiel1215/host/plan1222/ville-prognose/fakten.js'),
    import('../../../planspiel1215/host/plan1222/ville-prognose/rueckblick.js'), import('../../../planspiel1215/host/plan1222/ville-prognose/promise.js'), import('../../../planspiel1215/host/plan1222/hand/tagebuchLesen.js'), import('../../../../lib/verlaufTabelle.js')])
  const leser = aktuellerLeser(); if (!(leser && leser.darf && leser.darf.plan)) return
  const [r, journal] = await Promise.all([leseOder(() => prognoseLesen({ _q: K.Q })), leseOder(tagebuchLesen)]), T = Math.floor(K.jetzt / 60000)
  let bilanz = null, versprechen = null
  if (r && r.weeks) { const F = schichtenLesen(r); bilanz = R.bilanz(F, R.geschlosseneWochen(F, T).slice(0, WOCHEN), T); versprechen = versprechenAus(journal, F, T) }
  PLUS.zwilling = zusammen(eingetroffenRaum({ bilanz, baustellen }), versprochenRaum({ versprechen, tage: LIVE_TAGE }))
}
