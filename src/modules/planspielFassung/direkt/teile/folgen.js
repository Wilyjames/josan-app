// PLANSPIEL-FASSUNG, DIRECT (C2-NICHT-GELESEN, 23.12.2026). Script d'origine : ausfuhr/f/a5.js. Ce que les faits ouverts entraînent : ROH (Dossiers, Signale), VORG (Vorgänge).
//  Le plan vient de l'état lu par le Teil « appstand » (AS) ; ici s'ajoutent les faits du bureau et les marques des signaux.
//  Écart voulu : le calcul passe par le Worker de l'app quand il y en a un (même résultat, l'écran ne se fige pas).
//  Pas lu → une erreur avec sa raison, jamais « 0 Vorgänge ».
export const teil = {
  name: 'folgen', braucht: ['AS'], liefert: ['ROH', 'VORG'],
  tabellen: ['zwilling_fakten', 'v2_signal_marken', 'role_permissions', 'uhr'],   // l'heure : « vorbei », les délais et les heures encore ouvertes changent avec elle
  async rechne(K) {
    const [FL, FM, SI] = await Promise.all([import('../../../planspiel1215/host/plan1222/ville-propagation/lesen.js'), import('../../../planspiel1215/host/plan1222/ville-propagation/modell.js'), import('../../../v2/anschluss/sicht.js')])
    // sans les Stammdaten ou les absences, le moteur tient chacun pour empêché, ou personne : aucun Vorgang plutôt qu'un faux
    const stand = K.AS.appStand() || {}, weg = [['sd', 'Stammdaten'], ['antraege', 'Abwesenheiten']].filter(([k]) => stand[k] == null).map((x) => x[1])
    if (weg.length) throw new Error(`${weg.join(', ')}: nicht gelesen`)
    const buero = await FL.bueroFaktenLesen({ an: () => true })
    const roh = await FL.folgenLesen({ buero, jetzt: Math.floor(K.jetzt / 60000) })
    if (!roh) throw new Error('Wochenplan: nicht gelesen')
    const L = SI.aktuellerLeser(), v = FM.vorgaengeBilden(roh, { profil: K.profil, L, geld: true })
    if (!v) throw new Error('Rechte des Profils: nicht gelesen')
    const nichtGelesen = [...(roh.fehlt || []), ...(buero ? [] : ['Meldungen des Büros'])]
    return { ROH: roh, VORG: nichtGelesen.length ? { ...v, nichtGelesen } : v }
  },
}
