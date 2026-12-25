import { describe, expect, it } from 'vitest'
import { faelleWelt, faelleLauf } from './_faelleWelt.js'
import { teil, kastenPfad } from '../teile/faelle_a.js'
import { besteKombination } from '../../../planspiel1215/host/plan1222/optimum/kombination.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { tageText, sonntagVon, offeneSchichten } from '../faelle/regeln.js'
const je = (l) => Object.fromEntries(l.map((f) => [f.sorteId, f]))
describe('faelle_a', () => {
  for (const heute of ['2026-12-23', '2027-02-10']) it(`findet jede Sorte in den Daten, Tag ${heute}`, async () => {
    const w = faelleWelt(heute), { FAELLE_A } = await faelleLauf(w), f = je(FAELLE_A), D = (n) => w.tag(n).split('-').reverse().join('.')
    expect(FAELLE_A.map((x) => x.id)).toEqual(['niemand-groesserort', 'posten-testdorf', 'abgesagt-neinheim', 'zusage-fehlt', 'tuev-xxab1'])
    expect(f.niemand).toMatchObject({ was: 'Drei Schichten von Donnerstag bis Samstag haben keine Person.', stunden: 22.5, weitere: '1 weitere Baustelle dieser Art', objekte: ['schicht:1-3', 'schicht:1-4', 'schicht:1-5'], frist: `${D(3)}, 06:00 Uhr`, rechnung: { ids: [3, 4, 5].map((d) => `${w.wk}|1|${d}`) } })
    expect(f.posten).toMatchObject({ titel: `Testdorf: eine 100 SI fehlt am ${D(4)}`, was: 'Verlangt sind zwei 100 SI, eingeteilt ist eine Person.', stunden: 22.5, stundenText: '22,5 Std. der ganzen Schicht, davon 7,5 Std. dieser Stelle' })
    expect(f.abgesagt).toMatchObject({ person: 'Nora Nein', titel: 'Neinheim: zwei Schichten abgelehnt', stunden: 15, was: `Zwei Schichten am ${D(3)} und ${D(5)} sind abgelehnt. Ein Ersatz fehlt.` })
    expect(f.abgesagt.rechnung.ev.map((e) => [e.von, e.bis])).toEqual([[w.tag(3), w.tag(3)], [w.tag(5), w.tag(5)]])   // deux jours séparés : jamais le jour du milieu
    expect(f.zusage).toMatchObject({ titel: '1 Person ohne Zusage', ursache: 'Keine Antwort', frist: `${D(4)}, 06:00 Uhr`, wennKeineAntwort: 'So wirkt es, wenn diese Person ab Donnerstag nicht kommt.' }); expect(f.zusage.eintraege.map((e) => [Boolean(e.name), e.zustand])).toEqual([[true, 'offen']]); expect(f.zusage.rechnung.ev[0]).toMatchObject({ von: w.tag(3), bis: w.tag(6) })
    expect(f.tuev).toMatchObject({ titel: 'XX-AB 1: der TÜV ist abgelaufen', person: 'Vera Wagen', objekte: ['fahrzeug:f1', 'schicht:4-4'], baustelle: 'Wagenau', stunden: 1.5 }); expect(f.tuev.was).toMatch(/an einem Tag vergeben/)
  })
  // 23.12. : l'étape « jetzt » est celle qui règle le cas. TÜV : le rendez-vous, pas l'assurance ; Zusage : la relance, pas le logement ; Absage : le remplaçant, pas ses papiers.
  it('„jetzt“ ist der Schritt, der den Fall löst', async () => {
    const f = je((await faelleLauf(faelleWelt('2026-12-23'))).FAELLE_A), jetzt = (x) => x.ablauf.schritte.filter((s) => s.stand === 'jetzt').map((s) => s.titel)
    expect(Object.fromEntries(['niemand', 'posten', 'abgesagt', 'zusage', 'tuev'].map((k) => [k, jetzt(f[k])]))).toEqual({ niemand: ['Suchen'], posten: ['Suchen'], abgesagt: ['Suchen'], zusage: ['Nachhalten'], tuev: ['TÜV terminieren'] })
    expect(f.abgesagt.ablauf).toMatchObject({ name: 'Absage: Ersatz und Folgen', von: 2 })
  })
  it('eine Schicht, die heute schon zu Ende ist, ist kein offener Posten mehr (JUMEAU-2, 25.12.)', () => {
    const t = '2026-12-25', m = (u) => berlinMinuten(t, u), e = (id, von, bis) => ({ engagementId: `KW52|${id}`, baustelle: 'Nord', segment: { von, bis }, posten: [{ funktion: '100 SI', anzahl: 2 }] }), welt = { personal: { zuteilungen: [{ engagementId: 'KW52|a', rolle: '100 SI' }] }, engagements: [e('a', m('06:00'), m('14:00')), e('b', m('08:00'), m('18:00')), e('n', m('22:00'), m('22:00') + 480)] }
    const l = (min) => { const o = offeneSchichten(welt, 'KW52', t, () => t, min); return [...o.posten, ...o.niemand].map((x) => x.id.slice(5)) }
    expect(l()).toEqual(['a', 'b', 'n']); expect(l(m('13:59'))).toEqual(['a', 'b', 'n']); expect(l(m('14:00'))).toEqual(['b', 'n']); expect(l(m('23:00'))).toEqual(['n'])
  })
  it('kein Befund, kein Fall: eine Abwesenheit ist keine Absage', async () => { expect((await faelleLauf(faelleWelt('2026-12-23', { leer: true }))).FAELLE_A).toEqual([]) })
  // K8, 23.12. : absence confirmée, Schicht dans une heure → un Fall de plus ; les autres Fälle ne bougent pas. Une personne absente reste dans les zuteilungen, seule sa `sperren` le dit.
  const sperren = (w, ...l) => { w.werte.WO.welt.personal.ressourcen = l.map(([id, ...t]) => ({ id, eigenschaften: { sperren: t.map((d) => ({ von: berlinMinuten(w.tag(d), '00:00'), bis: berlinMinuten(w.tag(d + 1), '00:00') })) } })); return w }
  it('eine Person, die abwesend im Plan steht, ergibt einen eigenen Fall; die anderen bleiben gleich', async () => {
    const vor = (await faelleLauf(faelleWelt('2026-12-23'))).FAELLE_A, w = sperren(faelleWelt('2026-12-23'), ['p4', 4]), nach = (await faelleLauf(w)).FAELLE_A, D = (n) => w.tag(n).split('-').reverse().join('.')
    expect(nach.map((x) => x.id)).toEqual(['niemand-groesserort', 'abwesend-wagenau', 'posten-testdorf', 'abgesagt-neinheim', 'zusage-fehlt', 'tuev-xxab1']); expect(nach.filter((x) => x.sorteId !== 'abwesend')).toEqual(vor)
    expect(je(nach).abwesend).toMatchObject({ sorte: 'Stelle unbesetzt', titel: `Wagenau: eine 100 SI fällt am ${D(4)} aus`, was: 'Verlangt ist eine 100 SI, die eingeteilte Person ist abwesend.', ursache: 'Die eingeteilte Person ist an diesem Tag als abwesend eingetragen.', objekt: 'schicht:4-4', person: null, zustand: 'blockiert', zustaendig: 'einsatzleiter', rechnung: { ids: [`${w.wk}|4|4`], kand: `${w.wk}|4|4` } })
    expect(JSON.stringify(je(nach).abwesend)).not.toMatch(/krank|urlaub/i)
  })
  it('Abwesenheit: die Schicht der nächsten 24 Stunden zuerst; vorbei, anderer Tag oder abgelehnt ergibt keinen', async () => {
    const lauf = async (heute, uhr, ...l) => { const w = sperren(faelleWelt(heute), ...l); w.jetzt = berlinMinuten(heute, uhr) * 60000; return je((await faelleLauf(w)).FAELLE_A).abwesend || null }
    expect(await lauf('2026-12-25', '05:00', ['p4', 4], ['p1', 4], ['p2', 4])).toMatchObject({ baustelle: 'Testdorf', titel: 'Testdorf: zwei Stellen fallen heute aus' })   // gleich früh: mehr Stunden zuerst
    expect(await lauf('2026-12-25', '23:40', ['p4', 4])).toBeNull(); expect(await lauf('2026-12-23', '08:00', ['p4', 3])).toBeNull(); expect(await lauf('2026-12-23', '08:00', ['p3', 3, 5])).toBeNull()
  })
  it('Absage: die Schicht der nächsten 24 Stunden geht vor der schwereren von später, und die andere wird genannt', async () => {
    const lauf = async (heute, uhr) => { const w = faelleWelt(heute), p = w.werte.BAU.mitarbeiter.m.objekte, tag = w.tag(4).split('-').reverse().join('.'); p.push({ ...p[1], id: 'mitarbeiter:p4', name: 'Eva Eilig', stunden: 4, links: [`schicht:${w.montag}:4-4`], bedingungen: [{ id: 'bestaetigt', name: `Bestätigt: abgelehnt am ${tag}`, zustand: 'blockiert' }] }); w.werte.BAU.mitarbeiter.m.objekte = p.map((x) => (x.id === 'mitarbeiter:p3' ? { ...x, bedingungen: [{ ...x.bedingungen[0], name: x.bedingungen[0].name.replace(/am .*?, /, 'am ') }] } : x)); w.jetzt = berlinMinuten(heute, uhr) * 60000; return je((await faelleLauf(w)).FAELLE_A).abgesagt }
    expect(await lauf('2026-12-23', '08:00')).toMatchObject({ person: 'Nora Nein', weitere: '1 weitere Person hat abgelehnt' }); expect(await lauf('2026-12-24', '23:00')).toMatchObject({ person: 'Eva Eilig', weitere: '1 weitere Person hat abgelehnt' })
  })
  it('ein nicht gelesenes Haus nimmt nur seine Sorten mit, und sagt es', async () => {
    const w = faelleWelt('2026-12-23'); w.werte.BAU.fuhrpark = { m: null }; const r = await faelleLauf(w)
    expect(r.FAELLE_A.map((x) => x.sorteId)).toEqual(['niemand', 'posten', 'abgesagt', 'zusage']); expect(r.nichtGelesen).toEqual([{ sorte: 'TÜV abgelaufen', grund: 'Fuhrpark: nicht gelesen' }])
    expect((await faelleLauf(faelleWelt('2026-12-23'))).nichtGelesen).toEqual([])
    // 24.12. : ein Haus, das die Rechte schließen, ist keine gefallene Lesung
    const z = faelleWelt('2026-12-23'); z.werte.BAU.fuhrpark = { art: 'verweigert', m: null }; expect((await faelleLauf(z)).nichtGelesen).toEqual([{ sorte: 'TÜV abgelaufen', grund: 'Fuhrpark: für dein Profil nicht sichtbar' }])
  })
  it('ein Fahrzeug-Punkt von heute geht vor dem Vorschlag der Woche; ohne beides kein Fall', async () => {
    const w = faelleWelt('2026-12-23'); w.werte.VORSCHLAG = { optionen: [{ schritte: [{ schichtId: `${w.wk}|4|4`, fahrzeugId: 'f1' }] }] }
    expect(je((await faelleLauf(w)).FAELLE_A).fahrzeug).toMatchObject({ baustelle: 'Wagenau', weitere: '1 Schicht der Woche braucht dafür ein anderes Fahrzeug' })
    w.werte.HEUTEROT = { punkte: [{ id: `SCHICHT|${w.wk}|3|3`, minuten: 480, text: 'Kein Fahrzeug.', gruende: [{ code: 'FAHRZEUG_OFFEN', text: 'Kein Fahrzeug' }] }] }
    expect(je((await faelleLauf(w)).FAELLE_A).fahrzeug).toMatchObject({ baustelle: 'Neinheim', was: 'Kein Fahrzeug.' })
  })
  it('am Sonntag rechnet „ab morgen“ in der nächsten Woche weiter', async () => { expect(sonntagVon('2026-12-27')).toBe('2026-12-27'); expect(sonntagVon('2026-12-28')).toBe('2027-01-03'); expect(tageText(['2026-12-22', '2026-12-24'])).toBe('Dienstag und Donnerstag'); expect(kastenPfad('2027-01-02', 'x|7|5')).toBe('/plan/kw53-2026/kasten-7') })
  // Z3, 23.12. : un cas disait 7,5 (une personne) ou 8 (la Pause comprise), son Weg 22,5 (l'équipe). Le vrai Rechenkern compte ici à côté : les deux nombres sont les mêmes.
  it('jeder Fall nennt die Stunden, die der Rechenkern für dieselben Schichten verloren gibt', async () => {
    const w = sperren(faelleWelt('2026-12-23'), ['p4', 4]), id = (b, d) => `${w.wk}|${b}|${d}`, W = w.werte.WO.welt, P = [{ funktion: '100', anzahl: 3, pflicht: true }]
    for (const e of W.engagements) if (e.engagementId === id(4, 4)) { e.posten = P; e.segment = { ...e.segment, von: e.segment.bis - 480 } }
    for (const x of ['a1', 'a2']) { W.personal.zuteilungen.push({ engagementId: id(4, 4), ressourceId: x, rolle: '100' }) }
    w.werte.VORSCHLAG = { optionen: [{ schritte: [{ schichtId: id(2, 4), fahrzeugId: 'f1' }] }] }
    const f = je((await faelleLauf(w)).FAELLE_A), kern = (ids) => Math.round(besteKombination({ ...W, personal: { ...W.personal, ressourcen: [] } }, {}, { umfang: ids }).vorher.minutenVerloren / 6) / 10
    expect(f.abwesend).toMatchObject({ baustelle: 'Wagenau', stunden: 22.5, stundenText: '22,5 Std. der ganzen Schicht, davon 7,5 Std. dieser Stelle' })
    expect(f.fahrzeug).toMatchObject({ baustelle: 'Testdorf', stunden: 22.5 }); expect(f.tuev.stunden).toBe(22.5)
    for (const k of ['niemand', 'abwesend', 'posten', 'fahrzeug']) expect([k, f[k].stunden]).toEqual([k, kern(f[k].rechnung.ids)])
    // une Schicht partageable ne perd que ses places vides, comme dans le Rechenkern
    for (const e of W.engagements) if (e.engagementId === id(4, 4)) e.teilbar = true
    expect(je((await faelleLauf(w)).FAELLE_A).abwesend).toMatchObject({ stunden: 7.5, stundenText: '7,5 Std. dieser Stelle' })
  })
  it('ist ein Teil des Vertrags', () => { expect(teil).toMatchObject({ name: 'faelle_a', liefert: ['FAELLE_A'], tabellen: [] }) })
})
