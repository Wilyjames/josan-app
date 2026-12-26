// Script d'origine : ausfuhr/f/g3.js. L'entrée du moteur (l'état lu par l'app, à la minute de la lecture) et ses trois premières réponses :
// le meilleur plan de la semaine, ce qui est rouge aujourd'hui, les buts possibles. Rien n'est lu ici : tout vient d'`appstand` (AS).
/** Les trois recherches cherchent toutes les équipes possibles : leur durée suit le nombre d'absences (0,2 s sans, plusieurs secondes avec cinq). Au-delà, la première vague (wellen.js) s'en passe. */
export const SCHWER_MS = 250
let schwer = 0   // la durée des trois, au dernier calcul
const pause = () => new Promise((ok) => setTimeout(ok, 0))   // l'écran respire entre deux calculs, et avant le premier : l'état déposé par `appstand` fait redessiner les pages ouvertes
import { kernMerk } from '../kern/merk.js'
import { mitTuevLuecke } from '../faelle/tuevLuecke.js'
export const teil = {
  name: 'eingang', braucht: ['AS'], liefert: ['EIN', 'SK', 'OZ', 'KATALOG', 'VORSCHLAG', 'HEUTEROT', 'ZIELE'],
  tabellen: ['uhr'],   // l'heure (ce qui est encore à venir) ; un changement du plan passe par AS
  async rechne(K, { alt = null, spaeter = null } = {}) {
    const [EI, SK, OZ, KG] = await Promise.all([import('../../../planspiel1215/host/plan1222/simkern/eingang.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'),
      import('../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'), import('../../../planspiel1215/lesen/ablaeufeKatalog1217.gen.json')])
    const KATALOG = KG.default || KG, stand = await (await import('../../../einsatzsteuerung/besterPlan/nachweise1226.js')).nachweiseFuerPlan(mitTuevLuecke(K.AS.appStand(), K.jetzt), { jetzt: K.jetzt, montag: K.montag })   // dieselben Nachweise wie « Bester Plan » (planung:plan_ungeprueft_1226 ; aus : derselbe Stand)
    if (!stand || !Array.isArray(stand.weeks)) throw new Error('Wochenplan nicht gelesen')   // lu mais vide : les moteurs répondent eux-mêmes « gelesen: false » avec leur raison
    await pause(); const EIN = EI.eingangAusApp({ stand, katalog: KATALOG, jetzt: K.jetzt, preise: await (await import('../kosten/preiseLesen.js')).preiseLesen(stand.weeks, { rolle: K.profil }) })
    // première vague, et c'était long la dernière fois : la réponse d'avant reste, et `spaeter` le dit ; le passage entier la refait
    if (spaeter && schwer > SCHWER_MS && alt && ['VORSCHLAG', 'HEUTEROT', 'ZIELE'].every((w) => alt[w])) { for (const w of ['VORSCHLAG', 'HEUTEROT', 'ZIELE']) spaeter.add(w); return { EIN, SK, OZ, KATALOG, VORSCHLAG: alt.VORSCHLAG, HEUTEROT: alt.HEUTEROT, ZIELE: alt.ZIELE } }
    const merk = await kernMerk(K); await pause(); let ms = 0; const mass = (f) => { const t = performance.now(), r = f(EIN, { merk }); ms += performance.now() - t; return r }
    if (merk) { mass((e) => OZ.wocheHolen(e, merk)); await pause() }   // la semaine d'abord, dans la mémoire du passage : les trois recherches l'y trouvent, et l'écran répond entre les deux
    const VORSCHLAG = mass(OZ.vorschlagen); await pause()
    const HEUTEROT = mass(OZ.heuteLesen); await pause()
    const ZIELE = mass(OZ.zieleVon); schwer = ms
    return { EIN, SK, OZ, KATALOG, VORSCHLAG, HEUTEROT, ZIELE }
  },
}
