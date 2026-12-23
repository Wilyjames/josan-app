// C2-ANSCHLUSS-PLAN lot 3 · ce que la page ne lisait jamais : vor Ort, Sicherungspläne, Ziele, Aufgaben, Notation, Prüfung der Einsatzleitung, Planungsfälle, Dossiers, Akten, texte des Tagesberichte, dringende Nachrichten.
// Lecture seule. Chaque source est lue pour elle-même : l'une tombe, les autres restent, et la page nomme celle qui manque. Un profil sans l'écran de l'app ne demande rien.
import { magasin } from '../schluessel.js'
const SCHLUESSEL = { plaene: 'state:projektierung_index', koordination: 'state:koordination', notation: 'state:notation', kontrolle: 'state:elkontrolle', faelle: 'state:planungsfaelle', dossiers: 'state:dossiers', akten: 'state:akten',
  durch: 'state:durchfuehrung', abwesenheiten: 'state:antraege', antraege: 'state:sonstige_antraege' }
/** L'écran de l'app où chacun lit cette source ; il faut l'un d'eux. */
export const SCHIRME = Object.freeze({ plaene: ['plan'], koordination: ['todosall', 'todos', 'ziele'], notation: ['notation'], kontrolle: ['durchfuehrung'], faelle: ['unbest'], dossiers: ['entscheidungen'], akten: ['projekte'], durch: ['durchfuehrung'], abwesenheiten: ['abwesenheiten'], antraege: ['antr'] })
const zustand = (e) => (String((e && e.code) || '') === '42501' || /keine berechtigung/i.test(String((e && e.message) || '')) ? 'zu' : 'nicht')
export const teil = {
  name: 'anschluss', braucht: ['IQ'], gern: ['RECHTE'], liefert: ['ANSCHLUSS'],
  tabellen: [...magasin(Object.values(SCHLUESSEL)), 'ma_checkin_status', 'tagesbericht_tage', 'tagesbericht_eintraege', 'team_alle_nachrichten', 'team_alle_gelesen'],
  schluessel: Object.values(SCHLUESSEL), kopieSelbst: Object.values(SCHLUESSEL),
  async rechne(K) {
    const [{ sGetStand }, R, { sichtVon, LEITUNG }, { anschlussBauen }, { notationFuerMa, notationRegelnMitStandard }, { dossierSichtbar }] = await Promise.all([import('../../../../lib/storage.js'), import('../../../../lib/roles.js'), import('../rechte.js'), import('../anschluss/dinge.js'), import('../../../notation/logic.js'), import('../../../../lib/smart/dossierBestand.js')])
    const rechte = K.werte.has('RECHTE') ? K.werte.get('RECHTE') : null, sicht = R.ansichtenVon(K.profil), stand = {}, wert = {}
    const los = [
      ...Object.entries(SCHLUESSEL).map(async ([q, key]) => {
        if (!SCHIRME[q].some((v) => sicht.includes(v)) || sichtVon(rechte, key) === 'zu') { stand[q] = 'zu'; return }
        try { const r = await sGetStand(key, null); stand[q] = r.gefallen ? 'nicht' : 'da'; wert[q] = r.wert } catch (e) { stand[q] = zustand(e) }
      }),
      ...[['checkin', 'ma_status_lesen', { p_seit: K.montag }, true], ['berichte', 'planspiel_tagesberichte_kurz_1223', { p_tage: 7 }, LEITUNG.includes(K.profil)], ['team', 'team_alle_lesen', { p_seit: new Date(Date.parse(K.heute + 'T00:00:00Z') - 14 * 864e5).toISOString() }, true]].map(async ([q, rpc, p, darf]) => {
        if (!darf) { stand[q] = 'zu'; return }
        try { const { data, error } = await K.sb.rpc(rpc, p); stand[q] = error ? zustand(error) : data == null ? 'zu' : 'da'; wert[q] = data } catch (e) { stand[q] = zustand(e) }
      }),
    ]
    await Promise.all(los)
    const N = wert.notation || {}, start = notationRegelnMitStandard(N.regeln).startwert, ev = Array.isArray(N.bewertungEreignisse) ? N.bewertungEreignisse : [], ma = [...new Set(ev.map((x) => x && x.mitarbeiterId).filter(Boolean))]
    const ko = wert.koordination || {}, wort = (r) => R.DROLE_LABEL[r] || ''
    const ANSCHLUSS = anschlussBauen({ weeks: K.IQ.weeks || [], mitarbeiter: K.IQ.mitarbeiter || [], heute: K.heute, montag: K.montag, profil: K.profil, stand, ...wert, ziele: ko.ziele, todos: ko.todos, zieleSehen: sicht.includes('ziele'), alleAufgaben: sicht.includes('todosall'),
      antraege: (wert.antraege || {}).antraege,   // state:sonstige_antraege est un objet, state:antraege une liste
      dossiers: (Array.isArray(wert.dossiers) ? wert.dossiers : []).filter((d) => dossierSichtbar(d, K.profil)), noten: ma.map((id) => [id, notationFuerMa(ev, id, start).gesamt]) }, wort)
    return { ANSCHLUSS }
  },
}
