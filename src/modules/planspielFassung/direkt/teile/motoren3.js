// Moteur 9 « Selbst », puis les neuf ensemble : MOTOREN (script d'origine : ausfuhr/f/motoren3.js, fichier motoren.json de la page).
import { berlin } from '../kontext.js'
import { de, kopfVon, liste } from '../motoren/hilfen.js'
import { LEITUNG, NICHT_GELESEN, NICHT_SICHTBAR } from '../rechte.js'
import { rechtOderListe1219 } from '../../../../lib/rollenRecht1219.js'
const anzahl = (l) => l.reduce((m, k) => (m[k] = (m[k] || 0) + 1, m), {})

/** Une ligne par Bereich : combien d'actions, à quel niveau, et trois exemples par sorte. La paie est comptée à part, jamais proposée. */
export function bereicheAus(zeilen, { stufen, faelle, wort }) {
  const gr = {}
  for (const x of zeilen) (gr[x.bereich] ||= []).push(x)
  return Object.entries(gr).map(([id, l]) => {
    const jeStufe = anzahl(l.map((x) => x.stufe)), meist = Number(Object.entries(jeStufe).sort((a, b) => b[1] - a[1])[0][0]), offen = l.filter((x) => !x.lohn), f = faelle && faelle[id], summe = (k) => l.reduce((n, x) => n + (Number((x.verlauf || {})[k]) || 0), 0)
    const nimm = (s, n) => offen.filter((x) => x.stufe === s).slice(0, n).map((x) => ({ titel: x.titel, ort: x.ort, stufe: x.stufe, grenze: x.grenze }))
    return { id, name: wort[id] || id, aktionen: l.length, jeStufe, meist: { stufe: Number.isFinite(meist) ? meist : null, wort: stufen[meist] ? stufen[meist].name : null }, grenze: Math.max(...l.map((x) => x.grenze)), machtSelbst: l.filter((x) => x.stufe >= 4).length, fragtOderMeldet: l.filter((x) => x.stufe < 4).length, lohnGeschlossen: l.filter((x) => x.lohn).length,
      getan28: summe('ausgefuehrt'), korrigiert28: summe('korrigiert'), fehler28: summe('fehler'), versuche28: faelle ? (f ? f.versuche : 0) : null, geschlossen28: f ? f.geschlossen : null, orte: anzahl(l.map((x) => x.ort).filter(Boolean)), beispiele: { darfSelbst: nimm(4, 5), schlaegtVor: nimm(2, 4), meldet: nimm(1, 3) } }
  }).sort((a, b) => b.aktionen - a.aktionen)
}

/** Ce dont l'autonomie est faite, la même pour tous : organes, assistants, raccords, et la phrase de la paie. */
const aufbau = (M) => ({
  organe: liste(M.organe.organe).map((o) => ({ id: o.id, name: o.name, macht: o.macht, bausteine: o.zahl, verbunden: o.verbunden, teilweise: o.teilweise, allein: o.allein })), assistenten: liste(M.assistenten).map((a) => ({ id: a.id, name: a.name, macht: a.macht, ort: a.platz ? a.platz.id : null, organ: a.organName, meldet: a.meldet, gerade: a.gerade })),
  anschluesse: liste(M.anschluesse.zeilen).map((a) => ({ nr: a.nr, name: a.name, ziel: a.ziel, da: a.da, zahl: a.zahl, wort: a.wort, satz: a.satz })), lohn: 'Lohn bleibt außen: nur sichtbar. Der Zwilling spielt ihn nie durch und stellt ihn nie ein.',
})
/** Sans les niveaux : aucune ligne vide ne se lit comme « rien fait » ; chaque nombre vaut null, chaque phrase dit pourquoi. */
export function selbstOhneStufen(K, M, warum) {
  const satz = `Was der Zwilling darf: ${warum}.`
  return { ...kopfVon(K)('selbst', { satz28: `Was er in 28 Tagen getan hat: ${warum}.`, satz, stufen: [], regeln: [], summe28: null,
    durchgang: { letzter: null, vor: null, betrieb: null, naechster: null, takt: null, satz: `Letzter Durchgang: ${warum}.`, getanImLauf: null, schlaegtVor: null, vorschlaege: [] },
    bereiche: [], jeOrt: null, jeProfil: [], ...aufbau(M), nichtGelesen: [`Stufen, Regeln und Verlauf der Selbstständigkeit: ${warum}`] }), satz }
}

