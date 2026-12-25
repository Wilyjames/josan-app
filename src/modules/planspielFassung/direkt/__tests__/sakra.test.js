import { describe, it, expect } from 'vitest'
import { unterkunftHaus, STUFEN, teil } from '../teile/sakra.js'
import { teilFehler, laufen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'

const HEUTE = '2026-03-11'
const e = (id, von, bis, o = {}, daten = {}) => ({ id, baustelle: 'Feld ' + id, von, bis, wahl: 'unterkunft', zurueckgenommen: false, mitarbeiter_id: 'm-' + id, ...o, daten: { mitarbeiterName: 'Test ' + id, nachtSchicht: false, entschiedenAm: '2026-03-01', ...daten } })
const bau = (o) => unterkunftHaus({ heute: HEUTE, entscheidungen: [], kandidaten: [], haus: { objekte: [] }, haeuser: [], bedarf: { personen: [], summe: { offen: 0, pruefen: 0 } }, ...o })
const wo = (h, id) => { const o = h.objekte.find((x) => x.id === id); return o && [o.stufe, o.zustand] }
const person = (name, status, tage, o = {}) => ({ name, maId: 'm-' + name, baustelle: 'Feld ' + name, status, tage, von: tage[0], bis: tage[tage.length - 1], tageText: 'Mi, Do', fehlt: status === 'pruefen' ? ['Startadresse'] : [], ...o })

describe('planspielFassung · direkt · sakra (Unterkunft)', () => {
  it('hat die Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]); expect(teil.liefert).toEqual(['SAKRA']); expect(teil.tabellen).toContain('unterkunft_entscheidungen') })
  it('eine Entscheidung ohne Haus erscheint: heute, vorbei, zurückgenommen', () => {
    const h = bau({ entscheidungen: [e('a', '2026-03-10', '2026-03-12'), e('b', '2026-03-01', '2026-03-05'), e('c', '2026-03-01', '2026-03-05', { zurueckgenommen: true })] })
    expect(wo(h, 'unterkunft:a')).toEqual(['bewohnt', 'offen']); expect(wo(h, 'unterkunft:b')).toEqual(['auszug', 'ok']); expect(wo(h, 'unterkunft:c')).toEqual(['problem', 'ohne'])
    expect(h.antwort).toBe('1 Person ist heute untergebracht. Häuser und Betten sind in der App noch nicht erfasst.'); expect(h.objekte[0].gesten.map((g) => g.name)).toEqual(['Bett zuweisen', 'Belegung ändern'])
  })
  it('„Fahrt“ ist kein Bett, „offen“ ist nicht entschieden, Künftiges ist nicht vorbei, ohne Ende läuft weiter', () => {
    const h = bau({ entscheidungen: [e('f', '2026-03-10', '2026-03-12', { wahl: 'fahrt' }), e('o', '2026-03-12', '2026-03-13', { wahl: 'offen' }), e('k', '2026-03-14', '2026-03-15'), e('u', '2026-03-02', ''), e('s', '2026-03-10', '2026-03-12', {}, { schritt: 'bedarf_bestaetigt' }), e('z', '2026-03-09', '2026-03-12', {}, { schritt: 'beendet' })] })
    expect(wo(h, 'unterkunft:f')).toBeUndefined(); expect(wo(h, 'unterkunft:o')).toEqual(['bedarf', 'offen']); expect(wo(h, 'unterkunft:k')).toEqual(['zuweisen', 'offen']); expect(wo(h, 'unterkunft:u')).toEqual(['bewohnt', 'offen']); expect(wo(h, 'unterkunft:s')).toEqual(['zuweisen', 'blockiert']); expect(wo(h, 'unterkunft:z')).toEqual(['auszug', 'ok'])
    expect(h.objekte.filter((o) => o.stufe !== 'auszug').some((o) => /vorbei/.test(o.grund))).toBe(false); expect(h.hinweise.join(' ')).toMatch(/1 Entscheidung lautet „täglich fahren“/)
  })
  it('wer schon ein Bett hat, zählt einmal; das Haus wird nicht verneint', () => {
    const h = bau({ entscheidungen: [e('a', '2026-03-10', '2026-03-12')], haus: { objekte: [{ id: 'bett:h1:B1', art: 'bett', stufe: 'bewohnt' }, { id: 'problem:p', art: 'nachricht', stufe: 'klaeren' }] }, haeuser: [{ id: 'h1', belegungen: [{ maId: 'm-a', name: 'Test a', von: '2026-03-10', bis: '' }] }] })
    expect(h.objekte.map((o) => [o.id, o.stufe])).toEqual([['bett:h1:B1', 'bewohnt'], ['problem:p', 'problem']]); expect(h.antwort).toBe('1 Person ist heute untergebracht.'); expect(h.hinweise.join(' ')).not.toMatch(/kein Haus/)
  })
  it('ein künftiger Aufenthalt mit einem Bett, das alle Tage deckt, fehlt nicht ; ein zu kurzes oder storniertes Bett zählt nicht (JUMEAU-2 25.12)', () => {
    const b = (bis, o = {}) => bau({ entscheidungen: [e('k', '2026-03-14', '2026-03-15')], haeuser: [{ id: 'h1', belegungen: [{ maId: 'm-k', name: 'Test k', von: '2026-03-10', bis, ...o }] }] })
    for (const bis of ['', '2026-03-15', '2026-03-20']) expect(wo(b(bis), 'unterkunft:k')).toBeUndefined(); for (const h of [b('2026-03-14'), b('', { status: 'storniert' }), b('', { maId: 'm-z', name: 'Zed' })]) expect(wo(h, 'unterkunft:k')).toEqual(['zuweisen', 'offen'])
  })
  it('der Bedarf der Woche kommt aus dem Bildschirm „Bedarf“, ohne Entschiedene und ohne Vergangenes; die Zahl des Bildschirms steht dabei', () => {
    const h = bau({ entscheidungen: [e('X', '2026-03-10', '2026-03-12', { mitarbeiter_id: null }, { mitarbeiterName: ' test  x' })], bedarf: { summe: { offen: 3, pruefen: 1 }, personen: [person('X', 'offen', [HEUTE], { name: 'Test X', baustelle: 'Feld X' }), person('A', 'offen', [HEUTE, '2026-03-12']), person('B', 'pruefen', ['2026-03-12']), person('V', 'offen', ['2026-03-09']), person('N', 'ohne_bedarf', [HEUTE])] } })
    expect(h.objekte.filter((o) => o.stufe === 'bedarf').map((o) => [o.name, o.zustand])).toEqual([['A', 'blockiert'], ['B', 'offen']])
    expect(h.hinweise.join(' ')).toContain('zählt diese Woche 3 offen und 1 mit fehlender Adresse; davon sind 1 schon entschieden und 1 schon vorbei.')
  })
  it('dieselbe Person steht nicht zweimal am Bedarf; ohne den Bildschirm bleibt, was das Modell vermutet', () => {
    const haus = { objekte: [{ id: 'ohnebett:m-A', art: 'person', name: 'A', stufe: 'bedarf', links: ['mitarbeiter:m-A'] }, { id: 'ohnehaus:Feld A', art: 'baustelle', stufe: 'bedarf' }] }
    const b = { summe: { offen: 2, pruefen: 0 }, personen: [person('A', 'offen', [HEUTE]), person('A', 'offen', ['2026-03-12'], { baustelle: 'Feld Z' })] }
    const h = bau({ haus, haeuser: [{ id: 'h' }], bedarf: b }); expect(h.objekte.map((o) => o.id)).toEqual(['bedarf:m-A:Feld A', 'bedarf:m-A:Feld Z']); expect(h.antwort).toMatch(/Bei 1 Person ist der Bedarf/)
    expect(bau({ haus, haeuser: [{ id: 'h' }], bedarf: null }).objekte.map((o) => o.id)).toEqual(['ohnebett:m-A', 'ohnehaus:Feld A'])
  })
  it('ein Kandidat erscheint, bis er entschieden, entfernt oder vorbei ist', () => {
    const k = (id, von, bis, o) => ({ ...e(id, von, bis), wahl: undefined, ...o })
    const h = bau({ entscheidungen: [e('b', '2026-03-12', '2026-03-13')], kandidaten: [k('a', '2026-03-12', '2026-03-13'), k('b', '2026-03-12', '2026-03-13'), k('c', '2026-03-12', '2026-03-13', { entfernt: true }), k('d', '2026-03-01', '2026-03-02')] })
    expect(h.objekte.filter((o) => /^kandidat/.test(o.id)).map((o) => o.id)).toEqual(['kandidat:a'])
  })
  it('der Kandidat sagt, woher er kommt; die berechnete Begründung ohne Betrag, ein freier Text nie', () => {
    const k = (id, daten) => ({ ...e(id, '2026-03-12', '2026-03-13', {}, daten), wahl: undefined }), h = bau({ kandidaten: [k('a', { quelle: 'automatisch', angelegtAm: '2026-03-10', grund: '120 km ≥ 100 km (einfache Fahrt) · Ersparnis 987,00 € (12 %)' }), k('h', { quelle: 'hand', angelegtAm: '2026-03-09', angelegtVon: 'Test Büro', grund: 'GEHEIM' })] })
    const n = (id) => h.objekte.find((x) => x.id === 'kandidat:' + id).bedingungen.slice(1).map((b) => b.name)
    expect(n('a')).toEqual(['Von der App vorgeschlagen am 10.03.2026', 'Warum: 120 km über 100 km (einfache Fahrt)']); expect(n('h')).toEqual(['Von Hand eingetragen am 09.03.2026 von Test Büro', 'Grund eingetragen, zu lesen im Modul Unterkunft']); expect(JSON.stringify(h)).not.toMatch(/GEHEIM|987/)
  })
  it('kein Haus in der App: eine Karte sagt, was einzutragen ist; nicht gelesen oder verdeckt: keine', () => {
    const da = (o) => bau(o).objekte.find((x) => x.id === 'erfassen:haus'), o = da({ entscheidungen: [e('a', '2026-03-10', '2026-03-12')] })
    expect(o.grund).toBe('1 Person ist heute untergebracht, das Haus dazu fehlt in der App.'); expect(o.gesten[0].name).toBe('Neue Unterkunft anlegen (mit Vertrag)'); for (const x of [{ haeuser: null }, { verdeckt: true }, { haeuser: [{ id: 'h' }] }]) expect(da(x)).toBeUndefined()
  })
  it('der Bedarf nennt den Weg zur Baustelle, seine Herkunft oder was fehlt', () => {
    const b = { summe: { offen: 1, pruefen: 0 }, personen: [person('A', 'offen', [HEUTE])] }, z = (o) => bau({ bedarf: b, ...o }).objekte.find((x) => /^bedarf:/.test(x.id)).bedingungen.map((x) => x.name).pop()
    expect(z({ wege: [{ ma: 'm-A', wege: [{ ort: 'feld a', km: 210.04, art: 'matrix' }] }] })).toBe('Weg zur Baustelle: 210 km einfach, in der App gemessen'); expect(z({ wege: [] })).toBe('Weg zur Baustelle: Entfernung noch nicht berechnet'); expect(z({})).toBe('Weg zur Baustelle nicht gelesen'); expect(z({ verdeckt: true })).toBe('Bett eingetragen: nein')
  })
  it('nicht gelesen ist nicht leer', () => {
    const h = unterkunftHaus({ heute: HEUTE }); expect(h.antwort).toMatch(/nicht vollständig gelesen/); expect(h.nichtGelesen).toHaveLength(5); expect(h.hinweise).toEqual([]); expect(h.achse.stufen.map((x) => x.id)).toEqual(STUFEN.map((x) => x.id)); for (const x of h.achse.stufen) expect(x.leer, x.id).toMatch(/Häuser und Betten.*nicht gelesen\.$/)
    const v = unterkunftHaus({ heute: HEUTE, entscheidungen: [], kandidaten: [], haeuser: [{ id: 'u', belegungen: [{ maId: 'm1', von: HEUTE }] }], bedarf: { personen: [] }, verdeckt: true })
    expect(v.antwort).toBe('Wer heute untergebracht ist, ist für dein Profil nicht sichtbar.'); for (const x of v.achse.stufen) expect(x.leer).toBe('Häuser und Betten: für dein Profil nicht sichtbar.')
    expect(unterkunftHaus({ heute: HEUTE, entscheidungen: [], kandidaten: [], haus: { objekte: [] }, haeuser: [], bedarf: { personen: [] } }).achse.stufen[0].leer).toBe('Hier wartet nichts.')
  })
  it('kein Betrag, keine Adresse und kein Angebotsname verlassen den Teil', () => {
    const h = bau({ entscheidungen: [e('a', '2026-03-10', '2026-03-12', {}, { kostenEuro: 987654, angebotName: 'Geheimhof', notiz: 'weiter Weg, Tel. 0151 2345678', lien: 'http://x' })] }); expect(JSON.stringify(h)).not.toMatch(/987654|Geheimhof|2345678|http/)
  })
  it('die Karte sagt nur, ob ein Grund eingetragen ist ; der Text bleibt für alle zu', () => {
    const namen = (h, id) => h.objekte.find((x) => x.id === id).bedingungen.map((b) => b.name), l = [e('a', '2026-03-10', '2026-03-12', {}, { notiz: 'weiter Weg' }), e('b', '2026-03-10', '2026-03-12'), e('z', '2026-03-01', '2026-03-05', { zurueckgenommen: true }, { notiz: 'Nachtschicht', ruecknahmeGrund: 'fährt nach Hause', ruecknahmeAm: '2026-03-02T08:00:00Z', ruecknahmeVon: 'Test Büro' }), e('f', '2026-03-10', '2026-03-12', { wahl: 'fahrt' }, { notiz: 'wohnt nah' })]
    const h = bau({ entscheidungen: l }); expect(namen(h, 'unterkunft:a')).toContain('Grund für das Bett eingetragen, zu lesen im Modul Unterkunft'); expect(namen(h, 'unterkunft:b')).toContain('Grund für das Bett nicht eingetragen')
    expect(namen(h, 'unterkunft:z')).toEqual(expect.arrayContaining(['Grund für das Bett eingetragen, zu lesen im Modul Unterkunft', 'Zurückgenommen am 02.03.2026 von Test Büro, Grund eingetragen'])); expect(namen(h, 'bestand:unterkunftgrund')).toEqual(['Test f, Feld f ab 10.03.2026: Fahrt statt Bett, Grund eingetragen']); expect(JSON.stringify(h)).not.toMatch(/weiter Weg|fährt nach Hause|wohnt nah|"Nachtschicht"/)
    const zu = bau({ entscheidungen: l, haus: null, verdeckt: true }); expect(JSON.stringify(zu)).not.toMatch(/weiter Weg|fährt nach Hause|wohnt nah/); expect(namen(zu, 'unterkunft:a')).toContain('Grund für das Bett: für dein Profil nicht freigegeben')
  })
  it('ohne Sakra-Modell ist der Teil gescheitert, nicht leer', async () => {
    const K = kontextNeu({ jetzt: Date.UTC(2026, 2, 11, 9) }), I = { innenLesen: async () => ({ art: 'fehler' }) }
    const q = { name: 'q', braucht: [], liefert: ['Q', 'I', 'IQ'], tabellen: [], rechne: async () => ({ Q: {}, I, IQ: {} }) }
    const { bericht } = await laufen(K, [q, teil]); expect(bericht[1]).toMatchObject({ zustand: 'fehler', grund: 'Sakra: nicht gelesen' }); expect(K.werte.has('SAKRA')).toBe(false)
  })
})
