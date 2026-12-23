// La mémoire du Zwilling pour les moteurs 6, 8 et 9 : Vorschläge, réglages changés, cas résolus, heures par semaine, règle par Bereich.
// Les tables sont fermées à la session (42501) : une seule fonction serveur les compte (migration 20261223020000, lecture seule, sans personne).
// Sans elle, seules les heures par semaine se lisent encore (fonction existante) ; le reste est « nicht gelesen », jamais zéro.
// Le nombre de factures du registre, chacune une fois, sans les annulées ; seulement avec le droit aux Beträge. null = nicht gelesen.
export const rechnungenZahl = (g) => (g && Array.isArray(g.rows) ? new Set(g.rows.filter((r) => r && r.nr && !/^storn/i.test(String(r.status || ''))).map((r) => String(r.nr).trim())).size : null)
const still = (p) => p.then((r) => r ?? null, () => null)
const L = (x) => (Array.isArray(x) ? x : null)
import { leitungRpc } from '../nurLeitung.js'
export const teil = {
  name: 'motorenlesen', braucht: [], liefert: ['MOTLES'],
  tabellen: ['zwilling_auftraege', 'zwilling_regler_verlauf', 'zwilling_fakten', 'zwilling_kette_woche', 'zwilling_selbststaendigkeit', 'app_state#state:rechnreg', 'rechnung_kv_eintraege', 'plan_wochen', 'app_state#plan:index'],
  async rechne(K) {
    const { betraegeSicht } = await import('../../../planspiel1215/host/wirtschaftGeld1222.js')
    const [rechnungen, index] = await Promise.all([betraegeSicht(K.profil).darf ? still(K.einmal('motoren:rechnungen', () => import('../../../planspiel1215/host/innenFinanzenLesen1220.js').then((m) => m.JE_FINANZEN_1220.rechnreg()))).then(rechnungenZahl) : null,
      still(K.einmal('motoren:index', () => import('../../../../data/repositories/planung.js').then((m) => m.planungRepository.listWeeks()))).then(L)])
    const { data, error } = await leitungRpc(K, 'planspiel_motoren_lesen_1223')
    if (!error && data) return { MOTLES: { auftraege: L(data.auftraege), regler: L(data.regler), geloest: data.geloest || null, entscheidungen: data.entscheidungen ?? null, kette: L(data.kette), selbst: L(data.selbst), rechnungen, index, grund: null } }
    const k = await K.sb.rpc('zwilling_kette_woche_lesen')
    return { MOTLES: { auftraege: null, regler: null, geloest: null, entscheidungen: null, kette: k.error ? null : L((k.data || {}).zeilen), selbst: null, rechnungen, index, grund: String((error && (error.message || error.code)) || 'keine Antwort').slice(0, 160) } }
  },
}
