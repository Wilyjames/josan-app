// Les chiffres de l'app, recomptés dans leur source au même instant que la page (contrat 1223, ligne 38). Pas de script d'origine : c'est l'épreuve.
// Livre ZAHLEN = { gelesen, werte, plan } ; `pruefung/zahlen.js#vergleichen` le met en face de D1, D2 et de la Lage de la page.
import { schichtenAus, zahlenApp, lageGegenPlan } from '../pruefung/zahlen.js'

export const teil = {
  name: 'zahlen', braucht: ['Q', 'AS'], liefert: ['ZAHLEN'],
  tabellen: ['plan_wochen', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', 'app_state', 'kv_zeilen', 'projekte', 'ausgangsdokumente'],
  async rechne(K) {
    const [W, IX, EI, WL, EF, LO] = await Promise.all([import('../../../../lib/woche.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'),
      import('../../../planspiel1215/host/plan1222/simkern/eingang.js'), import('../../../planspiel1215/host/wirtschaftLesen1222.js'), import('../../../../lib/einFenster1222.js'), import('../../../../lib/lohn.js')])
    const L0 = K.Q && K.Q.leitstand, woche = L0 && (L0.weeks || []).find((w) => EF.montagDer(w) === K.montag)
    // seul le statut de la Schicht dit si elle est à faire ; un constat encore ouvert ne l'efface pas
    const nicht = [], zaehlt = (e) => LO.statusWirkung(e.status).zaehlt === true
    let einsaetze = null, durch = null, bestaetigt = null, lnState = null
    if (!woche) nicht.push('Wochenplan')
    else {
      einsaetze = W.weekEinsaetze(woche)
      if (W.bestaetigungsTorLesen()) bestaetigt = (e) => W.bestaetigungsStand({ ...e, monday: woche.monday }); else nicht.push('Zusagen')
      if (L0.wahr && L0.wahr.durch) durch = durchAus(L0.wahr.durch, await import('../../../durchfuehrung/logic.js')); else nicht.push('Durchführung')
      if (L0.lnState) lnState = L0.lnState; else nicht.push('Leistungsnachweise')
    }
    const jetzt = Math.floor(K.jetzt / 60000), r = IX.rechnen(EI.eingangAusApp({ jetzt: K.jetzt }), [], { umfang: 'alle', anzahl: 1 })
    if (!r.gelesen) nicht.push('Lage')
    const vergangenOffen = r.gelesen ? r.woche.filter((s) => s.segment.bis <= jetzt).reduce((n, s) => n + s.minutenOffen, 0) : null
    let geld = null
    try { const g = await WL.wirtschaftLesen({ heute: K.heute }); geld = (g && g.bild && g.bild.gesamt) || null } catch { geld = null }
    if (!geld) nicht.push('Finanzen')
    return { ZAHLEN: { gelesen: K.jetzt, nichtGelesen: nicht, werte: zahlenApp({ einsaetze, zaehlt, bestaetigt, durch, lnState, lage: r.gelesen ? r.lage.vorher : null, vergangenOffen, geld }),
      plan: r.gelesen && einsaetze ? lageGegenPlan(schichtenAus(einsaetze, { zaehlt }), r.woche) : null } }
  },
}

/** Le constat d'un Einsatz : true (fait), false (pas fait), null (rien d'inscrit). Mêmes clés que l'écran Durchführung. */
const durchAus = (durch, { dwKey, dsKey }) => (e) => { const w = durch[dwKey(e.weekTag, e.name)], s = w && w.schichten && w.schichten[dsKey(e)], st = s && s.st; return st === 'durchgefuehrt' ? true : st === 'nicht_durchgefuehrt' ? false : null }
