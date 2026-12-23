// Script d'origine : ausfuhr/f/m6.js (première partie). Coûts et recettes par Baustelle, lus comme l'écran « Kosten und Erlöse » (WIRT), et ses modules (WL, WM).
// Une seule lecture par passage, partagée avec le Teil `kosten` (K.einmal). Tombée : WIRT = null, « nicht gelesen ». Un profil sans droit aux montants : aucun coût n'est lu.
import { magasin } from '../schluessel.js'
import { merkVon } from '../hilfe/innenLauf.js'
import { liestGruppe } from '../lesesicht.js'
export const teil = {
  name: 'wirtschaft', behaelt: true, braucht: [], gern: ['Q'], liefert: ['WL', 'WM', 'WIRT'],   // `quellen` pose la Durchführung et la porte des confirmations (lib/woche.js) : calculés avant lui, les coûts sont faux
  // la somme par Baustelle (clé lohnkosten) n'est pas nommée ici, comme dans `kosten` : la garde de la paie ne l'admet pas ; elle suit au battement de 5 min, par sa table
  // les Zusagen (conf, conf2, wa), comme `kosten` : la même lecture sert aux deux, ils se relisent ensemble
  tabellen: [...magasin(['app:stammdaten', 'plan:*', 'state:conf', 'state:conf2', 'state:wa', 'state:erloeszuordnung', 'state:finanzen', 'state:fuelreq', 'state:fuelwk', 'state:fuhrpark', 'state:ist', 'state:kundenkataloge', 'state:material', 'state:nachtraege', 'state:personalakte', 'state:projekte', 'state:rechnreg', 'state:rechnungzuordnung', 'state:statistik', 'state:statistik_entscheidungen', 'state:statistik_wirtschaftregeln', 'state:tankbelegzuordnung', 'state:unterkunft', 'state:unterkunft_vertraege', 'state:unterkunft_zahlungen', 'state:unterkunft_zuordnungen', 'state:verwaltung']),
    'app_config', 'plan_wochen', 'schichten', 'schicht_zeilen', 'statistik_kv_eintraege', 'rechnung_kv_eintraege', 'rest_kv_eintraege', 'kraftstoff_wochen', 'kraftstoff_kv_eintraege', 'unterkunft_kv_eintraege', 'planung_kv_eintraege', 'ist_zeiten', 'lohnkosten_kv_perioden', 'bestaetigung_kv_eintraege', 'schicht_bestaetigungen'],
  async rechne(K) {
    const [WL, WM, WG, { oder }] = await Promise.all([import('../../../planspiel1215/host/wirtschaftLesen1222.js'), import('../../../planspiel1215/host/wirtschaftModell1222.js'),
      import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../statistik/baustellenKosten1222.js')])
    const kosten = WG.betraegeSicht(K.profil).darf === true
    return { WL, WM, WIRT: (await K.einmal(`wirtschaft:${kosten}`, () => oder(async () => WL.wirtschaftLesen({ heute: K.heute, gleich: (await merkVon(K)).gleich, kosten, ...(liestGruppe(K.wer ?? K.profil) ? { gruppe: true } : {}) })))) ?? null }
  },
}
