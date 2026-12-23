// Une épreuve par chiffre (contrat 1223, ligne 38). Données INVENTÉES.
import { describe, it, expect } from 'vitest'
import { ZAHLEN_LISTE, schichtenAus, zahlenApp, zahlenSeite, vergleichen, geldAus, lageGegenPlan, kartenZahlen } from '../pruefung/zahlen.js'
import { teil } from '../teile/zahlen.js'
import { teilFehler } from '../lauf.js'

const e = (block, tag, name, x = {}) => ({ block, tag, name, net: 450, baustelle: `Baustelle ${block}`, anr: 'A-1', wirk: { zaehlt: true }, ...x })
const PLAN = [e(0, 0, 'eins'), e(0, 0, 'zwei'), e(1, 1, 'eins', { nein: 1 }), e(1, 1, 'drei', { net: 480 }), e(2, 2, 'vier', { wirk: { zaehlt: false } }), e(3, 3, 'fünf', { anr: '' })]
const lage = { minutenGefordert: 2280, minutenGedeckt: 1380, minutenOffen: 900, schichten: 3, schichtenOffen: 1 }
const APP = () => zahlenApp({ einsaetze: PLAN, bestaetigt: (x) => !x.nein, durch: (x) => (x.block === 0 ? true : null), belegt: (b) => b === 0, lage, vergangenOffen: 450, geld: { vertraege: 6800, erloese: 3 } })
const SEITE = () => ({ d1: { bahn: [[[], [3], [0, 1]], [[], [], [0, 1, 3]], [[], [1], [0, 3]], [[], [1, 3], [0]], [[], [1, 3], [0]], [[], [], []], [[], [], []]], bs: [{ j: 1 }, { j: 1 }, { j: 0 }, { j: 1 }] },
  d2: { sh: { wo: { stunden: 38, schichten: 3 }, b: [{}, {}, { wo: [['erledigt', 2, 30.5], ['offen', 1, 7.5]] }] }, m: { kosten: { c: { g: { vertraege: 6800, erloes: 3 } } } } },
  lage: { gelesen: true, lage: { v: { off: 450 }, d: { gef: 2280, ged: 1380, off: 900, n: 3, no: 1 } } }, teiler: 3 })
const probe = (seite, app = APP()) => Object.fromEntries(vergleichen(app, zahlenSeite(seite), { gelesenApp: 1, gelesenSeite: 1 }).map((z) => [z.id, z]))

describe('la page exacte passe partout', () => {
  const z = probe(SEITE())
  it.each(ZAHLEN_LISTE.map(([id, name]) => [id, name]))('%s · %s', (id) => { expect(z[id]).toMatchObject({ stand: 'gleich', abstand: 0 }) })
})

describe('un seul chiffre faux est trouvé, et lui seul', () => {
  const FALSCH = { 'woche.stunden': (s) => { s.d2.sh.wo.stunden += 0.5 }, 'woche.schichten': (s) => { s.d2.sh.wo.schichten += 1 }, 'woche.teiler': (s) => { s.teiler = 121 }, 'bestaetigt.stunden': (s) => { s.d2.sh.b[2].wo[0][2] = 22.5 },
    'lage.gefordert': (s) => { s.lage.lage.d.gef += 60 }, 'lage.gedeckt': (s) => { s.lage.lage.d.ged += 60 }, 'lage.gefaehrdet': (s) => { s.lage.lage.v.off = 900 }, 'lage.offen': (s) => { s.lage.lage.d.off += 60 }, 'lage.schichten': (s) => { s.lage.lage.d.n += 1 }, 'lage.schichtenOffen': (s) => { s.lage.lage.d.no += 1 },
    'baustellen.aktiv': (s) => { s.d1.bs[2].j = 1 }, 'bahnhof.1': (s) => { s.d1.bahn[0][2].push(9) }, 'bahnhof.2': (s) => { s.d1.bahn[1][2].pop() }, 'bahnhof.3': (s) => { s.d1.bahn[2][2].pop() }, 'bahnhof.4': (s) => { s.d1.bahn[3][2] = [] }, 'bahnhof.5': (s) => { s.d1.bahn[4][2] = [] },
    'geld.vertraege': (s) => { s.d2.m.kosten.c.g.vertraege = 1 }, 'geld.erloese': (s) => { s.d2.m.kosten.c.g.erloes = 0 } }
  it('chaque chiffre de la liste a son épreuve', () => { expect(Object.keys(FALSCH).sort()).toEqual(ZAHLEN_LISTE.map(([id]) => id).sort()) })
  it.each(Object.keys(FALSCH))('%s', (id) => { const s = SEITE(); FALSCH[id](s); expect(Object.values(probe(s)).filter((z) => z.stand !== 'gleich').map((z) => z.id)).toEqual([id]) })
})

