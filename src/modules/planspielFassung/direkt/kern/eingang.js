// PLANSPIEL-FASSUNG, DIRECT — l'entrée du `kern.js` de la page : les modules de calcul de l'app, sans copie. Bâti par scripts/planspiel-fassung/kern-bauen.mjs ;
// seul simkern/lesen.js y est remplacé par lesen-seite.js (la page a déjà le monde), et les catalogues des 117 signaux et des Abläufe restent dehors (poids).
import { rechnen as rechnenApp } from '../../../planspiel1215/host/plan1222/simkern/index.js'
/** La page rejoue une option et montre les candidats : elle demande toujours le résultat brut en plus. */
export const rechnen = (eingang, ereignisse, opt = {}) => rechnenApp(eingang, ereignisse, { ...opt, roh: true })
export { weltSetzen, weltLesen, fahrerSetzen, scheinVon, liste, tagVon, plusTage } from '../../../planspiel1215/host/plan1222/simkern/lesen.js'
export { schichtenLesen, lageVon } from '../../../planspiel1215/host/plan1222/simkern/lage.js'
export { PLAENE, restText, dreiPlaene } from '../../../planspiel1215/host/plan1222/simkern/krise.js'
export { funktionName } from '../../../planspiel1215/host/plan1222/simkern/ereignisse.js'
export { segmentWort } from '../../../planspiel1215/host/plan1222/simkern/worte.js'
export { stoerungAnwenden, optionAnwenden } from '../../../planspiel1215/host/plan1222/optimum/weltStoerung.js'
export { prognoseJeGare } from '../../../planspiel1215/host/plan1222/optimum/prognose.js'
export { REGELN, besteKombination } from '../../../planspiel1215/host/plan1222/optimum/kombination.js'
export { schwachstellenLauf } from '../../../planspiel1215/host/plan1222/optimum/schwach.js'
export { heuteRot } from '../../../planspiel1215/host/plan1222/optimum/heute.js'
export { wocheHolen, schonAusgefallen, vorschlagen, zieleVon, punktName } from '../../../planspiel1215/host/plan1222/optimum/zwillingModell.js'
export { wasMuessteSein } from '../../../planspiel1215/host/plan1222/optimum/umkehren.js'
export { berlinMinuten, berlinTeile, stundenText } from '../../../v2/kern/zeit.js'
export { gesamtPruefen } from '../../../v2/szenario/gesamt.js'
// Leitstand (zwilling:leitstand_1226): die neun Instrumente und die eine Lage der Woche, dieselbe Rechnung für App und Seite
export { INSTRUMENTE, SCHWELLEN, STUFENWORT, instrument, trend, merken, gestern, alterT, stdT, eineLage } from '../../leitstand/instrumente1226.js'
// Leitstand, Teil F: die Zeitleiste jetzt → 24 Stunden → 7 Tage
export { zeitleiste } from '../../leitstand/zeitleiste1226.js'
// … der Satz zur Lage, « Jetzt entscheiden » und die eine Form der Tafel ; Tag und Frist heißen dadurch überall gleich
export { lageSatz, entscheiden, tagWort, fristWort, wirkungWort, ohneWort, panelTeile, PANEL as LEITPANEL } from '../../leitstand/leitstand1226.js'
