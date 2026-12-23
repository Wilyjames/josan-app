// Modèle à suivre (script d'origine : ausfuhr/s1.js). Les sources du Planspiel de l'app, lues une fois : Q, ST, I, IQ.
export const teil = {
  name: 'quellen', braucht: [], liefert: ['Q', 'ST', 'I', 'IQ'],
  tabellen: ['plan_wochen', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'ist_zeiten', 'zeitbefunde', 'app_state', 'kv_zeilen'],
  async rechne(K) {
    const [{ quellenLesen }, I] = await Promise.all([import('../../../planspiel1215/host/quellen.js'), import('../../../planspiel1215/host/innen.js')])
    const Q = await quellenLesen({ profil: K.profil, heute: K.heute })
    const ST = await I.innenStammdatenLesen()
    const IQ = I.innenQuellen(Q, { stammdatenMitarbeiter: ST.mitarbeiter || null, baustellenNamen: ST.carnet || null })
    return { Q, ST, I, IQ }
  },
}
