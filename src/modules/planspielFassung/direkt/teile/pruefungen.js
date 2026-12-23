// Script d'origine : ausfuhr/f/m1.js. Trois calculs sur le Wochenplan que l'app a déjà lu (AS), sans rien écrire :
// les chemins vers « la semaine tient » (ZIEL), les personnes sans remplaçant (FRAG), la nuit la plus tendue rejouée (KRISE).
const NG = (e) => ({ gelesen: false, grund: 'Nicht gerechnet: ' + String((e && e.message) || e).slice(0, 160) })
const pause = () => new Promise((ok) => setTimeout(ok, 0))   // l'écran respire entre deux calculs

export const teil = {
  name: 'pruefungen', braucht: ['AS'], liefert: ['ZIEL', 'FRAG', 'KRISE'], tabellen: [],   // tout vient d'AS ; le jour change avec le passage
  async rechne(K) {
    const [IV, KR] = await Promise.all([import('../../../planspiel1215/host/konzeptInverseModell1221.js'), import('../../../planspiel1215/host/konzeptKriseModell1221.js')])
    const stand = K.AS.appStand(), heute = K.heute
    if (!stand || !Array.isArray(stand.weeks)) throw new Error('Wochenplan nicht gelesen')
    // un calcul qui casse le dit lui-même ; les deux autres restent
    const eins = async (f) => { await pause(); try { return f() } catch (e) { return NG(e) } }
    return { ZIEL: await eins(() => IV.zielSuchen(stand, { heute })), FRAG: await eins(() => IV.fragilitaet(stand, { heute, profil: K.profil })), KRISE: await eins(() => KR.kriseDurchspielen(stand, { heute })) }
  },
}
