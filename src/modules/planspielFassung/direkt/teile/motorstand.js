// Script d'origine : ausfuhr/f/m6.js (troisième partie). L'état du moteur (MOTL, les lectures ; MOTM, le modèle) et le module de l'apprentissage (LERN).
// Lecture seule : la file des faits est celle que l'app tient déjà à jour. `zwilling_fakten_lesen` n'est PAS appelé ici : il marque comme sonnés
// les faits nouveaux, la personne ne les entendrait plus. File pas encore chargée : « nicht gelesen ».
export const teil = {
  name: 'motorstand', braucht: ['Q'], liefert: ['MOTL', 'MOTM', 'LERN'],
  tabellen: ['zwilling_fakten', 'zwilling_auftraege', 'zwilling_autonomie', 'netz_motor_aktionen', 'netz_motor_vorgaenge', 'netz_motor_uhr', 'netz_motor_einstellungen', 'event_log', 'app_config', 'uhr'],
  async rechne(K) {
    const [ML, MM, ZZ, LERN] = await Promise.all([import('../../../planspiel1215/host/plan1222/motor/lesen.js'), import('../../../planspiel1215/host/plan1222/motor/modell.js'), import('../../../zwillingZustand/zustand.js'), import('../../../planspiel1215/lesen/lernen1221.js')])
    const MOTL = await ML.motorLesen({ profil: K.profil, schon: K.Q, leser: { ...ML.MOTOR_LESER, stand: async () => (ZZ.zustandAn() ? ZZ.zustandStand() : null) } })
    return { MOTL, MOTM: MM.motorModell(MOTL, { jetzt: K.jetzt, profil: K.profil, namen: true }), LERN }
  },
}
