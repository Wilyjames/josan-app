// C2-ANSCHLUSS-PLAN lot 3 · ce que la page ne lisait jamais : vor Ort, Sicherungspläne, Ziele, Aufgaben, Notation, Prüfung der Einsatzleitung, Planungsfälle, Dossiers, Akten, texte des Tagesberichte, dringende Nachrichten ; lot 5 : Wochenbilanz, Gruppe der Disposition.
// Lecture seule. Chaque source est lue pour elle-même : l'une tombe, les autres restent, et la page nomme celle qui manque. Un profil sans l'écran de l'app ne demande rien.
import { magasin } from '../schluessel.js'
import { torLaden } from './woche.js'
import { maStatus, teamLesen, vierzehnTage } from '../maStatus.js'
import { readFromKarte } from '../../../../lib/schalterKarte.js'
import { REGEL, vorabRpc } from '../../../../lib/refusVorab1218.js'
import { planGeoeffnetAn } from '../../../ma-design/planGeoeffnet1224.js'
import { bedarfOffen, planBedarfAn } from '../../../projektierung/planBedarf1225.js'
/** Ce que « alles lesen » n'ouvre pas : sans le droit de la personne, aucune demande, et l'état dit « zu ». */
const NUR_MIT = { checkin: REGEL.PLAN_SCHREIBEN, berichte: REGEL.TAGESBERICHT_KURZ }
const SCHLUESSEL = { plaene: 'state:projektierung_index', koordination: 'state:koordination', notation: 'state:notation', kontrolle: 'state:elkontrolle', faelle: 'state:planungsfaelle', dossiers: 'state:dossiers', akten: 'state:akten',
  durch: 'state:durchfuehrung', abwesenheiten: 'state:antraege', antraege: 'state:sonstige_antraege' }
