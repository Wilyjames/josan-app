// Les noms passent par ablaufNamen.js (23.12.) : des phrases que le bureau comprend, les mêmes que l'écran « Abläufe ».
// Les catalogues de l'app, sans lecture de base (scripts d'origine : ausfuhr/f/a6.js et f/a9.js). Le nombre d'Abläufe suit les clés : app_config.
export const teil = {
  name: 'ablaufKatalog', braucht: [], liefert: ['K7', 'KH', 'S117', 'SP', 'K1216'], tabellen: ['app_config'],
  async rechne() {
    const [{ katalogLesbar }, K7, SP, S117, K1216] = await Promise.all([import('../ablaufNamen.js'), import('../../../planspiel1215/host/plan1222/ablaeufe/katalog700.js'), import('../../../signale1216/signalPlan.js'), import('../../../planspiel1215/host/plan1222/simkern/signale117.js'), import('../../../planspiel1215/lesen/ablaeufeV2_1216.gen.json')])
    return { K7, KH: katalogLesbar(K7.katalogHeute()), S117, SP, K1216: katalogLesbar(K1216.default || K1216) }
  },
}
