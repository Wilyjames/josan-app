// PLANSPIEL-FASSUNG, DIRECT (C2-NICHT-GELESEN, 23.12.2026). Script d'origine : ausfuhr/f/a8.js. WO : la semaine en cours comme monde du moteur ; KO : le moteur « beste Kombination » ; FUNKNAME : le nom d'une fonction.
//  Écart voulu : l'essai du script sur une Schicht choisie à la main (‹semaine|8|1›) ne livrait rien, il disparaît.
export const teil = {
  name: 'wochenwelt', braucht: ['EIN'], liefert: ['WO', 'KO', 'FUNKNAME'], tabellen: [],
  async rechne(K) {
    const [OZ, KO, ER] = await Promise.all([import('../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'), import('../../../planspiel1215/host/plan1222/optimum/kombination.js'), import('../../../planspiel1215/host/plan1222/simkern/ereignisse.js')])
    const w = OZ.wocheHolen(K.EIN)
    if (!w.gelesen) throw new Error(w.grund || 'Wochenplan: nicht gelesen')
    return { WO: w, KO, FUNKNAME: ER.funktionName }
  },
}
