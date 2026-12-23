// Une petite entreprise inventée pour les Fälle, à la date qu'on veut : tout se déplace avec `heute`. Rechenkern et SIMKERN sont remplacés par des témoins.
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { montagVon } from '../kontext.js'
import { wochenTag, plusTage, de } from '../faelle/regeln.js'
export function faelleWelt(heute, { leer = false } = {}) {
  const montag = montagVon(heute), wk = wochenTag(montag), tag = (d) => plusTage(montag, d), gerufen = []
  const e = (b, d, baustelle, posten, von = '06:00', bis = '14:00') => ({ engagementId: `${wk}|${b}|${d}`, baustelle, segment: { von: berlinMinuten(tag(d), von), bis: berlinMinuten(tag(d), bis) }, posten })
  const P = (funktion, anzahl) => ({ funktion, anzahl, pflicht: true }), z = (b, d, id, rolle) => ({ engagementId: `${wk}|${b}|${d}`, ressourceId: id, rolle })
  const engagements = [e(0, 2, 'Leerfeld', [P('100', 1)]), ...(leer ? [] : [e(1, 0, 'Leerfeld', [P('100', 1)]), ...[3, 4, 5].map((d) => e(1, d, 'Größerort', [P('100', 1)])), e(2, 4, 'Testdorf', [P('100', 2), P('150', 1)]), e(3, 3, 'Neinheim', [P('100', 1)]), e(3, 5, 'Neinheim', [P('100', 1)]), e(4, 4, 'Wagenau', [P('100', 1)], '22:00', '23:30')])]
  const zuteilungen = leer ? [z(0, 2, 'p1', '100')] : [z(2, 4, 'p1', '100'), z(2, 4, 'p2', '150'), z(3, 3, 'p3', '100'), z(3, 5, 'p3', '100'), z(4, 4, 'p4', '100')]
  const belegt = leer ? [] : [{ ressourceId: 'f1', personId: 'p4', segment: { von: 0, bis: 1e9 } }], s = (b, d) => `schicht:${montag}:${b}-${d}`
  const person = (id, name, stufe, zustand, best, links, stunden) => ({ id: 'mitarbeiter:' + id, name, stufe, zustand, grund: best.name + '.', stunden, bedingungen: [best], links, gesten: [{ name: 'Akte', ziel: '/?ort=%2Fakte' }] })
  const leute = [person('p5', 'Abwesend Muster', 'besetzung', 'blockiert', { id: 'bestaetigt', name: 'Bestätigt: 1 von 1', zustand: 'ok' }, [], 8), ...(leer ? [] : [
    person('p3', 'Nora Nein', 'besetzung', 'blockiert', { id: 'bestaetigt', name: `Bestätigt: abgelehnt am ${de(tag(3))}, ${de(tag(5))}`, zustand: 'blockiert' }, [s(3, 3), s(3, 5)], 15),
    person('p1', 'Otto Offen', 'bestaetigung', 'offen', { id: 'bestaetigt', name: 'Bestätigt: 0 von 1', zustand: 'offen' }, [s(2, 4)], 7.5)])]
  const wagen = { id: 'fahrzeug:f1', name: 'XX-AB 1 · Probe', stufe: 'pruefen', zustand: 'blockiert', grund: 'Der TÜV ist abgelaufen.', bedingungen: [{ id: 'tuev', name: `TÜV abgelaufen am ${de(plusTage(montag, -20))}`, zustand: leer ? 'ok' : 'blockiert' }], woche: [{ zustand: 'vergeben' }], fuenf: { getan: 'Zugeordnet an Vera Wagen.' }, gesten: [] }
  const schichten = engagements.map((x) => ({ id: `schicht:${x.engagementId.split('|').slice(1).join('-')}`, art: 'schicht', stunden: null, punkte: [], bedingungen: [], gesten: [{ name: 'Öffnen', ziel: '/?ort=%2Fx' }] }))
  const kern = { optionen: [], offen: [{ text: 'Niemand ist frei' }], vorher: { minutenGefordert: 480, minutenVerloren: 480 }, kandidaten: [{ personId: 'p5', funktion: '100', stand: 'ausgeschlossen', gruende: [{ text: 'abwesend' }] }] }
  const jetzt = berlinMinuten(heute, '08:00') * 60000
  const werte = { ABSAGEMSG: { meldungen: [], ohneTag: 0, grund: null }, BAU: { 'profil/einsatzleiter': { m: { objekte: schichten } }, mitarbeiter: { m: { objekte: leute } }, fuhrpark: { m: { objekte: [wagen] } } }, ST: { mitarbeiter: ['p1', 'p2', 'p3', 'p4', 'p5'].map((id) => ({ id, name: 'Person  ' + id })) },
    K1216: { ablaeufe: [{ id: 'd1_app_ersatz_kette', name: 'Ersatz', schritte: [{ nr: 1, titel: 'Suchen', profil: 'einsatzleiter' }, { nr: 2, titel: 'Prüfen', profil: 'qm' }] }] }, ABL: { modelle: [{ id: 'abwesenheit_ersatz', name: 'Krankmeldung (Ergänzung zur Kette)', schritte: [{ nr: 1, titel: 'Melden', profile: ['einsatzleiter'], frist: 1 }] },
      { id: 'wochenplan_bestaetigung', name: 'Bestätigung', schritte: [{ nr: 1, titel: 'Nachhalten', profile: ['einsatzleiter'], frist: 1 }, { nr: 2, titel: 'Freigeben', profile: ['einsatzleiter'] }, { nr: 3, titel: 'Unterkunft', profile: ['unterkunft'] }] },
      { id: 'fahrzeug', name: 'Fahrzeug', schritte: [{ nr: 1, titel: 'TÜV terminieren', profile: ['fuhrpark'] }, { nr: 2, titel: 'Versicherung prüfen', profile: ['fuhrpark'] }] }] },
    VERLAUF: { ereignisse: [{ t: plusTage(montag, -3) + 'T09:00:00.000Z', art: 'plan.plan_woche_ersetzt', text: 'Plan gesendet' }] }, FUNKNAME: (f) => (f === '100' ? '100 SI' : f), SP: { signalVon: () => ({ name: 'Posten ohne Lösung' }) }, KO: { besteKombination: (w, _, o) => { gerufen.push(o.umfang); return kern } },
    WO: { welt: { engagements, personal: { zuteilungen }, fahrzeug: { fahrzeuge: [{ id: 'f1' }], belegt } }, opt: {} }, EIN: {}, SK: { rechnen: (_, ev) => { gerufen.push(ev); return { gelesen: true, optionen: [], ohneOption: null, summe: { minuten: 0 } } } }, VORSCHLAG: { optionen: [] }, HEUTEROT: { punkte: [] } }
  const antwort = { fakten: leer ? [] : [{ id: 'u', regel: 'schicht_unbestaetigt', offen: true, titel: 'Offen', daten: { ursache: 'Keine Antwort' }, erste_am: plusTage(montag, -2) + 'T09:00:00+01:00', letzte_am: plusTage(montag, -1) + 'T09:00:00+01:00' }], meldungen: leer ? {} : { bestaetigung_erinnerung: { n: 3, letzte: plusTage(montag, -1) + 'T18:00:00+01:00' } } }
  return { wk, montag, tag, jetzt, werte, antwort, gerufen, sb: { rpc: async (n) => ({ data: n === 'planspiel_fassung_fakten' ? antwort : null, error: null }) } }
}
export async function faelleLauf(w) {
  const { kontextNeu } = await import('../kontext.js'), A = await import('../teile/faelle_werkzeug.js'), B = await import('../teile/faelle_a.js'), K = kontextNeu({ sb: w.sb, jetzt: w.jetzt })
  for (const [k, v] of Object.entries(w.werte)) K.werte.set(k, v)
  for (const [k, v] of Object.entries(await A.teil.rechne(K))) K.werte.set(k, v)
  const { FAELLE_A: a } = await B.teil.rechne(K); return { K, FAELLE_A: a.faelle, nichtGelesen: a.nichtGelesen }
}
