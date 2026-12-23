// Script d'origine : ausfuhr/f/g3.js. L'entrée du moteur (l'état lu par l'app, à la minute de la lecture) et ses trois premières réponses :
// le meilleur plan de la semaine, ce qui est rouge aujourd'hui, les buts possibles. Rien n'est lu ici : tout vient d'`appstand` (AS).
const pause = () => new Promise((ok) => setTimeout(ok, 0))   // l'écran respire entre deux calculs
import { kernMerk } from '../kern/merk.js'
export const teil = {
  name: 'eingang', braucht: ['AS'], liefert: ['EIN', 'SK', 'OZ', 'KATALOG', 'VORSCHLAG', 'HEUTEROT', 'ZIELE'],
  tabellen: ['uhr'],   // l'heure (ce qui est encore à venir) ; un changement du plan passe par AS
  async rechne(K) {
    const [EI, SK, OZ, KG] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/eingang.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'),
      import('../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'), import('../../../planspiel1215/lesen/ablaeufeKatalog1217.gen.json')])
    const KATALOG = KG.default || KG, stand = K.AS.appStand()
    if (!stand || !Array.isArray(stand.weeks)) throw new Error('Wochenplan nicht gelesen')   // lu mais vide : les moteurs répondent eux-mêmes « gelesen: false » avec leur raison
    const EIN = EI.eingangAusApp({ stand, katalog: KATALOG, jetzt: K.jetzt })
    const merk = await kernMerk(K), VORSCHLAG = OZ.vorschlagen(EIN, { merk }); await pause()
    const HEUTEROT = OZ.heuteLesen(EIN, { merk }); await pause()
    return { EIN, SK, OZ, KATALOG, VORSCHLAG, HEUTEROT, ZIELE: OZ.zieleVon(EIN, { merk }) }
  },
}
