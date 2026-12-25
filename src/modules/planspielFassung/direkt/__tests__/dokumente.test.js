// K4 · Teil « dokumente » et Bauer « dok » : le lieu vient de la maison, ce qui est retenu et libéré se prouve, une maison non lue ne se compare pas. Monde inventé.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { dokumenteAus, vergleich, rechnungSatz, dokumentSatz, wartetSatz, ABGELEHNT } from '../dokumente.js'
import { teil, sperrenLesen, schirmeLesen } from '../teile/dokumente.js'
import { teil as bauer, dokBauen } from '../bauer/dok.js'
import { teilFehler, laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'

const b = (id, zustand, name = id) => ({ id, name, zustand })
const haus = (objekte, stufen) => ({ m: { achse: { stufen: stufen.map(([id, name]) => ({ id, name })) }, objekte } })
const anfrage = (stufe, bed) => ({ id: 'anfrage:a1', art: 'beleg', name: 'Alba Test · Sonderfahrt', stufe, zustand: 'offen', links: ['mitarbeiter:p1'], bedingungen: bed })
const wagen = (id, bed) => ({ id: 'fahrzeug:' + id, art: 'fahrzeug', name: 'XX-UE ' + id, stufe: 'pruefen', zustand: 'blockiert', links: ['mitarbeiter:p1'], bedingungen: bed })
const schein = (gut) => ({ id: 'schein:p1', art: 'dokument', name: 'Führerschein von Alba Test', stufe: 'pruefen', zustand: gut ? 'ok' : 'offen', links: ['mitarbeiter:p1', 'fahrzeug:1'], bedingungen: [b('gueltig', gut ? 'ok' : 'blockiert')] })
const dok = (id, stufe, geprueft, gueltig, woche, mehr = {}) => ({ id: 'dokument:' + id, art: 'dokument', name: 'SiPo-Schein – Alba Test', stufe, zustand: 'offen', links: ['mitarbeiter:p1'], bedingungen: [b('geprueft', geprueft), b('gueltig', gueltig), b('woche', woche)], ...mehr })
const RK = [['beleg', 'Tankbeleg fehlt'], ['pruefung', 'Tankbeleg zu prüfen'], ['fertig', 'Abgeschlossen']], RV = [['ungeprueft', 'Noch nicht geprüft'], ['gueltig', 'Gültig'], ['woche', 'Läuft diese Woche ab'], ['abgelaufen', 'Abgelaufen']]
const welt = ({ k = [], f = [], v = [], l = [] } = {}) => ({ kraftstoff: haus(k, RK), fuhrpark: haus(f, [['pruefen', 'Prüfen']]), verwaltung: haus(v, RV), berichte: haus(l, [['pruefung', 'LN-Management'], ['offen', 'Offen'], ['fertig', 'Ablage']]) })
const SCH = ['2026-12-28', '2026-12-31', '2027-01-02', '2027-01-04'].map((datum) => ({ datum, kasten: 2, ma: 'p1', baustelle: 'Probeheim' })), KEINE = { tor: new Map(), ersatz: new Set() }
const Z = { heute: '2026-12-31', sonntag: '2027-01-03' }, aus = (w, mehr = {}) => dokumenteAus({ BAU: welt(w), schichten: SCH, sperren: KEINE, ...Z, ...mehr })
const folge = (a, c, o = {}) => vergleich(vergleich(null, a, { heute: Z.heute, uhr: '08:00' }), c, { heute: Z.heute, uhr: '08:01', ...o }).neu

describe('Dokumente: Ort und was sie halten', () => {
  it('der Raum ist der des Hauses, und ein Tankbeleg hält seine Anfrage, bis er geprüft ist', () => {
    const fehlt = aus({ k: [anfrage('beleg', [b('beleg', 'offen')])] }), da = aus({ k: [anfrage('pruefung', [b('beleg', 'ok'), b('geprueft', 'offen')])] })
    expect(fehlt.liste[0]).toMatchObject({ haus: 'kraftstoff', raum: 'Tankbeleg fehlt', lage: 'fehlt' }); expect(da.liste[0]).toMatchObject({ raum: 'Tankbeleg zu prüfen', lage: 'ungeprueft' })
    const n = folge(fehlt, da); expect(n).toHaveLength(1); expect(n[0].frei).toEqual([]); expect(n[0].wartet).toHaveLength(1); expect(n[0].satz).toBe('Der Tankbeleg von Alba Test ist da und noch nicht geprüft.')
  })
  it('verlässt die Anfrage die Liste, gilt sie nur als frei, wenn das Haus sie bei den abgeschlossenen führt', () => {
    const da = aus({ k: [anfrage('pruefung', [b('beleg', 'ok'), b('geprueft', 'offen')])] }), weg = aus({})
    expect(folge(da, weg)).toEqual([]); expect(folge(da, weg, { erledigt: (k) => k === 'tankbeleg|anfrage:a1' })[0].frei[0].satz).toBe('Tankanfrage von Alba Test: abgeschlossen.')
  })
  it('ein Führerschein gibt nur das Fahrzeug frei, das er sperrte, und nennt, was weiter sperrt', () => {
    const vor = aus({ f: [schein(false), wagen('1', [b('schein', 'blockiert')]), wagen('2', [b('tuev', 'blockiert')])] }), nach = aus({ f: [schein(true), wagen('1', [b('schein', 'ok')])] })
    expect(vor.liste[0].haelt.map((h) => h.id)).toEqual(['fahrzeug:1'])
    const [n] = folge(vor, nach, { offen: () => ['XX-UE 1: TÜV abgelaufen'] }); expect(n.frei.map((x) => x.id)).toEqual(['fahrzeug:1']); expect(n.wartet.map((x) => x.satz)).toEqual(['XX-UE 1: TÜV abgelaufen'])
  })
  it('ein abgelaufener Nachweis hält die Schichten ab heute, auch über den Jahreswechsel, nie die der nächsten Woche', () => {
    expect(aus({ v: [dok('a', 'abgelaufen', 'ok', 'blockiert', 'blockiert')] }).liste[0].haelt.map((h) => h.datum)).toEqual(['2026-12-31', '2027-01-02'])
    expect(aus({ v: [dok('a', 'woche', 'ok', 'ok', 'blockiert', { frist: '01.01.2027' })] }).liste[0].haelt.map((h) => h.datum)).toEqual(['2027-01-02'])
  })
  it('der neue Nachweis trägt, was der alte hielt, und gibt es erst nach der Prüfung frei', () => {
    const quali = { id: 'beleg:quali:q1', art: 'dokument', name: 'Nachweis – SiPo-Schein – Alba Test', stufe: 'ungeprueft', zustand: 'offen', links: ['mitarbeiter:p1'], bedingungen: [b('erhalten', 'ok'), b('geprueft', 'offen')] }
    const alt = dok('a', 'abgelaufen', 'ok', 'blockiert', 'blockiert'), sperren = { tor: new Map([['p1', [{ dokumentId: 'n', fuer: 'SI' }]]]), ersatz: new Set(['n']) }
    const s0 = aus({ v: [alt] }), s1 = aus({ v: [alt, quali] }), s2 = aus({ v: [dok('n', 'ungeprueft', 'offen', 'ok', 'ok')] }, { sperren }), s3 = aus({ v: [dok('n', 'gueltig', 'ok', 'ok', 'ok')] })
    const [n1] = folge(s0, s1), [n2] = folge(s1, s2), [n3] = folge(s2, s3)
    expect([n1.frei, n1.wartet.length]).toEqual([[], 2]); expect([n2.frei, n2.wartet.map((x) => x.art)]).toEqual([[], ['schicht', 'schicht', 'person']])
    expect(n3.frei.map((x) => x.art)).toEqual(['schicht', 'schicht', 'person']); expect(n3.wartet).toEqual([])
  })
})

describe('Dokumente: Ehrlichkeit', () => {
  it('die erste Lesung und eine ruhige Lesung melden nichts ; ein weggefallenes Dokument ist keine Ankunft', () => {
    const a = aus({ f: [schein(true)] }); expect(vergleich(null, a, { heute: Z.heute, uhr: '08:00' }).neu).toEqual([]); expect(folge(a, a)).toEqual([]); expect(folge(a, aus({}))).toEqual([])
  })
  it('ein nicht gelesenes Haus wird genannt und nicht verglichen ; danach zählt der letzte gelesene Stand', () => {
    const vor = aus({ f: [schein(false), wagen('1', [b('schein', 'blockiert')])] }), nach = aus({ f: [schein(true), wagen('1', [b('schein', 'ok')])] }), w = welt(); w.fuhrpark = { m: null }
    const luecke = dokumenteAus({ BAU: w, schichten: SCH, sperren: KEINE, ...Z }); expect(luecke.nichtGelesen).toEqual(['Fuhrpark'])
    const v1 = vergleich(null, vor, { heute: Z.heute, uhr: '1' }), v2 = vergleich(v1, luecke, { heute: Z.heute, uhr: '2' }), v3 = vergleich(v2, nach, { heute: Z.heute, uhr: '3' })
    expect(v2.neu).toEqual([]); expect(v3.neu[0].frei).toHaveLength(1)
  })
  it('Schichten oder Regel nicht gelesen: gesagt, nie still null', () => { expect(dokumenteAus({ BAU: welt({ v: [dok('a', 'gueltig', 'ok', 'ok', 'ok')] }), schichten: null, sperren: null, ...Z }).nichtGelesen).toEqual(['Schichten', 'Regel der Nachweise']) })
  it('ein geschlossenes Haus ist „nicht sichtbar“, keine Panne ; ein stilles offenes Haus sagt je nach Recht das eine oder das andere', () => {
    const w = welt(); w.kraftstoff = { art: 'verweigert', m: null }; w.verwaltung.m.nichtGelesen = ['Dokumente der Mitarbeiter']
    const ohne = dokumenteAus({ BAU: w, schichten: SCH, sperren: null, ansichten: ['plan'], ...Z }), mit = dokumenteAus({ BAU: w, schichten: SCH, sperren: null, ansichten: ['dokumente'], ...Z }), unklar = dokumenteAus({ BAU: w, schichten: SCH, sperren: null, ansichten: null, ...Z })
    expect([ohne.nichtSichtbar, ohne.nichtGelesen]).toEqual([['Kraftstoff', 'Dokumente der Mitarbeiter'], []]); expect([mit.nichtSichtbar, mit.nichtGelesen]).toEqual([['Kraftstoff'], ['Dokumente der Mitarbeiter']]); expect(unklar.nichtGelesen).toEqual(['Dokumente der Mitarbeiter'])
  })
  it('die Rechte kommen aus der App: die Einsatzleitung sieht die Nachweise im Datencenter nicht, die Verwaltung schon', async () => {
    expect((await schirmeLesen('einsatzleiter')).includes('kategorie:ma_dokument')).toBe(false); expect(await schirmeLesen('verwaltung')).toEqual(expect.arrayContaining(['dokumente', 'kategorie:ma_dokument']))
  })
  it('kommt eine ausgefallene Lesung zurück, gilt ihr Inhalt nicht als neu', () => {
    const v = { v: [dok('n', 'ungeprueft', 'offen', 'ok', 'ok')] }, a = aus(v), w = welt(); w.verwaltung.m.nichtGelesen = ['Dokumente der Mitarbeiter']; const b1 = dokumenteAus({ BAU: w, schichten: SCH, sperren: KEINE, ansichten: ['dokumente'], ...Z })
    const v1 = vergleich(null, a, { heute: 'a', uhr: '1' }), v2 = vergleich(v1, b1, { heute: 'a', uhr: '2' }); expect(vergleich(v2, a, { heute: 'a', uhr: '3' }).neu).toEqual([])
  })
  it('was in einem geschlossenen Haus wartet, wird gezählt und nicht genannt', () => {
    const w = welt({ v: [dok('a', 'abgelaufen', 'ok', 'blockiert', 'blockiert')] }); w.wochenplan = { art: 'verweigert', m: null }; const [d] = dokumenteAus({ BAU: w, schichten: SCH, sperren: KEINE, ...Z }).liste
    expect(d.haelt).toHaveLength(1); expect(wartetSatz(d.haelt[0])).toBe('2 weitere: für dein Profil nicht sichtbar')
  })
  it('ein zurückgegebener Leistungsnachweis: Baustelle und Tag, dazu, was noch fehlt', () => {
    expect(dokumentSatz({ sorte: 'leistungsnachweis', lage: 'abgelehnt', name: 'x', wer: 'Musterdorf am 21.12.2026' })).toBe('Zurückgegeben: Musterdorf am 21.12.2026. Der neue Nachweis fehlt noch.')
    expect(dokumentSatz({ sorte: 'leistungsnachweis', lage: 'gut', name: 'x', wer: 'Musterdorf am 21.12.2026' })).toBe('Der Leistungsnachweis für Musterdorf am 21.12.2026 ist angenommen.')
  })
  it('ein abgelehnter Tankbeleg heißt abgelehnt, nicht nur „fehlt“; der Satz kommt aus dem Haus Kraftstoff', async () => {
    const haus = (await import('node:fs')).readFileSync('src/modules/planspiel1215/lesen/innen/modell1222/domaenen/kraftstoff.js', 'utf8'), satz = (haus.match(/"([^"]*abgelehnt, ein neuer fehlt)"/) || [])[1]; expect(satz).toMatch(ABGELEHNT)
    const da = aus({ k: [anfrage('pruefung', [b('beleg', 'ok'), b('geprueft', 'offen')])] }), nein = aus({ k: [{ ...anfrage('beleg', [b('beleg', 'offen')]), grund: satz + ' seit 6 Tagen.' }] }), n = folge(da, nein)
    expect(n[0]).toMatchObject({ lage: 'abgelehnt', satz: 'Der Tankbeleg von Alba Test ist abgelehnt, ein neuer fehlt noch.', frei: [] }); expect(n[0].wartet).toHaveLength(1)
    expect(folge(nein, da)[0].satz).toBe('Der Tankbeleg von Alba Test ist da und noch nicht geprüft.')
  })
  it('ein angenommener Leistungsnachweis belegt seine Stunden und nennt den Stand der Rechnung', () => {
    const ln = (stufe, zustand) => ({ id: 'ln:2026-12-28:2-1', art: 'beleg', name: 'Probeheim', stufe, zustand, links: ['schicht:2026-12-28:2-1'], bedingungen: [] }), a = aus({ l: [ln('pruefung', 'offen')] }), c = aus({ l: [ln('fertig', 'ok')] })
    const geld = { montag: '2026-12-28', schichten: [{ id: 'schicht:2-1', rechnung: 'offen', rechnungText: 'keine Rechnung' }] }, [n] = folge(a, c, { offen: (h) => rechnungSatz(h, geld) })
    expect([n.satz, n.frei[0].satz, n.wartet[0].satz]).toEqual(['Der Leistungsnachweis für Probeheim am 29.12.2026 ist angenommen.', 'Die Stunden für Probeheim am 29.12.2026: belegt.', 'Probeheim am 29.12.2026: keine Rechnung'])
    expect(rechnungSatz(a.liste[0].haelt[0], null)).toEqual([]); expect(rechnungSatz(a.liste[0].haelt[0], { ...geld, schichten: [{ id: 'schicht:2-1', rechnung: null, rechnungText: 'nicht gelesen' }] })).toEqual([]); expect(rechnungSatz(a.liste[0].haelt[0], { ...geld, montag: '2027-01-04' })).toEqual([])
  })
  it('am nächsten Tag beginnt die Liste der Ankünfte neu ; ein späterer Stand ersetzt den früheren', () => {
    const f = aus({ k: [anfrage('beleg', [b('beleg', 'offen')])] }), d = aus({ k: [anfrage('pruefung', [b('beleg', 'ok'), b('geprueft', 'offen')])] }), v = vergleich(vergleich(null, f, { heute: 'a', uhr: '1' }), d, { heute: 'a', uhr: '2' })
    expect(vergleich(v, d, { heute: 'a', uhr: '3' }).neu).toHaveLength(1); expect(vergleich(v, d, { heute: 'b', uhr: '3' }).neu).toEqual([])
    const zu = vergleich(v, aus({}), { heute: 'a', uhr: '4', erledigt: () => true }).neu; expect(zu).toHaveLength(1); expect(zu[0].lage).toBe('gut')
  })
  it('das Register: Medizinisches wird weder genannt noch gezählt, eine gefallene Lesung ist null', async () => {
    const W = { dokumentTypen: [{ id: 'm', kategorie: 'medizinisch', name: 'x' }, { id: 't', kategorie: 'schein', name: 'y' }], maDokumente: [{ id: 'd1', mitarbeiterId: 'p1', typId: 'm', ablaufAm: '2026-01-01' }, { id: 'd2', mitarbeiterId: 'p1', typId: 't', ablaufAm: '2026-01-01' }, { id: 'd3', mitarbeiterId: 'p1', typId: 't', ablaufAm: '2028-01-01' }] }
    const V = { istMedizinisch: (k) => k === 'medizinisch', funktionenVon: () => [], dokumentPruefung: (d) => (d.id === 'd3' ? 'offen' : 'geprueft'), maPlanbar: () => ({ gruende: [{ dokumentId: 'd1', typId: 'm' }, { dokumentId: 'd3', typId: 't', funktionen: ['100'] }] }) }, S = { sGet: async () => W, frischGelesen: () => true }, F = { leseFehlerFuer: () => null }
    const r = await sperrenLesen([{ id: 'p1' }], Z.heute, { S, F, V, K: {} }); expect(r.tor.get('p1')).toEqual([{ dokumentId: 'd3', fuer: '100' }]); expect([...r.ersatz]).toEqual(['d3'])
    expect(await sperrenLesen([{ id: 'p1' }], Z.heute, { S: { ...S, frischGelesen: () => false }, F, V, K: {} })).toBe(null)
  })
})

describe('Teil und Bauer', () => {
  it('haben die Form des Socle, ohne festes Datum', () => { expect([teilFehler(teil), teilFehler(bauer)]).toEqual([[], []]); for (const f of ['dokumente.js', 'teile/dokumente.js', 'bauer/dok.js']) expect(readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')).not.toMatch(/20\d\d-\d\d|KW \d/) })
  it('Z_dok: Nummern der Stadt ; was die Stadt nicht zeigt, bleibt ein Satz ohne Nummer', () => {
    const D = { ...aus({ v: [dok('a', 'abgelaufen', 'ok', 'blockiert', 'blockiert')] }), neu: [] }, z = dokBauen(D, { 'dokument:a': [['verwaltung', 3, 7]], 'schicht:2026-12-28:2-3': [['einsatzleitung', 0, 4], ['wochenplan', 1, 5]] }, '2026-12-28')
    expect(z.d[7].w.map((x) => x[1])).toEqual([5, null]); expect(dokumentSatz(D.liste[0])).toBe('Der Nachweis „SiPo-Schein“ von Alba Test ist abgelaufen.')
  })
  it('läuft im Socle und behält den Vergleich von einem Durchgang zum nächsten', async () => {
    let w = welt({ f: [schein(false), wagen('1', [b('schein', 'blockiert')])] }); const vor = { name: 'vor', braucht: [], liefert: ['BAU', 'IQ', 'KENN'], tabellen: ['x'], rechne: async () => ({ BAU: w, IQ: { schichten: SCH, mitarbeiter: [] }, KENN: {} }) }
    const K1 = kontextNeu({ jetzt: Date.UTC(2026, 11, 31, 9) }); await laufen(K1, [vor, teil, bauer]); w = welt({ f: [schein(true), wagen('1', [b('schein', 'ok')])] })
    const K2 = kontextNeu({ jetzt: Date.UTC(2026, 11, 31, 10), alt: K1 }); await laufen(K2, [vor, teil, bauer]); expect(K1.Z_dok.neu).toEqual([]); expect(K2.Z_dok.neu[0]).toMatchObject({ z: '11:00', h: 'fuhrpark', c: 'ok' }); expect(K2.Z_dok.neu[0].f).toHaveLength(1)
  })
  it('läuft auch auf einem älteren Socle ohne K.letzte', async () => {
    const o = { profil: 'chefin', heute: Z.heute, montag: '2026-12-28', uhr: '08:00', werte: new Map(), BAU: welt(), IQ: { schichten: SCH, mitarbeiter: [] } }
    const K = new Proxy(o, { get: (x, k) => { if (k in x || typeof k === 'symbol') return x[k]; throw new Error('nicht da: ' + String(k)) } }); expect((await teil.rechne(K)).DOKUMENTE.neu).toEqual([])
  })
})
