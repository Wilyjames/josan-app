// Bauer „zeit“ → Z_zeit : die Messreihen des Registers der Vorhersagen (Ursprung: bauer/zeit-bauen.py). Die Rechnung steht in ../form/zeit.js.
// Quellen: planspiel_zeit_lesen_1223 (Schichten und Ist-Zeiten, gezählt, mit den Rechten des Kontos), CONF2 und WA (Antworten, dieselbe Zählung wie Z_ged),
// state:fuelreq, state:tankbelegzuordnung und state:unterkunft_entscheidungen über die Türen der App, Z_kom (was die App selbst festgehalten hat).
// Jede Quelle darf fehlen: Ihr Teil ist dann null, und `nichtGelesen` sagt, warum. Beträge der Tankanfragen nur für Profile, die sie in der App sehen (ich.js: tank).
import * as Z from '../form/zeit.js'
import { antwortenAus } from '../form/ged.js'
import { magasin } from '../schluessel.js'
import { ichVon } from '../ich.js'
const ZU = 'für dein Profil nicht sichtbar', NG = 'nicht gelesen'

export const teil = {
  name: 'zeit', braucht: ['D1', 'IQ'], gern: ['CONF2', 'WA', 'Z_kom'], liefert: ['Z_zeit'],
  tabellen: ['schichten', 'schicht_zeilen', 'ist_zeiten', 'kraftstoff_kv_eintraege', 'unterkunft_entscheidungen', ...magasin(['state:fuelreq', 'state:tankbelegzuordnung', 'state:unterkunft_entscheidungen'])],
  async rechne(K) {
    const [{ namensSchluessel, splitUhrzeit }, { arbzgArbeitsMinuten }, { schluesselLesen, oder }, FR, UK] = await Promise.all([import('../../../../lib/format.js'), import('../../../../lib/pauseRegel.js'), import('../../../statistik/baustellenKosten1222.js'), import('../../../kraftstoff/fuelreqRein.js'), import('../../../unterkunft/entscheidungRoh.js')])
    const da = (n) => (K.werte.has(n) ? K.werte.get(n) : null), nichtGelesen = {}, tankDarf = ichVon(K.profil).tank, plusTag = Z.plus(K.montag, 6)
    const [{ data: roh, error }, tank, zu, uk] = await Promise.all([K.sb.rpc('planspiel_zeit_lesen_1223', { p_bis: plusTag }), tankDarf ? oder(() => schluesselLesen('state:fuelreq', {})) : null, tankDarf ? oder(() => schluesselLesen('state:tankbelegzuordnung', {})) : null, oder(() => schluesselLesen('state:unterkunft_entscheidungen', {}))])
    if (error || !roh) throw new Error('planspiel_zeit_lesen_1223: ' + ((error && (error.message || error.code)) || NG))
    const darf = roh.darf || {}, fehlt = (was, zu) => { nichtGelesen[was] = zu ? ZU : NG; return null }
    const namen = new Map(), ids = new Map(), orte = new Map(), M = K.IQ.mitarbeiter || []
    K.D1.ma.forEach((m, i) => { const k = namensSchluessel((M[i] || {}).name || m.n); if (k && !namen.has(k)) namen.set(k, i) }); M.forEach((m, i) => ids.set(String(m.id), i)); K.D1.bs.forEach((b, i) => { const k = namensSchluessel(b.n); if (k && !orte.has(k)) orte.set(k, i) })
    const bsI = (n) => orte.get(namensSchluessel(n)) ?? -1, kom = da('Z_kom'), CONF2 = da('CONF2'), WA = da('WA'), montag = K.montag
    const min = (t) => +t.slice(0, 2) * 60 + +t.slice(3), netto = (uhr) => { const [a, b] = splitUhrzeit(uhr); if (!a || !b) return null; const d = min(b) - min(a); return arbzgArbeitsMinuten(d <= 0 ? d + 1440 : d) }   // ohne Pause, wie die Kette der Woche und der Rechenkern
    const plan = roh.plan ? Z.planTeil(roh.plan, { montag, netto, kette: kom && kom.kette }) : fehlt('plan', darf.plan === false)
    const ist = roh.ist ? Z.istTeil(roh.ist, roh.gemeldet, { montag, einsaetze: plan && plan.einsaetze }) : fehlt('ist', darf.ist === false); if (plan) delete plan.einsaetze
    const antw = CONF2 && WA ? Z.antwTeil(antwortenAus(CONF2, WA, (k, n) => namen.get(k) ?? namen.get(namensSchluessel(n)) ?? -1, bsI), Object.values(WA).filter((t) => Z.tagB(t)).length) : fehlt('antw')
    const T = !tankDarf || darf.tank === false ? fehlt('tank', true) : tank ? Z.tankTeil(FR.leitstandAus(FR.norm(tank)).anfragen, { platz: (id) => ids.get(String(id)) ?? -1, bsI, geaendert: roh.tank, belege: zu && darf.belege !== false ? Object.values(zu) : null, montag }) : fehlt('tank')
    const bett = darf.bett === false ? fehlt('bett', true) : uk ? Z.bettTeil(UK.ukEntscheidungenAus(uk), UK.ukKandidatenAus(uk)) : fehlt('bett')
    return { Z_zeit: { stand: `${K.heute}T${K.uhr}`, heute: K.heute, montagHeute: montag, plan, ist, antw, tank: T, bett, app: Z.appTeil(kom) || fehlt('app'), nichtGelesen } }
  },
}
