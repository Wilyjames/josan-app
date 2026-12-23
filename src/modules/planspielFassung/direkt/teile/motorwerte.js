// Script d'origine : ausfuhr/f/m8.js. La phrase de chaque moteur qui calcule (WERTE) et la table des neuf moteurs (MOTORENZ).
// Les trois calculs de `pruefungen` sont repris, pas refaits : la page et ses phrases parlent du même résultat.
export const teil = {
  name: 'motorwerte', braucht: ['AS', 'MACH', 'ZIEL', 'FRAG', 'KRISE', 'MOTL', 'MOTM'], gern: ['ROH'], liefert: ['WERTE', 'MOTORENZ'], tabellen: [],
  async rechne(K) {
    const [WV, MO] = await Promise.all([import('../../../planspiel1215/host/plan1222/motor/werte.js'), import('../../../planspiel1215/host/plan1222/motor/motoren.js')])
    const { MOTL, MOTM } = K, karte = MOTL.karte, ROH = K.werte.get('ROH')   // `gern` : les Folgen non lues n'éteignent que leur propre phrase
    const module = {
      stand: async () => K.AS.appStand(), invers: async () => ({ zielSuchen: () => K.ZIEL, fragilitaet: () => K.FRAG }), krise: async () => ({ kriseDurchspielen: () => K.KRISE }),
      // combien de fois quelqu'un est inscrit deux fois au même moment (le même compte que l'écran, motor/werte.js)
      doppelt: async (stand, o) => { const [W, Z] = await Promise.all([import('../../../v2/ansicht/szenarienEcht/modell.js'), import('../../../v2/kern/index.js')]), w = W.wocheLesen(stand, o); return w && w.gelesen ? Z.zuteilungKonflikte(w.l.a.eingabe.zuteilungen).length : null },
    }
    const WERTE = await WV.werteLesen({ machbarkeit: K.MACH }, { karte, profil: K.profil, jetzt: K.jetzt, module })
    const folgen = ROH && Array.isArray(ROH.dossiers) ? { dossiers: ROH.dossiers, gelesen: true } : null
    return { WERTE, MOTORENZ: MO.motorenModell({ karte, stoerungen: MOTM.stoerungen, autonomie: MOTM.autonomie, autopilot: MOTM.autopilot, folgen, ansichten: MOTL.ansichten, werte: WERTE }, { profil: K.profil }) }
  },
}
