// Les Abläufe en cours et leurs 53 modèles (scripts d'origine : ausfuhr/s4.js et f/p16.js, le même calcul fait deux fois).
import { magasin } from '../schluessel.js'
import { schalterAn } from '../../../../lib/schalterKarte.js'
export const teil = {
  name: 'ablaeufe', braucht: ['Q'], liefert: ['ABL', 'EXTRA'],
  tabellen: [...magasin(['state:ketten']), 'app_config', 'netz_motor_aktionen', 'netz_motor_vorgaenge'],
  kopieSelbst: ['state:ketten'],   // tombée, `laden.js` rend null et l'Ablauf dit « Laufende Ketten nicht gelesen. »
  async rechne(K) {
    const [A, Ld, NV, { rechtOderListe1219 }, { PLANSPIEL_LEITUNG }] = await Promise.all([import('../../../planspiel1215/host/plan1222/ablaeufe/index.js'), import('../../../planspiel1215/host/plan1222/ablaeufe/laden.js'), import('../../../tagesbericht/netzVorschlaege.js'), import('../../../../lib/rollenRecht1219.js'), import('../../../planspiel1215/host/schalter.js')])
    const EXTRA = await Ld.ablaeufeQuellen({ leitung: rechtOderListe1219('sonder.vollzugriff', K.profil, PLANSPIEL_LEITUNG) })
    return { ABL: A.ablaeufeLesen({ ...K.Q, ...EXTRA }, null, { heute: K.heute, profil: K.profil, quelleText: NV.drahtQuelleText, jaHaengt: schalterAn('zwilling:nach_planspiel_1223') === true }), EXTRA }
  },
}
