// Quels réglages vont dans quelle maison (script d'origine : ausfuhr/f/e2.js). EAUS : { maison: [réglages] }, sans doublon.
// La table ci-dessous dit où une maison règle ses affaires ; ce ne sont ni des données, ni des noms.
const ORTE = {
  einsatzleitung: ['g3', 'g4', 'prof.einsatzleiter'], wochenplan: ['g2', 'g3'], projektmanager: ['g1', 'prof.projektmanager'], projekte: ['g7', 'prof.projektmanager'],
  berichte: ['g5', 'prof.lnb'], finanzen: ['g7', 'prof.statistiker'], fuhrpark: ['bed.fahrzeug', 'prof.fuhrpark'], fahrgemeinschaft: ['bed.fahrt', 'prof.fahrgemeinschaft'],
  kraftstoff: ['bed.kraftstoff', 'prof.kraftstoff'], unterkunft: ['bed.unterkunft', 'prof.unterkunft'], material: ['bed.material', 'prof.material'],
  verwaltung: ['bed.person_regel', 'prof.verwaltung'], qm: ['bed.einweisung', 'prof.qm'], administrator: ['bed.system', 'prof.master'], statistiker: ['prof.statistiker', 'g7'],
  chefin: ['soll', 'prof.chefin'], teamleiter: ['prof.teamleiter'], zwilling: ['regler', 'kat'], lohn: ['g6', 'prof.lohn'],
}
const WORTE = {
  antraege: [['Antrag', 6], ['Urlaub', 4], ['Abwesenheit', 6]], kommunikation: [['Nachricht', 6], ['Erinnerung', 6], ['Mitteilung', 4]],
  mitarbeiter: [['Mitarbeiter', 8], ['bestätigt', 6], ['Nachweis', 4]], baustelle: [['Baustelle', 8], ['Problem', 4]],
  signale: [['Meldung', 8], ['Signal', 6], ['Glocke', 4], ['gebündelt', 4]], sakra: [['Sakra', 6], ['Gespräch', 4]],
}
const einmal = (l) => { const da = new Set(); return l.filter((x) => !da.has(x.id) && da.add(x.id)) }

export const teil = {
  name: 'einst_auswahl', braucht: ['RKAT'], liefert: ['EAUS'], tabellen: [],
  async rechne(K) {
    const G = await import('../../../planspiel1215/host/plan1222/regler/index.js'), kat = K.RKAT, EAUS = {}
    for (const [b, orte] of Object.entries(ORTE)) EAUS[b] = einmal(orte.flatMap((o) => { const r = G.reglerFuer(kat, o, { hoechstens: 40 }); return [...r.zuerst, ...r.mehr] }))
    const such = (w, n) => G.reglerSuchen(kat, w, { hoechstens: 60 }).filter((x) => x.art !== 'ablauf' && !x.id.startsWith('verteilung')).slice(0, n)
    for (const [b, l] of Object.entries(WORTE)) EAUS[b] = einmal(l.flatMap(([w, n]) => such(w, n)))
    return { EAUS }
  },
}
