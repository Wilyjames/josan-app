// L8 « Le passé » : livre VERGANGEN = { stand, wochen: [12, la plus récente d'abord] }. Pas de script d'origine : c'est un ajout. Le calcul est dans ../zeit/wochen.js.
// Aucune requête neuve : le Leitstand lit déjà 12 semaines en arrière (plan, constats, Leistungsnachweise) ; l'histoire vient du Teil `verlauf`, s'il est là.
import { magasin } from '../schluessel.js'
import { berlin, kwVon } from '../kontext.js'
import { wochenAus, stelle, BELEGT } from '../zeit/wochen.js'

export const teil = {
  name: 'vergangen', braucht: ['Q'], gern: ['VERLAUF'], liefert: ['VERGANGEN'],
  tabellen: ['plan_wochen', 'schichten', 'schicht_zeilen', ...magasin(['state:ln', 'state:durchfuehrung'])],
  async rechne(K) {
    const [W, LO, EF, { ketteAus }, { lnStand }, { dwKey, dsKey }] = await Promise.all([import('../../../../lib/woche.js'), import('../../../../lib/schichtKern.js'), import('../../../../lib/einFenster1222.js'),
      import('../../../planspiel1215/host/quellenLeser.js'), import('../../../planspiel1215/lesen/innen/modell1222/lnStand.js'), import('../../../durchfuehrung/logic.js')])
    const L0 = K.Q.leitstand
    if (!L0 || !Array.isArray(L0.weeks)) throw new Error('Der Wochenplan ist nicht gelesen')
    const je = new Map(L0.weeks.map((w) => [EF.montagDer(w), w])), D = L0.wahr && L0.wahr.durch
    const durch = D && ((e) => { const w = D[dwKey(e.weekTag, e.name)], s = w && w.schichten && w.schichten[dsKey(e)], st = s && s.st; return st === 'durchgefuehrt' ? true : st === 'nicht_durchgefuehrt' ? false : null })
    const ln = L0.lnState && ((e) => BELEGT.has(lnStand(L0.lnState[`${e.weekTag}|${e.block}|${e.tag}`])))
    const jeWoche = (n, montag) => { const w = je.get(montag); return w ? { kette: ketteAus(L0, K.heute, stelle(n)), einsaetze: W.weekEinsaetze(w), durch, ln } : null }
    const wochen = wochenAus({ montag: K.montag, jeWoche, zaehlt: (e) => LO.statusWirkung(e.status).zaehlt === true, verlauf: K.werte.get('VERLAUF') || null, berlinTag: (t) => berlin(Date.parse(t)), kwVon })
    return { VERGANGEN: { stand: K.jetzt, wochen } }
  },
}
