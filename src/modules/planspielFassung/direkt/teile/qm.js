// QM : das Leitwerk des Quality Managers („Läuft alles so, wie es soll?“, Auftrag vom 23.12.2026, 18:59). Gerechnet wird in audit/qmLeitwerk.js, derselben Funktion wie in der QM-Übersicht der App.
// Seine Liste ist die von FILES, also genau die des Servers ; das Register der Abweichungen kommt durch die Tür der App. Wer seine Liste nicht sehen darf, bekommt nichts, mit Grund.
import { magasin } from '../schluessel.js'
const KEY = 'state:nichtkonformitaeten'
export const teil = {
  name: 'qm', braucht: ['FILES'], liefert: ['QM'], tabellen: [...magasin([KEY]), 'uhr'], kopieSelbst: [KEY],   // gefallen heißt hier „nicht gelesen“, nie leer
  async rechne(K) {
    const f = K.FILES.qm || {}; if (!Array.isArray(f.faelle)) return { QM: { ng: f.grund || 'nicht gelesen' } }
    const [{ qmLeitwerk }, SG] = await Promise.all([import('../../../audit/qmLeitwerk.js'), import('../../../../lib/storage.js')])
    let reg; try { const r = await SG.sGetStand(KEY, null); reg = r.gefallen ? null : Array.isArray(r.wert) ? r.wert : r.wert == null ? [] : null } catch { reg = null }
    return { QM: qmLeitwerk(f.faelle, { heute: K.heute, abweichungen: reg, profil: K.wer ?? K.profil }) }
  },
}
