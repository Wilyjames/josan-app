// Script d'origine : ausfuhr/f/m6.js (première partie). Coûts et recettes par Baustelle, lus comme l'écran « Kosten und Erlöse » (WIRT), et ses modules (WL, WM).
// Une seule lecture par passage, partagée avec le Teil `kosten` (K.einmal). Tombée : WIRT = null, « nicht gelesen ». Un profil sans droit aux montants : aucun coût n'est lu.
export const teil = {
  name: 'wirtschaft', braucht: [], liefert: ['WL', 'WM', 'WIRT'],
  tabellen: ['app_state', 'kv_zeilen', 'app_config', 'plan_wochen', 'schichten', 'schicht_zeilen', 'statistik_kv_eintraege', 'rechnung_kv_eintraege', 'rest_kv_eintraege', 'kraftstoff_wochen', 'kraftstoff_kv_eintraege', 'unterkunft_kv_eintraege', 'planung_kv_eintraege', 'ist_zeiten', 'lohnkosten_kv_perioden'],
  // les clés qu'il lit vraiment, relevées sur le monde inventé (chefin) : une autre clé tombée ne le touche pas
  // `state:lohnkosten` (somme par Baustelle) manque exprès, comme dans `kosten` : la garde de la paie (rechte.test.js) ne l'admet pas ici
  schluessel: ['app:stammdaten', 'plan:*', 'state:erloeszuordnung', 'state:finanzen', 'state:fuelreq', 'state:fuelwk', 'state:fuhrpark', 'state:ist', 'state:kundenkataloge', 'state:material', 'state:nachtraege', 'state:personalakte', 'state:projekte', 'state:rechnreg', 'state:rechnungzuordnung', 'state:statistik', 'state:statistik_entscheidungen', 'state:statistik_wirtschaftregeln', 'state:tankbelegzuordnung', 'state:unterkunft', 'state:unterkunft_vertraege', 'state:unterkunft_zahlungen', 'state:unterkunft_zuordnungen', 'state:verwaltung'],
  async rechne(K) {
    const [WL, WM, WG, { oder }] = await Promise.all([import('../../../planspiel1215/host/wirtschaftLesen1222.js'), import('../../../planspiel1215/host/wirtschaftModell1222.js'),
      import('../../../planspiel1215/host/wirtschaftGeld1222.js'), import('../../../statistik/baustellenKosten1222.js')])
    const kosten = WG.betraegeSicht(K.profil).darf === true
    return { WL, WM, WIRT: (await K.einmal(`wirtschaft:${kosten}`, () => oder(() => WL.wirtschaftLesen({ heute: K.heute, kosten })))) ?? null }
  },
}