describe('règles', () => {
  it('une Schicht annulée ne compte nulle part ; une seule réponse manquante garde les heures des autres', () => {
    const a = APP(); expect(a['woche.schichten']).toBe(3); expect(a['woche.stunden']).toBe(38); expect(a['bestaetigt.stunden']).toBe(30.5); expect(a['bahnhof.3']).toBe(2); expect(a['bahnhof.1']).toBe(2)
  })
  it('« Gefährdet » : seulement ce qu’on peut encore perdre', () => { expect(APP()['lage.offen']).toBe(15); expect(APP()['lage.gefaehrdet']).toBe(7.5) })
  it('pas lu : dit, jamais 0', () => {
    const leer = probe(SEITE(), zahlenApp()); expect(Object.values(leer).every((z) => z.stand === 'nicht gelesen' && z.app === null)).toBe(true)
    expect(zahlenApp({ einsaetze: PLAN })['bestaetigt.stunden']).toBeNull(); expect(Object.values(zahlenSeite({})).every((x) => x === null)).toBe(true)
  })
  it('deux instants différents ne se comparent pas', () => { expect(vergleichen(APP(), zahlenSeite(SEITE()), { gelesenApp: 1, gelesenSeite: 2 }).every((z) => z.stand === 'nicht vergleichbar')).toBe(true); expect(vergleichen(APP(), zahlenSeite(SEITE()))[0].stand).toBe('nicht vergleichbar') })
  it('Finanzen : une facture annulée ne compte pas, un montant illisible n’est pas 0', () => {
    expect(geldAus({ rechnungen: [{ netto: 1.1 }, { netto: 2.2 }, { netto: 9, status: 'storniert' }], projekte: [{ lose: [{ positionen: [{ preis: 2, mengeLV: 3, mengeNT: 1 }] }] }] })).toEqual({ rechnungen: 2, erloese: 3.3, vertraege: 8 })
    expect(geldAus({ rechnungen: [{ netto: null }] })).toEqual({ rechnungen: 1, erloese: null, vertraege: null })
  })
  it('Lage et Wochenplan : la différence est faite de Posten ouverts, sinon elle est dite', () => {
    const s = schichtenAus(PLAN), w = (id, minuten) => ({ schichtId: `21.12-27.12.26|${id}`, minuten })
    expect(lageGegenPlan(s, [w('0|0', 1350), w('1|1', 930), w('3|3', 450)])).toEqual({ zeilen: [{ id: '0-0', offenePosten: 450 }], minuten: 450, stimmt: true })
    expect(lageGegenPlan(s, [w('0|0', 900), w('1|1', 930)]).stimmt).toBe(false)
  })
  it('la carte : deux maisons dans un bâtiment, chaque objet une fois ; un objet sans pièce est nommé', () => {
    const m = (ids, stufe = 'a') => ({ achse: { stufen: [{ id: 'a' }] }, objekte: ids.map((id) => ({ id, art: 'beleg', stufe, zustand: 'blockiert' })) }), d1 = { o: [{ z: 'x' }, { z: 'x' }, { z: 'ok' }], h: { eins: { r: [{ d: [0, 2] }] }, zwei: { r: [{ d: [1] }] }, drei: { r: [{ d: [] }] } } }
    const [a, b] = kartenZahlen(d1, { eins: { ort: 'p', modell: m(['x']) }, zwei: { ort: 'p', modell: m(['y']) }, drei: { ort: 'q', modell: m(['z'], 'weg') } })
    expect(kartenZahlen(d1, { drei: { ort: 'q', modell: m(['z'], null) } })[0]).toMatchObject({ app: 0, stand: 'gleich' })
    expect(kartenZahlen(d1, { eins: { ort: 'p', modell: m(['schicht:0-0']) }, zwei: { ort: 'p', modell: m(['schicht:2026-12-21:0-0']) } })[0].app).toBe(1)
    expect(a).toMatchObject({ app: 2, seite: 1, stand: 'abweichung', ohneRaum: 0 }); expect(b).toMatchObject({ app: 1, seite: 0, stand: 'abweichung', ohneRaum: 1 })
  })
  it('les ponts : une Schicht qui attend compte une fois, un pont absent n’est pas 0', () => {
    const el = { objekte: [{ id: '1', art: 'schicht', bedingungen: [{ id: 'fahrzeug', zustand: 'blockiert' }, { id: 'person', zustand: 'offen' }] }, { id: '2', art: 'schicht', bedingungen: [{ id: 'fahrzeug', zustand: 'ok' }] }] }
    const z = Object.fromEntries(kartenZahlen({ bruecke: { fahrzeug: { r: [[], [7], []] }, person_regel: { r: [[], [], []] } } }, { einsatzleitung: { ort: 'e', modell: el } }).map((x) => [x.id, x]))
    expect(z['bruecke.fahrzeug'].stand).toBe('gleich'); expect(z['bruecke.person']).toMatchObject({ app: 1, seite: 0, stand: 'abweichung' }); expect(z['bruecke.material']).toMatchObject({ seite: null, stand: 'nicht gelesen' })
  })
  it('un montant sans le droit : la page se tait, un nombre y est une faute', () => {
    const o = { gelesenApp: 1, gelesenSeite: 1, gesperrt: ['geld.vertraege', 'geld.erloese'] }, z = (geld) => Object.fromEntries(vergleichen({ 'geld.vertraege': 6800 }, geld, o).map((x) => [x.id, x]))
    expect(z({ 'geld.vertraege': 6800 })['geld.vertraege']).toMatchObject({ stand: 'abweichung', app: null }); expect(z({})['geld.vertraege'].stand).toBe('gesperrt')
  })
  it('Geplant : il manque un Posten, ou les Posten ne sont pas lus', () => {
    const o = { einsaetze: PLAN }; expect(zahlenApp(o)['bahnhof.2']).toBe(3); expect(zahlenApp({ ...o, postenOffen: new Set(['1-1']) })['bahnhof.2']).toBe(2); expect(zahlenApp({ ...o, postenOffen: null })['bahnhof.2']).toBe(null)
  })
  it('une semaine sans feuille : un vrai 0 partout, pas « nicht gelesen »', () => {
    const z = zahlenApp({ einsaetze: [], bestaetigt: () => null, durch: () => null, belegt: () => null })
    for (const id of ['woche.stunden', 'woche.schichten', 'bestaetigt.stunden', 'baustellen.aktiv', 'bahnhof.1', 'bahnhof.3', 'bahnhof.4', 'bahnhof.5']) expect(z[id]).toBe(0)
  })
  it('le Teil a la bonne forme', () => { expect(teilFehler(teil)).toEqual([]) })
})
