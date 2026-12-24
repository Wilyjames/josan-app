// QM2 : Kontrollen, Audit und die Woche in Zahlen für das Leitwerk des Quality Managers (Auftrag vom 23.12.2026, 18:59, Lot 2). Gerechnet wird in audit/qmTeile2.js, wie in der QM-Übersicht der App.
// Die Wochen sind die des Leitstands (nicht der ganze Plan: Das wären bis zu 30 Lesungen), die Belege kommen durch die Tür der App. Eine Quelle, die fällt oder für das Profil zu ist, heißt „nicht gelesen“, nie leer.
import { magasin } from '../schluessel.js'
const KEYS = { lnState: 'state:ln', durchfuehrung: 'state:durchfuehrung', elkontrolle: 'state:elkontrolle', nks: 'state:nichtkonformitaeten', qualis: 'state:qualis' }
export const teil = {
  name: 'qmZwei', braucht: ['Q', 'FILES'], gern: ['RECHTE'], liefert: ['QM2'], tabellen: [...magasin([...Object.values(KEYS), 'state:dokumente']), 'zwilling_fakten', 'uhr'], kopieSelbst: [...Object.values(KEYS), 'state:dokumente'],   // gefallen heißt hier „nicht gelesen“, nie leer
  async rechne(K) {
    const f = K.FILES.qm || {}; if (!Array.isArray(f.faelle)) return { QM2: null }
    const [{ qmVergleich, darfQmWoche }, { qmKontrollen, qmAudit, qmWoche }, { qmStundenOhneLn }, SG, { sichtVon }, { dokumenteListeAbfrage }, { queryClient }] = await Promise.all([import('../../../audit/qmVergleich.js'), import('../../../audit/qmTeile2.js'), import('../../../audit/qmStunden.js'), import('../../../../lib/storage.js'), import('../rechte.js'), import('../../../../lib/dokument/listenLeser.js'), import('../../../../data/queryClient.js')])
    const R = K.werte.has('RECHTE') ? K.werte.get('RECHTE') : null, zu = (k) => sichtVon(R, k) === 'zu', LS = (K.Q || {}).leitstand || {}, heute = K.heute
    const lies = async (k, leer) => { if (zu(k)) return null; try { const r = await SG.sGetStand(k, null); return r.gefallen ? null : r.wert == null ? leer : r.wert } catch { return null } }
    const vergleich = !darfQmWoche(K.wer ?? K.profil) ? null : K.sb.rpc('planspiel_qm_woche_lesen', {}).then(({ data, error }) => (error ? null : qmVergleich(data)), () => null)   // ohne die Funktion am Server: „noch nicht gemessen“
    const [lnState, durchfuehrung, elkontrolle, nks, qualis, dokumente] = await Promise.all([lies(KEYS.lnState, {}), lies(KEYS.durchfuehrung, {}), lies(KEYS.elkontrolle, {}), lies(KEYS.nks, []), lies(KEYS.qualis, []), zu('state:dokumente') ? null : queryClient.fetchQuery(dokumenteListeAbfrage()).then((l) => (Array.isArray(l) ? l : null), () => null)])
    const weeks = Array.isArray(LS.weeks) ? LS.weeks : null, wochenFehlend = (LS.wochenGefallen || []).length, quellen = { weeks, wochenFehlend, lnState, durchfuehrung, elkontrolle, nks: Array.isArray(nks) ? nks : null, qualis: Array.isArray(qualis) ? qualis : null, dokumente }
    const woche = qmWoche({ abweichungen: quellen.nks, heute }), stunden = qmStundenOhneLn({ weeks, lnState, dokumente, heute })
    return { QM2: { vergleich: await vergleich, teile: [qmKontrollen({ ...quellen, heute }), qmAudit({ quellen, heute }), { ...woche, gelesen: woche.gelesen || stunden.wert != null, zahlen: [...(woche.zahlen || [{ name: 'Abweichungen', wert: null, einheit: '', vorwoche: null, leer: 'nicht gelesen' }]), stunden] }] } }
  },
}