export const teil = {
  name: 'motoren3', behaelt: true, braucht: ['MOTTEIL', 'MOTTEIL2', 'WERTE', 'MOTORENZ'], gern: ['MOTM', 'AUTO', 'MOTLES', 'PROFIL15'], liefert: ['MOTSELBST', 'MOTOREN'], tabellen: [],
  async rechne(K) {
    const { BEREICH_WORT } = await import('../../../planspiel1215/lesen/fiche.js'), { MOTTEIL: A, MOTTEIL2: B } = K, [MOTM, AUTO, MOTLES, PROFIL15] = teil.gern.map((n) => (K.werte.has(n) ? K.werte.get(n) : null)), zusammen = (MOTSELBST) => ({ MOTSELBST, MOTOREN: { stand: new Date(K.jetzt).toISOString(), heute: K.heute, kw: 'KW ' + K.kw, quelle: K.MOTORENZ.quelle || 'Die neun Motoren der App', motoren: [A.ziel, A.geht, A.folgen, A.plan, A.halt, B.kommt, B.kosten, B.gelernt, MOTSELBST] } })
    // ohne das Modell des Motors: die acht anderen bleiben, dieser hat kein Ergebnis (die Seite sagt dann „nicht gelesen“)
    if (!MOTM) return zusammen(kopfVon(K)('selbst', null))
    // les niveaux et le Verlauf du moteur ne vont qu'à la direction (motor/lesen.js) : le reste demeure, et cette partie dit pourquoi, sans « rien fait en 28 jours »
    if (!MOTM.autonomie || !liste(MOTM.autonomie.zeilen).length && !MOTM.autonomie.jeStufe) return zusammen(selbstOhneStufen(K, MOTM, rechtOderListe1219('sonder.vollzugriff', K.profil, LEITUNG) ? NICHT_GELESEN : NICHT_SICHTBAR))
    const la = MOTM.lauf, le = la.letzter, na = la.naechster, AU = MOTM.autonomie, z = liste(AU.zeilen)
    const stufen = Object.fromEntries(liste(AU.jeStufe).map((s) => [s.n, s])), jeOrt = {}, vor = {}
    for (const x of z) { const e = jeOrt[x.ort || 'ohne'] ||= { aktionen: 0, machtSelbst: 0, schlaegtVor: 0, meldet: 0 }; e.aktionen++; if (x.stufe >= 4) e.machtSelbst++; else if (x.stufe >= 2) e.schlaegtVor++; else e.meldet++ }
    for (const v of liste(la.schlaegtVor)) (vor[v.titel] ||= { titel: v.titel, zahl: 0, braucht: v.braucht, stufe: v.stufe, zuletzt: v.zeitText }).zahl++
    const faelle = AUTO && AUTO.faelle ? AUTO.faelle.bereiche : null, matrix = AUTO && AUTO.regler ? liste(AUTO.regler.matrix) : null
    const personen = (id) => { const q = liste(PROFIL15).find((x) => x.id === id), p = q && q.personen; return p && Array.isArray(p.traeger) ? p.traeger.length + liste(p.weitere).length : null }
    const ng = [!AU.zeilen && 'Stufen der Aktionen: nicht gelesen', !la.getan && 'Verlauf des Motors: nicht gelesen', !la.schlaegtVor && 'Vorschläge des Zwillings: nicht gelesen', !(MOTLES && MOTLES.selbst) && 'Regeln der Selbstständigkeit: nicht gelesen', !faelle && 'Fälle der letzten 28 Tage: nicht gelesen', !matrix && 'Aktionen je Profil: nicht gelesen'].filter(Boolean)
    const MOTSELBST = kopfVon(K)('selbst', { satz28: MOTM.autopilot.satz, satz: MOTM.autonomie.satz, stufen: liste(AU.jeStufe),
      regeln: liste(MOTLES && MOTLES.selbst).map((x) => ({ bereich: x.bereich === 'global' ? 'alles' : x.bereich === 'projekte' ? 'Projekte' : x.bereich, stufe: x.stufe, wort: stufen[x.stufe] ? stufen[x.stufe].name : null, seit: x.am ? de(berlin(Date.parse(x.am)).tag) : null, grund: x.grund })), summe28: MOTM.autonomie.summe,
      durchgang: { letzter: le ? le.zeitText : null, vor: le ? le.vor : null, betrieb: !le ? null : le.modus === 'echt' ? 'echter Betrieb' : le.modus, naechster: na ? na.zeitText : null, takt: na ? na.herkunft : null, satz: la.satz, getanImLauf: la.getan ? la.getan.length : null, schlaegtVor: la.schlaegtVor ? la.schlaegtVor.length : null, vorschlaege: Object.values(vor).sort((a, b) => b.zahl - a.zahl).slice(0, 12) },
      bereiche: bereicheAus(z, { stufen, faelle, wort: BEREICH_WORT }), jeOrt, jeProfil: (matrix || []).map((m) => ({ profil: m.profil, personen: personen(m.profil), aktionen: m.zeilen, jeStufe: m.stufen, abwesend: m.abwesend, vertretung: m.vertretung })),
      ...aufbau(MOTM), ...(ng.length ? { nichtGelesen: ng } : {}) })
    return zusammen(MOTSELBST)
  },
}