/** L'écran de l'app où chacun lit cette source ; il faut l'un d'eux. */
export const SCHIRME = Object.freeze({ plaene: ['plan'], koordination: ['todosall', 'todos', 'ziele'], notation: ['notation'], kontrolle: ['durchfuehrung'], faelle: ['unbest'], dossiers: ['entscheidungen'], akten: ['projekte'], durch: ['durchfuehrung'], abwesenheiten: ['abwesenheiten'], antraege: ['antr'] })
const zustand = (e) => (String((e && e.code) || '') === '42501' || /keine berechtigung/i.test(String((e && e.message) || '')) ? 'zu' : 'nicht')
/** Tout ce que l'écran « Wochenbilanz » lit, avec ses fonctions : la porte de confirmation, les refus, les absences et leurs exceptions. Une seule manque → pas de nombre. */
async function bilanzLesen(K, sicht, darf) {
  if (!sicht.includes('bilanz') || darf('state:antraege') === 'zu') return ['zu', null]
  const [{ sGetStand }, { bilanzAbschnitte }, { abwesenheitsPruefer }, { bestaetigungRepository }, { wochenStatus }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js'), import('../../../abwesenheit/deckung.js'), import('../../../bestaetigung/repository.js'), import('../../../bestaetigung/logic.js')])
  const { tag } = await torLaden(K), week = tag && (K.IQ.weeks || []).find((w) => w && w.tag === tag); if (!week) return tag ? ['nicht', null] : ['da', null]
  const [a, f, { conf, conf2 }] = await Promise.all([sGetStand('state:antraege', null), sGetStand('state:verwaltung', null), bestaetigungRepository.list(tag)]); if (a.gefallen || f.gefallen) return ['nicht', null]
  const freigaben = Object.fromEntries(Object.values((f.wert || {}).urlaubFreigaben || {}).filter((x) => x && x.antragId).map((x) => [x.antragId, x])), weg = abwesenheitsPruefer({ antraege: a.wert || [], freigaben, monday: week.monday }), st = wochenStatus(week, conf || {}, conf2 || {})
  return ['da', { week, abschnitte: bilanzAbschnitte(K.profil), abwesend: (e) => !!weg(e), abgelehnt: (e) => (st.get(e.id) || {}).st === 'abgelehnt' }]
}
export const teil = {
  name: 'anschluss', braucht: ['IQ'], gern: ['RECHTE'], liefert: ['ANSCHLUSS'],
  tabellen: [...magasin(Object.values(SCHLUESSEL)), 'ma_checkin_status', 'ma_plan_geoeffnet', 'tagesbericht_tage', 'tagesbericht_eintraege', 'team_alle_nachrichten', 'team_alle_gelesen', 'dispo_gruppe_nachrichten', 'dispo_gruppe_vermerke', 'dispo_gruppe_erledigt', 'smart_vorbereitungen', 'schicht_bestaetigungen', ...magasin(['state:conf', 'state:conf2', 'state:verwaltung', 'state:material'])],
  schluessel: Object.values(SCHLUESSEL), kopieSelbst: Object.values(SCHLUESSEL),
  async rechne(K) {
    const [{ sGetStand }, R, { sichtVon, LEITUNG }, { anschlussBauen }, { notationFuerMa, notationRegelnMitStandard }, { dossierSichtbar }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js'), import('../rechte.js'), import('../anschluss/dinge.js'), import('../../../notation/logic.js'), import('../../../../lib/smart/dossierBestand.js')])
    const rechte = K.werte.has('RECHTE') ? K.werte.get('RECHTE') : null, sicht = R.ansichtenVon(K.profil), stand = {}, wert = {}, seit = vierzehnTage(K.heute)   // un jour, pas un instant : la demande part d'avance (vorrat.gen.js)
    const los = [
      ...Object.entries(SCHLUESSEL).map(async ([q, key]) => {
        if (!SCHIRME[q].some((v) => sicht.includes(v)) || sichtVon(rechte, key) === 'zu') { stand[q] = 'zu'; return }
        try { const r = await sGetStand(key, null); stand[q] = r.gefallen ? 'nicht' : 'da'; wert[q] = r.wert } catch (e) { stand[q] = zustand(e) }
      }),
      ...[['checkin', 'ma_status_lesen', { p_seit: K.montag }, true], ['berichte', 'planspiel_tagesberichte_kurz_1223', { p_tage: 7 }, LEITUNG.includes(K.profil)], ['team', 'team_alle_lesen', { p_seit: seit }, true], ['gruppe', 'dispo_gruppe_lesen', { p_seit: seit }, sicht.includes('showroom')], ['josan', 'smart_vorbereitungen_lesen', {}, sicht.includes('assistent')],
        ['geoeffnet', 'ma_plan_geoeffnet_lesen', { p_tags: [...new Set((K.IQ.weeks || []).map((w) => w && w.tag).filter(Boolean))] }, planGeoeffnetAn() && sicht.includes('unbest')]].map(async ([q, rpc, p, darf]) => {
        if (!darf) { stand[q] = q === 'geoeffnet' ? 'aus' : 'zu'; return }   // geoeffnet : clé éteinte ou profil qui ne voit pas les Zusagen → rien n'est demandé, rien n'est dit
        if (q === 'josan' && readFromKarte()['smart.dauerauftrag_server'] !== 'ein') { stand[q] = 'aus'; return }   // die App selbst zeigt es dann nicht
        try { const { data, error } = await (q === 'checkin' ? maStatus(K) : q === 'team' || q === 'gruppe' ? teamLesen(K, rpc) : NUR_MIT[q] ? vorabRpc(rpc, NUR_MIT[q], () => K.sb.rpc(rpc, p)) : K.sb.rpc(rpc, p)); stand[q] = error ? zustand(error) : data == null ? 'zu' : 'da'; wert[q] = data } catch (e) { stand[q] = zustand(e) }
      }),
    ]
    los.push(bilanzLesen(K, sicht, (k) => sichtVon(rechte, k)).then(([s, w]) => { stand.bilanz = s; wert.bilanz = w }, (e) => { stand.bilanz = zustand(e) }),
      K.sb.auth && K.sb.auth.getSession ? K.sb.auth.getSession().then((r) => { wert.ich = (((r.data || {}).session || {}).user || {}).id || '' }, () => {}) : null)
    await Promise.all(los)
    // das Lager nur, wenn ein Sicherungsplan Material verlangt ; nicht gelesen: dann steht dort nichts
    const imPlan = { weeks: K.IQ.weeks || [], heute: K.heute }; if (stand.plaene === 'da' && bedarfOffen(wert.plaene, imPlan).length) try { wert.plaene = await (await import('../../../projektierung/repository.js')).bedarfNachlesen(wert.plaene, imPlan) } catch { /* diese Pläne nennen dann keinen Bedarf */ }
    if (stand.plaene === 'da' && (Array.isArray(wert.plaene) ? wert.plaene : []).some((p) => p && p.bedarf) && planBedarfAn() && sichtVon(rechte, 'state:material') !== 'zu') try { const r = await sGetStand('state:material', null); if (!r.gefallen && r.wert && Array.isArray(r.wert.inventar)) wert.lager = r.wert } catch { /* siehe oben */ }
    const N = wert.notation || {}, start = notationRegelnMitStandard(N.regeln).startwert, ev = Array.isArray(N.bewertungEreignisse) ? N.bewertungEreignisse : [], ma = [...new Set(ev.map((x) => x && x.mitarbeiterId).filter(Boolean))]
    const ko = wert.koordination || {}, wort = (r) => R.DROLE_LABEL[r] || ''
    const ANSCHLUSS = anschlussBauen({ weeks: K.IQ.weeks || [], mitarbeiter: K.IQ.mitarbeiter || [], heute: K.heute, montag: K.montag, profil: K.profil, stand, ...wert, ziele: ko.ziele, todos: ko.todos, zieleSehen: sicht.includes('ziele'), alleAufgaben: sicht.includes('todosall'),
      antraege: (wert.antraege || {}).antraege,   // state:sonstige_antraege est un objet, state:antraege une liste
      dossiers: (Array.isArray(wert.dossiers) ? wert.dossiers : []).filter((d) => dossierSichtbar(d, K.profil)), noten: ma.map((id) => [id, notationFuerMa(ev, id, start).gesamt]) }, wort)
    return { ANSCHLUSS }
  },
}
