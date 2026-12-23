// L'état de l'app tel que ses écrans se le partagent (script d'origine : ausfuhr/f/g0.js) : AS, le relais (AS.appStand()), et APPSTAND, ce qu'il contient maintenant.
// Même chemin que wocheSelbst1221.js, pas à pas, pour qu'un échec se voie : là-bas « false » veut dire aussi bien « rien lu » que « le Wochenplan ouvert fait foi ».
import { torLaden } from './woche.js'
export const teil = {
  name: 'appstand', braucht: [], liefert: ['AS', 'APPSTAND'],
  tabellen: ['plan_wochen', 'plan_bloecke', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'tagesbericht_zuordnungen', 'tagesbericht_absagen', 'tagesbericht_funktionen',
    ...['plan:*', 'app:stammdaten', 'state:verf', 'state:antraege', 'state:qualis', 'state:conf', 'state:conf2', 'state:wa'].map((k) => 'app_state#' + k)],
  async rechne(K) {
    const [T, Z, W, AS] = await Promise.all([import('../../../v2/kern/appTor.js'), import('../../../../lib/v2Zufuhr.js'), import('../../../v2/anschluss/wocheSelbst1221.js'), import('../../../v2/anschluss/appStand.js')])
    if (typeof T.appTorTeil('v2Zufuhr') !== 'function') T.appTorSetzen({ v2Zufuhr: () => Promise.resolve(Z) })
    await torLaden(K); T.appTorSetzen({ bestaetigungsTorGeladen: true })   // avant le dépôt : qui se réveille la voit déjà
    const [p, plan] = await Promise.all([Z.v2WocheLaden(), Z.v2VertretungLaden()])
    if (!p) throw new Error('Wochenplan nicht gelesen')   // l'état d'avant ne passe pas pour celui de maintenant
    W.wocheSelbstMelden(p, { an: () => true })            // un Wochenplan ouvert dans l'app garde la main : il est plus frais que nous
    if (plan && typeof plan === 'object') AS.appStandTeilMelden({ vertretungsplan: plan }, { an: () => true })
    const stand = AS.appStand(); if (!stand) throw new Error('Stand der App nicht da')
    return { AS, APPSTAND: stand }
  },
}
