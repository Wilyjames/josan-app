// Le Steuerpult des Abläufe (scripts d'origine : ausfuhr/f/pult-alle.js et auf2.js). PULT : { schluessel, summe, domaenen, netz, selbst, uhr, auftraege }.
// Les horloges et les Aufträge comptés viennent d'une lecture de la direction (planspiel_regler_zahlen). Tombée ou refusée : ces quatre
// parts valent null, avec la raison dans `nichtGelesen` ; les Abläufe et leurs niveaux restent.
const ablauf = (a) => ({
  id: a.id, titel: a.titel, deckel: a.deckel, quelle: a.quelle || null, wirksam: a.wirksam, amMaximum: a.amMaximum, laeuft: a.laeuft || null, ereignis: !!a.ereignis,
  schritte: (a.schritte || []).map((s) => ({ id: s.id, text: s.text, deckel: s.deckel, grund: s.grund || null, ausfuehrer: !!s.ausfuehrer, rueckweg: !!s.rueckweg })),
})
import { LEITUNG, NICHT_SICHTBAR } from '../rechte.js'

export const teil = {
  name: 'einst_pult', braucht: ['RQ'], liefert: ['PULT'],
  tabellen: ['netz_motor_einstellungen', 'netz_motor_stufen', 'netz_motor_uhr', 'zwilling_selbststaendigkeit', 'zwilling_autopilot_uhr', 'zwilling_auftraege'],
  async rechne(K) {
    const p = K.RQ.pult
    // règle de l'app (regler/lesen.js, nurLeitung) : ce pupitre ne va qu'à la direction. Un autre profil garde le reste des réglages ; ici tout vaut null, avec la raison
    if (!p && !LEITUNG.includes(K.profil)) return { PULT: { schluessel: null, summe: null, domaenen: null, netz: null, selbst: null, uhr: null, auftraege: null, nichtGelesen: [{ quelle: 'pult', text: `Selbstständigkeit der Abläufe, Uhr und Aufträge des Zwillings: ${NICHT_SICHTBAR}`, verborgen: true }] } }
    if (!p || !Array.isArray(p.domaenen)) throw new Error('Das Steuerpult der Abläufe ist nicht gelesen')
    let z = null, grund = null
    try { const { data, error } = await K.sb.rpc('planspiel_regler_zahlen', {}); if (error) grund = error.code === '42501' ? 'für dein Profil nicht sichtbar' : 'nicht gelesen'; else if (data && data.auftraege && data.netz) z = data; else grund = 'nicht gelesen' } catch { grund = 'nicht gelesen' }
    return { PULT: {
      schluessel: p.schluessel || null, summe: p.summe || null,
      domaenen: [...p.domaenen, p.lohn].filter(Boolean).map((g) => ({ id: g.id, name: g.name || g.titel || g.id, ablaeufe: (g.ablaeufe || []).map(ablauf) })),
      netz: z && z.netz, selbst: z && z.selbst, uhr: z && z.uhr, auftraege: z && z.auftraege, nichtGelesen: grund ? [{ quelle: 'regler_zahlen', text: `Uhr und Aufträge des Zwillings: ${grund}` }] : [],
    } }
  },
}
