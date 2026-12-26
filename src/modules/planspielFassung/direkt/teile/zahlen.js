// Les chiffres de l'app, recomptés dans leur source au même instant que la page (contrat 1223, ligne 38). Pas de script d'origine : c'est l'épreuve.
// Livre ZAHLEN = { gelesen, werte, plan } ; `pruefung/zahlen.js#vergleichen` le met en face de D1, D2 et de la Lage de la page.
import { standOhneAbwesende } from '../../../../lib/abwesendGedeckt1224.js'
import { nachweiseFuerPlan } from '../../../einsatzsteuerung/besterPlan/nachweise1226.js'
import { mitTuevLuecke } from '../faelle/tuevLuecke.js'
import { magasin } from '../schluessel.js'
import { schichtenAus, zahlenApp, lageGegenPlan, geldAus } from '../pruefung/zahlen.js'

const BELEGT = new Set(['akzeptiert', 'unterschrieben', 'abgeleitet'])   // angenommen, nicht nur eingereicht

export const teil = {
  name: 'zahlen', braucht: ['Q', 'AS'], liefert: ['ZAHLEN'],
  tabellen: ['plan_wochen', 'schichten', 'schicht_zeilen', 'schicht_bestaetigungen', ...magasin(['state:rechnreg', 'state:rechnungzuordnung', 'state:conf', 'state:conf2']), 'projekte'],
  schluessel: ['state:rechnreg'],   // tout le reste vient de Q et d'AS
  async rechne(K) {
    const [W, IX, EI, WL, EF, LO] = await Promise.all([import('../../../../lib/woche.js'), import('../../../planspiel1215/host/plan1222/simkern/index.js'),
      import('../../../planspiel1215/host/plan1222/simkern/eingang.js'), import('../../../planspiel1215/host/innenFinanzenLesen1220.js'), import('../../../../lib/einFenster1222.js'), import('../../../../lib/schichtKern.js')]), { betraegeSicht } = await import('../../../planspiel1215/host/wirtschaftGeld1222.js')
    const L0 = K.Q && K.Q.leitstand, wochen = (L0 && L0.weeks) || [], woche = wochen.find((w) => EF.montagDer(w) === K.montag)
    // seul le statut de la Schicht dit si elle est à faire ; un constat encore ouvert ne l'efface pas
    const nicht = [], zaehlt = (e) => LO.statusWirkung(e.status).zaehlt === true
    let einsaetze = null, durch = null, bestaetigt = null, belegt = null
    // plan lu, mais aucune feuille pour cette semaine : un vrai 0 ; aucune semaine du tout : pas lu
    if (!woche) { if (wochen.length) { einsaetze = []; durch = bestaetigt = () => null; belegt = () => null } else nicht.push('Wochenplan') }
    else {
      einsaetze = W.weekEinsaetze(woche)
      if (W.bestaetigungsTorLesen()) bestaetigt = (e) => standOhneAbwesende(e, () => W.bestaetigungsStand({ ...e, monday: woche.monday })); else nicht.push('Zusagen')
      if (L0.wahr && L0.wahr.durch) durch = durchAus(L0.wahr.durch, await import('../../../durchfuehrung/logic.js')); else nicht.push('Durchführung')
      if (L0.lnState) { const { lnStand } = await import('../../../planspiel1215/lesen/innen/modell1222/lnStand.js'); belegt = (b, t) => BELEGT.has(lnStand(L0.lnState[`${woche.tag}|${b}|${t}`])) } else nicht.push('Leistungsnachweise')
    }
    const jetzt = Math.floor(K.jetzt / 60000), stand = typeof K.AS.appStand === 'function' ? await nachweiseFuerPlan(mitTuevLuecke(K.AS.appStand(), K.jetzt), { jetzt: K.jetzt, montag: K.montag }) : undefined,   // dieselbe Grundlage wie eingang.js : sonst prüft die Probe eine andere Rechnung
      r = IX.rechnen(EI.eingangAusApp({ ...(stand ? { stand } : {}), jetzt: K.jetzt }), [], { umfang: 'alle', anzahl: 1 })
    if (!r.gelesen) nicht.push('Lage')
    const vergangenOffen = r.gelesen ? r.woche.filter((s) => s.segment.bis <= jetzt).reduce((n, s) => n + s.minutenOffen, 0) : null
    const postenOffen = r.gelesen ? new Set(r.woche.filter((s) => (s.gruende || s.offen || []).some((g) => g && g.code === 'POSTEN_OFFEN')).map((s) => String(s.schichtId).split('|').slice(1).join('-'))) : null
    // le droit de voir les montants est celui de l'app ; sans lui, rien n'est même lu ici
    const darf = betraegeSicht(K.profil).darf === true; let rechnungen = null
    if (darf) try { const g = await WL.JE_FINANZEN_1220.rechnreg(); rechnungen = (g && g.rows) || null } catch { rechnungen = null }
    const geld = darf ? geldAus({ rechnungen, projekte: L0 && L0.projekte }) : { rechnungen: null, erloese: null, vertraege: null }
    if (darf && geld.erloese == null) nicht.push('Rechnungen')
    if (darf && geld.vertraege == null) nicht.push('Projekte')
    return { ZAHLEN: { gelesen: K.jetzt, nichtGelesen: nicht, gesperrt: darf ? [] : ['geld.vertraege', 'geld.erloese'], rechnungen: geld.rechnungen, werte: zahlenApp({ einsaetze, zaehlt, bestaetigt, durch, belegt, lage: r.gelesen ? r.lage.vorher : null, vergangenOffen, geld, postenOffen }),
      plan: r.gelesen && einsaetze ? lageGegenPlan(schichtenAus(einsaetze, { zaehlt }), r.woche) : null } }
  },
}

/** Le constat d'un Einsatz : true (fait), false (pas fait), null (rien d'inscrit). Mêmes clés que l'écran Durchführung. */
const durchAus = (durch, { dwKey, dsKey }) => (e) => { const w = durch[dwKey(e.weekTag, e.name)], s = w && w.schichten && w.schichten[dsKey(e)], st = s && s.st; return st === 'durchgefuehrt' ? true : st === 'nicht_durchgefuehrt' ? false : null }
