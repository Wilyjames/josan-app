// Les Abläufe en cours et leurs 53 modèles (scripts d'origine : ausfuhr/s4.js et f/p16.js, le même calcul fait deux fois).
export const teil = {
  name: 'ablaeufe', braucht: ['Q'], liefert: ['ABL', 'EXTRA'],
  tabellen: ['app_state', 'kv_zeilen', 'app_config', 'netz_motor_aktionen', 'netz_motor_vorgaenge'],
  // la seule clé qu'il lit ; tombée, `laden.js` rend null et l'Ablauf dit « Laufende Ketten nicht gelesen. »
  schluessel: ['state:ketten'], kopieSelbst: ['state:ketten'],
  async rechne(K) {
    const [A, Ld, NV, { rechtOderListe1219 }, { PLANSPIEL_LEITUNG }] = await Promise.all([import('../../../planspiel1215/host/plan1222/ablaeufe/index.js'), import('../../../planspiel1215/host/plan1222/ablaeufe/laden.js'), import('../../../tagesbericht/netzVorschlaege.js'), import('../../../../lib/rollenRecht1219.js'), import('../../../planspiel1215/host/schalter.js')])
    const EXTRA = await Ld.ablaeufeQuellen({ leitung: rechtOderListe1219('sonder.vollzugriff', K.profil, PLANSPIEL_LEITUNG) })
    return { ABL: A.ablaeufeLesen({ ...K.Q, ...EXTRA }, null, { heute: K.heute, profil: K.profil, quelleText: NV.drahtQuelleText }), EXTRA }
  },
}
