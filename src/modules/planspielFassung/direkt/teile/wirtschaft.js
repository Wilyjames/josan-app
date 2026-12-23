// Script d'origine : ausfuhr/f/m6.js (première partie). Coûts et recettes par Baustelle, lus comme l'écran « Kosten und Erlöse » (WIRT), et ses modules (WL, WM).
// Une seule lecture par passage, partagée avec le Teil `kosten` (K.einmal). Tombée : WIRT = null, « nicht gelesen ». Un profil sans droit aux montants : aucun coût n'est lu.
import { merkVon } from '../hilfe/innenLauf.js'
export const teil = {
  name: 'wirtschaft', braucht: [], liefert: ['WL', 'WM', 'WIRT'],
  tabellen: ['app_state', 'kv_zeilen', 'app_config', 'plan_wochen', 'schichten', 'schicht_zeilen', 'statistik_kv_eintraege', 'rechnung_kv_eintraege', 'rest_kv_eintraege', 'kraftstoff_wochen', 'kraftstoff_kv_eintraege', 'unterkunft_kv_eintraege', 'planung_kv_eintraege', 'ist_zeiten', 'lohnkosten_kv_perioden'],
  async rechne(K) {
    const [WL, WM, WG, { oder }] = await Promise.all([import('../../../planspiel1215/host/wirtschaftLesen1222.js'), import('../../../planspiel1215/host/wirtschaftModell1222.js'),
      import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../statistik/baustellenKosten1222.js')])
    const kosten = WG.betraegeSicht(K.profil).darf === true
    return { WL, WM, WIRT: (await K.einmal(`wirtschaft:${kosten}`, () => oder(async () => WL.wirtschaftLesen({ heute: K.heute, gleich: (await merkVon(K)).gleich, kosten })))) ?? null }
  },
}
