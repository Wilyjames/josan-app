// Weitere Räume der Häuser Finanzen, Statistik, Zwilling und Geschäftsführung (form/raeumePlus.js). Drei Schlüssel, die es schon gibt: planspiel:wirtschaft_1222 (Weg des Geldes, Geplant und
// erreicht) und planspiel:ville_prognose_1222 (Was eingetroffen ist, Versprochen und gehalten),
// planspiel:ville_passation_1222 (Entschieden, Eilt). AUS: kein Raum, keine Lesung. LECTURE SEULE.
// Beträge nur mit dem Recht darauf (betraegeSicht) ; der Plan nur mit dem Recht auf den Plan. Keine Lohn-Angabe wird hier gelesen.
// PLUS = { finanzen?, statistiker?, zwilling?, chefin? } : je Haus { stufen, objekte }, von bauer/haeuser.js angehängt. Als `gern` : die Stadt öffnet, ohne darauf zu warten.
import { magasin } from '../schluessel.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
import { wirtschaftAn } from '../../../planspiel1215/host/wirtschaft1222.js'
import { villePrognoseAn } from '../../../planspiel1215/host/plan1222/ville-prognose/schalter.js'
import { villePassationAn } from '../../../planspiel1215/host/plan1222/ville-passation/schalter.js'
import { schritteRaum, eilRaum, ausgesetztRaum, geldRaum, wirkungRaum, eingetroffenRaum, versprochenRaum, zusammen } from '../form/raeumePlus.js'
const WOCHEN = 8, LEITUNG = new Set(['chefin', 'master'])   // nur für den Satz im leeren Raum ; was gelesen wird, entscheidet der Server
const leseOder = async (f) => { try { return (await f()) ?? null } catch (e) { console.warn('[planspiel-fassung] raeumePlus', String((e && e.message) || e).slice(0, 120)); return null } }

export const teil = {
  name: 'raeumePlus', behaelt: true, braucht: ['Q'], gern: ['WIRT', 'STAMM', 'STUNDE', 'AUTO'], liefert: ['PLUS'],
  tabellen: [...magasin(['state:unterkunft', 'state:unterkunft_vertraege', 'state:unterkunft_zahlungen', 'state:unterkunft_zuordnungen', 'state:material', 'state:statistik_befunde', 'state:statistik_entscheidungen', 'state:conf2', 'state:wa', 'state:antraege']),
    'app_config', 'unterkunft_kv_eintraege', 'statistik_kv_eintraege', 'rest_kv_eintraege', 'bestaetigung_kv_eintraege', 'antraege_kv_eintraege', 'event_log', 'zwilling_autonomie', 'zwilling_regler_verlauf'],
  async rechne(K, { an = schalterAn } = {}) {
    const da = (n) => (K.werte.has(n) ? K.werte.get(n) : null), baustellen = (da('STAMM') || {}).baustellen || [], PLUS = {}
    await Promise.all([geld(K, da, baustellen, an, PLUS), rueck(K, da, baustellen, an, PLUS)])
    const aus = await ausgesetzt(K, da); if (aus.stufen.length) PLUS.zwilling = zusammen(...(PLUS.zwilling ? [PLUS.zwilling] : []), aus)
    return { PLUS }
  },
}

/** Was nach zwei Fehlern angehalten ist: dieselbe Lesung wie der Teil `autopilot` (nur die Leitung hat sie), dieselbe Regel wie die bisherige Ansicht. */
async function ausgesetzt(K, da) {
  const A = da('AUTO'), autonomie = K.Q && K.Q.autonomie; if (!A || !autonomie) return ausgesetztRaum([])
  const { aufstiegModell, seitAenderung } = await import('../../../planspiel1215/host/plan1222/ville-autopilot/aufstieg.js')
  return ausgesetztRaum(aufstiegModell(autonomie, { seit: seitAenderung({ regler: K.Q.regler, seit: A.seit }, { jetzt: K.jetzt }) }).ausgesetzt)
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

async function rueck(K, da, baustellen, an, PLUS) {
  const vor = villePrognoseAn(an), pass = villePassationAn(an); if (!vor && !pass) return
  const [{ aktuellerLeser }, { tagebuchLesen }] = await Promise.all([import('../../../v2/anschluss/sicht.js'), import('../../../planspiel1215/host/plan1222/hand/tagebuchLesen.js')])
  const leser = aktuellerLeser(); if (!(leser && leser.darf && leser.darf.plan)) return
  const journal = await leseOder(tagebuchLesen), raeume = await Promise.all([vor ? prognose(K, journal, baustellen) : null, pass ? passation(K, da, journal, baustellen, PLUS) : null])
  PLUS.zwilling = zusammen(...raeume.filter(Boolean))
}
async function prognose(K, journal, baustellen) {
  const [{ prognoseLesen }, { schichtenLesen }, R, { versprechenAus }, { LIVE_TAGE }] = await Promise.all([import('../../../planspiel1215/host/plan1222/ville-prognose/lesen.js'), import('../../../planspiel1215/host/plan1222/ville-prognose/fakten.js'),
    import('../../../planspiel1215/host/plan1222/ville-prognose/rueckblick.js'), import('../../../planspiel1215/host/plan1222/ville-prognose/promise.js'), import('../../../../lib/verlaufTabelle.js')])
  const r = await leseOder(() => prognoseLesen({ _q: K.Q })), T = Math.floor(K.jetzt / 60000); let bilanz = null, versprechen = null
  if (r && r.weeks) { const F = schichtenLesen(r); bilanz = R.bilanz(F, R.geschlosseneWochen(F, T).slice(0, WOCHEN), T); versprechen = versprechenAus(journal, F, T) }
  return zusammen(eingetroffenRaum({ bilanz, baustellen }), versprochenRaum({ versprechen, tage: LIVE_TAGE, teil: !LEITUNG.has(K.profil) }))
}
async function passation(K, da, journal, baustellen, PLUS) {
  const [{ faelleAus }, { eilige }, { DROLE_LABEL }] = await Promise.all([import('../../../planspiel1215/host/plan1222/ville-passation/wirkung.js'), import('../../../planspiel1215/host/plan1222/ville-passation/traeger.js'), import('../../../../lib/roles.js')]), S = da('STUNDE')
  PLUS.chefin = eilRaum({ matrix: K.Q.regler && K.Q.regler.matrix, ketten: K.Q.dossiers && K.Q.dossiers.ketten, eilige, wort: (p) => DROLE_LABEL[p] || p })
  return schritteRaum({ faelle: faelleAus(journal, { schichten: S && S.schichten, heute: K.heute }), baustellen, teil: !LEITUNG.has(K.profil) })
}
