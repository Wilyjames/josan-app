// K10 · « Décisions en direct » : les vraies Zusagen, Absagen et choix des 14 derniers jours, avec leur raison. Pas de script d'origine :
// l'ancienne page ne lisait jamais la raison. Lecture seule ; les droits sont ceux du serveur pour ce profil.
import { glocke } from '../schluessel.js'
import { josanWahlen, JOSAN_AKTIONEN } from '../../../../lib/assistent/auftragWahl.js'
import { antwortenAus, stadtWahlen, unterkunftWahlen, zwillingWahlen, wahlenZusammen, VERLAUF_AKTIONEN, TAGE_ZURUECK } from '../entschieden.js'
const VERLAUF_VOLL = ['chefin', 'master', 'teamleiter', 'qm']   // les autres profils reçoivent zéro ligne du Verlauf, sans erreur
const SCHLUESSEL = ['app:stammdaten', 'state:conf2', 'state:unterkunft_entscheidungen']
// Une décision prise depuis la ville sonne par la clé qu'elle change ; le Verlauf lui-même ne sonne pas. D'où les clés que les Handgriffe écrivent :
// elles réveillent ce Teil, il ne les lit pas. Une décision d'ailleurs suit au battement ('uhr', une minute).
const KLINGEL = ['plan:*', 'state:conf', 'state:wa', 'state:antraege', 'state:sonstige_antraege', 'state:ketten', 'state:koordination', 'state:fuhrpark', 'state:fahrgemeinschaft', 'state:fahrgemeinschaften', 'state:fahrgemeinschaft_vorschlaege', 'state:unterkunft', 'state:unterkunft_zuordnungen', 'state:material', 'state:projekte', 'state:nachtraege', 'state:lnanfragen', 'state:warueck', 'state:monatsabschluss']
export const teil = {
  name: 'entschieden', braucht: [], gern: ['STUNDE', 'RECHTE'], liefert: ['ENTSCHIEDEN'],
  tabellen: [...glocke([...SCHLUESSEL, ...KLINGEL]), 'event_log', 'zwilling_auftraege', 'schicht_bestaetigungen', 'unterkunft_entscheidungen', 'uhr'],
  schluessel: SCHLUESSEL, kopieSelbst: ['state:conf2', 'state:unterkunft_entscheidungen', ...KLINGEL],
  async rechne(K) {
    const [{ sGet }, { leseFehlerFuer }, { namensSchluessel }, V, { verlaufGanzAus }, H, { ablaufName, schrittName, istLohnAblauf }, { innenStammdatenLesen }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/leseFehler.js'), import('../../../../lib/format.js'), import('../../../../lib/verlaufTabelle.js'), import('../../../../lib/verlaufGanzAus.js'),
      import('../../../planspiel1215/host/plan1222/hand/tagebuch.js'), import('../../../planspiel1215/host/plan1222/motor/_form.js'), import('../../../planspiel1215/host/innen.js')])
    const nichtGelesen = [], fehlt = (was, weil) => { nichtGelesen.push({ was, weil }); return null }, jetzt = K.jetzt, weilVon = (e) => (e && (e.gesperrt || e.code === '42501' || (e.cause && e.cause.code === '42501')) ? 'für dein Profil nicht sichtbar' : 'nicht gelesen')
    // une lecture tombée rend le dernier état connu : il ne compte pas comme lu
    const kv = async (key, was) => { try { const v = await sGet(key, null); return leseFehlerFuer([key]) ? fehlt(was, 'nicht gelesen') : v || {} } catch (e) { return fehlt(was, weilVon(e)) } }
    const verlauf = async () => {
      const was = 'Entscheidungen aus der Stadt', sicht = K.werte.has('RECHTE') ? ((K.RECHTE.sicht || {}).event_log || null) : null
      if (verlaufGanzAus()) return fehlt(was, 'Der Verlauf ist in der App ausgeschaltet')
      if (sicht === 'zu') return fehlt(was, 'für dein Profil nicht sichtbar')
      try {
        const r = await V.tabelleGezielt({ aktionen: [...H.TAGEBUCH_AKTIONEN, ...VERLAUF_AKTIONEN, ...JOSAN_AKTIONEN], von: new Date(jetzt - TAGE_ZURUECK * 864e5).toISOString() })
        if (sicht === 'teil' || (sicht == null && !VERLAUF_VOLL.includes(K.wer ?? K.profil))) { fehlt(was, 'für dein Profil nur zum Teil sichtbar'); if (!r.eintraege.length) return null }
        if (r.abgeschnitten) fehlt(was, 'nur die neuesten sind gelesen')
        return r.eintraege
      } catch (e) { return fehlt(was, weilVon(e)) }
    }
    const zwilling = async () => {
      const r = await K.sb.rpc('zwilling_auftraege_lesen', {}).then((x) => x, (error) => ({ error })), was = 'Antworten auf Vorschläge des Zwillings'
      return r.error ? fehlt(was, r.error.code === '55000' ? 'Die Ausführung ist in der App ausgeschaltet' : weilVon(r.error)) : Array.isArray(r.data) ? r.data.filter((a) => !istLohnAblauf(a.ablauf)) : fehlt(was, 'nicht gelesen')
    }
    const [conf2, uk, log, auf, st] = await Promise.all([kv('state:conf2', 'Antworten auf Schichten'), kv('state:unterkunft_entscheidungen', 'Entscheidungen zur Unterkunft'), verlauf(), zwilling(), innenStammdatenLesen().catch(() => ({}))])
    if (!conf2 && !uk && !log && !auf) throw new Error('Antworten und Entscheidungen nicht gelesen')
    const A = conf2 && antwortenAus(conf2, { jetzt, montag: K.montag, mitarbeiter: st.mitarbeiter || [], schluessel: namensSchluessel }), messung = K.werte.has('STUNDE') ? H.messungAus(K.STUNDE) : null
    if (A && !st.mitarbeiter) fehlt('Namen zu den Antworten', 'nicht gelesen')
    const wahlen = wahlenZusammen(stadtWahlen(log, { tagebuchAus: H.tagebuchAus, messung }, { jetzt }), josanWahlen(log, { jetzt, tage: TAGE_ZURUECK }), uk && unterkunftWahlen(Array.isArray(uk.entscheidungen) ? uk.entscheidungen : [], { jetzt }), zwillingWahlen(auf, { jetzt, nameVon: (a) => [ablaufName(a.ablauf), schrittName(a.ablauf, a.schritt)].filter(Boolean).join(', ') }))
    return { ENTSCHIEDEN: { um: new Date(jetzt).toISOString(), tage: TAGE_ZURUECK, ...(A || { antworten: null, weggelassen: 0, jeArt: null, absagen8: null, gruende: null }), wahlen, nichtGelesen } }
  },
}
