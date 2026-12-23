// Une semaine inventée où CHAQUE sorte de cas existe une fois : la moitié A de _faelleWelt.js, plus les maisons, les faits et l'historique de la moitié B. Sert à compter les réponses.
import { faelleWelt, faelleLauf } from './_faelleWelt.js'
import { plusTage, de } from '../faelle/regeln.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { hilfen } from '../faelle/hilfe.js'
import { faelleBauen } from '../teile/faelle_b.js'
import { teil as FAELLE } from '../teile/faelle.js'

export async function lageWelt(heute = '2026-12-23', { uhr = '08:00', vor = () => {} } = {}) {
  const w = faelleWelt(heute), { wk, montag, tag } = w, W = w.werte, g = (n) => plusTage(heute, n), um = (d, t = '09:00') => `${d}T${t}:00+01:00`; w.jetzt = berlinMinuten(heute, uhr) * 60000
  const F = (id, regel, daten = {}, frist = null, vorTagen = 1, x = {}) => ({ id, regel, titel: regel, daten, frist, offen: true, erste_am: um(g(-vorTagen)), letzte_am: um(heute, '07:00'), gemeldet_am: null, ...x })
  const o = (id, x) => ({ id, name: id, zustand: 'offen', stufe: null, grund: null, frist: null, stunden: null, links: [], bedingungen: [], gesten: [{ name: 'Öffnen', ziel: '/?ort=%2Fx' }], fuenf: {}, ...x }), haus = (...l) => ({ m: { objekte: l } }), person = 'mitarbeiter:p1'
  // moitié A : une absence inscrite, une Absage par téléphone, un véhicule qui manque
  const Z = W.WO.welt.personal, E = W.WO.welt.engagements, neu = (b, d, ortName, von, bis, wer) => { E.push({ engagementId: `${wk}|${b}|${d}`, baustelle: ortName, segment: { von: berlinMinuten(tag(d), von), bis: berlinMinuten(tag(d), bis) }, posten: [{ funktion: '100', anzahl: 1, pflicht: true }] }); W.BAU['profil/einsatzleiter'].m.objekte.push(o(`schicht:${b}-${d}`, { art: 'schicht', punkte: [] })); for (const p of wer) Z.zuteilungen.push({ engagementId: `${wk}|${b}|${d}`, ressourceId: p, rolle: '100' }) }
  neu(5, 3, 'Absagen', '07:00', '15:00', ['p2']); neu(6, 3, 'Fehlstadt', '18:00', '23:00', ['p5']); neu(7, 2, 'Laufdorf', '06:00', '14:00', ['p4'])
  Z.ressourcen = [{ id: 'p5', eigenschaften: { sperren: [{ von: berlinMinuten(tag(3), '00:00'), bis: berlinMinuten(tag(4), '00:00') }] } }]
  W.ABSAGEMSG = { meldungen: [{ id: 'n1', personId: 'p2', baustelle: 'Absagen', tag: tag(3), ts: um(heute, '05:12') }], ohneTag: 0, grund: null }
  W.HEUTEROT = { punkte: [{ id: `SCHICHT|${wk}|7|2`, minuten: 480, text: 'Kein nutzbares Fahrzeug im Team.', gruende: [{ code: 'FAHRZEUG_OFFEN', text: 'Der einzige Wagen steht in der Werkstatt' }] }] }
  // moitié B : maisons, faits, tâches
  Object.assign(W.BAU, {
    berichte: haus(o('ln:7-0', { name: 'Laufdorf', stufe: 'offen', stunden: 8 }), o('ln:7-1', { name: 'Laufdorf', stufe: 'offen', stunden: 16 }), o('ln:9-9', { name: 'Altort', stufe: 'zurueck', grund: 'Der Rücklauf wird geprüft.' })),
    kraftstoff: haus(o('tank:1', { stufe: 'beleg', zustand: 'blockiert', name: 'Tankung', grund: 'Beleg fehlt seit 16 Tagen', frist: de(g(-13)), links: [person, 'baustelle:Testdorf'], fuenf: { getan: `Freigegeben: 45,00 €, gesendet am ${de(g(-16))}.` } }), o('frage:1', { stufe: 'angefragt', name: 'Tankanfrage', grund: 'Wartet seit 2 Tagen auf die Entscheidung.', frist: de(tag(4)), links: [person, 'baustelle:Testdorf'], fuenf: { getan: `Angefragt am ${de(g(-2))}.`, geplant: 'Vorschlag 45,00 €.' } })),
    verwaltung: haus(o('dokument:1', { name: 'Schein A – Person p1', stufe: 'abgelaufen', zustand: 'blockiert', grund: 'Abgelaufen, seit 6 Tagen überfällig', frist: de(g(-6)), links: [person] })),
    material: haus(o('bedarf:x|Absperrband', { name: 'Absperrband für Testdorf', stufe: 'bedarf', grund: 'Noch nichts ausgegeben.', frist: de(tag(4)), links: ['baustelle:Testdorf'], fuenf: { geplant: '3 Stück.' } })),
    antraege: haus(o('abwesenheit:1', { name: 'Abwesenheit', zustand: 'offen', grund: 'Noch nicht entschieden.', frist: de(tag(4)), stunden: 8, links: [person], fuenf: { getan: `Gestellt am ${de(g(-3))}` } })),
    projekte: haus(o('projekt:p-1', { name: 'Projekt Eins', links: ['baustelle:Testdorf'] })), finanzen: haus(), unterkunft: haus(), qm: haus(o('dokument:q')), wochenplan: haus() })
  W.BAU.fuhrpark.m.objekte.push(o('fahrzeug:f9', { art: 'fahrzeug', name: 'XX-ZZ 9 · Bus', stufe: 'frei', grund: 'Steht im Hof.' }), o('fahrzeug:f2', { art: 'fahrzeug', name: 'XX-YY 2 · Kasten', stufe: 'werkstatt', links: [`schicht:${montag}:7-2`] }))
  W.ABL.punkte = [{ id: 'v1', ablauf: 'fahrzeug_schaden', name: 'Schaden melden', seit: um(g(-5)), schritt: { nr: 2, position: 2, von: 3, titel: 'Werkstatt beauftragen' }, schritte: [{ nr: 2, titel: 'Werkstatt beauftragen', stand: 'jetzt', profile: ['fuhrpark'] }] }]
  W.Q = { dossiers: { ketten: [{ kette: { id: 'v1', eroeffnetAm: um(g(-5)), eroeffnetVon: 'Fuhrpark', kontext: { anlass: 'protokoll:pr1' } }, lage: [] }] } }
  w.antwort.fakten.push(F(`kompass:fahrzeug_bedarf:fz-bedarf:${montag}:p2:${tag(3)}_${tag(3)}`, 'fahrzeug_bedarf', { ursache: 'Für einen Einsatz mit Auto-Bedarf im Plan ist kein passendes Fahrzeug zugeordnet.' }, tag(3), 2, { gemeldet_am: um(g(-1), '10:00') }), F('kompass:pflicht_vor_einsatz:pflicht:person-p1:x', 'pflicht_vor_einsatz', { objekte: ['Schein B'], baustelle: 'Testdorf', ursache: 'Eine Pflicht ist nicht gedeckt: der Nachweis fehlt.' }, tag(4), 3),
    F('kompass:ln_fehlt:gesamt', 'ln_fehlt', { ursache: 'Für einen geschuldeten Tag liegt kein Leistungsnachweis vor.', anzahl: 2 }), F(`kompass:ln_ruecklauf_zu_pruefen:${wk}|9|x`, 'ln_ruecklauf_zu_pruefen', { baustelle: 'Altort', ursache: 'Der Nachweis ist zurück; die Annahme fehlt noch.' }), F('kompass:beleg_fehlt:1', 'beleg_fehlt', { ursache: 'Zur Betankung wurde kein Beleg nachgereicht.' }, null, 13), F('kompass:kraftstoff_offen:1', 'kraftstoff_offen'),
    F(`kompass:rechnung_fehlt:${wk}:x`, 'rechnung_fehlt', { objekte: ['Testdorf'], ursache: 'Eine aktive Baustelle hat weder Rechnungs-Nr. noch RE-Haken.' }, tag(6)), F('kompass:abwesenheit_offen:p1', 'abwesenheit_offen'), F('kompass:material_nicht_bereit:1', 'material_nicht_bereit', { baustelle: 'Testdorf' }), F('kompass:dokument_auffaelligkeit:1', 'dokument_auffaelligkeit', { objekte: ['Dublette'] }), F('kompass:stunden_ohne_lv:1', 'stunden_ohne_lv', { objekte: ['Projekt Eins'] }),
    F('kompass:aufgabe_ueberfaellig:1', 'aufgabe_ueberfaellig', { ursache: 'Die maßgebliche Frist der Aufgabe ist verstrichen.' }), F('kompass:traeger_ohne_recht:1', 'traeger_ohne_recht', { objekte: ['Lager — fehlt „Menü“'] }), F(`ereignis:schicht_offen:schicht:${wk}:7:0`, 'schicht_offen', {}, tag(0)), F('ereignis:planaenderung:projekt:p-1', 'planaenderung', {}, tag(2)), F('kompass:lohn_ist_abweichung:1', 'lohn_ist_abweichung'))
  W.VERLAUF.ereignisse.push({ t: um(g(-1), '16:40'), art: 'plan.schicht_entfernt', objekt: 'schicht:1-3', text: 'Person aus der Schicht entfernt', wer: 'Büro' }, { t: um(g(-1), '17:00'), art: 'bestaetigung.schicht_bestaetigt', objekt: 'schicht:2-4', text: 'Schicht bestätigt', wer: 'Person p2' })
  vor(w)
  const { K, FAELLE_A, nichtGelesen } = await faelleLauf(w); w.antwort.fakten.find((x) => x.regel === 'planaenderung').titel = `Planänderung · KW ${K.kw} — Projekt`; K.werte.get('FAKT').find((x) => x.regel === 'planaenderung').titel = `Planänderung · KW ${K.kw} — Projekt`
  const extra = { entscheidungen: [{ id: 'e1', baustelle: 'Testdorf', mitarbeiter_id: 'p1', von: tag(3), bis: tag(4), daten: { ts: um(g(-4)) } }], kandidaten: [], vertretung: [], todos: [{ id: 't1', titel: 'Checkliste ablegen', deadline: g(-9), status: 'offen' }], FP: { protokolle: [{ id: 'pr1', fahrzeugId: 'f2', kennzeichen: 'XX-YY 2', ts: um(g(-5)), maengel: 'Kratzer' }] } }
  const FW = { ...K.FW, WO: K.WO, FP: extra.FP, funktion: K.FUNKNAME, erg: null }, B = await faelleBauen({ K, FW, H: hilfen(K, FW), E: extra })
  K.werte.set('FAELLE_A', { faelle: FAELLE_A, nichtGelesen }); K.werte.set('FAELLE_B', B)
  return { w, K, tag, g, um, rechne: async () => (await FAELLE.rechne(K)).FAELLE }
}
