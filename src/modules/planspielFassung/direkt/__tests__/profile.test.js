// Les Teile des profils, sur des données inventées. L'égalité avec les scripts d'origine se mesure au banc (fiche C2-PLAN-PROFILE).
import { describe, it, expect } from 'vitest'
import { gehtAn, deckungVon, listenJeProfil, regelAusId } from '../profile/publikum.js'
import { ersteFaelle, fristLesen, beteiligt, CODES } from '../profile/ersterFall.js'
import { wochenTag } from '../profile/woche.js'
import { objektFinder, personenVon, funktionenSatz, gliedName } from '../teile/profil.js'
import { ordnen, laufen, teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import * as funk from '../teile/funk.js'
import * as netzv from '../teile/netzv.js'
import * as files from '../teile/files.js'
import * as profilstand from '../teile/profilstand.js'
import * as profil from '../teile/profil.js'
import * as bauer from '../bauer/profil.js'

const TEILE = [funk, netzv, files, profilstand, profil, bauer].map((m) => m.teil)
const PROFILE = ['chefin', 'einsatzleiter', 'fuhrpark', 'material', 'lohn', 'verwaltung']
const basis = { profile: PROFILE, ich: ['chefin'], geschuetzt: ['abwesenheit_offen'], inhaberVon: (r) => ({ rechnung_fehlt: ['chefin', 'verwaltung', 'lohn'], schicht_unbestaetigt: ['chefin', 'einsatzleiter', 'lohn'] })[r] || ['chefin'] }
const id = (l) => l.map((f) => f.id)

describe('die Liste jedes Profils mit einer einzigen Anmeldung', () => {
  it('folgt der Regel des Servers: Empfänger, Katalogzeile, Vertretung ; geschützt nur an Empfänger', () => {
    const d = deckungVon([{ profil: 'fuhrpark', vertretung: 'material', abwesend: true }, { profil: 'einsatzleiter', vertretung: 'chefin', abwesend: false }])
    expect(gehtAn('fuhrpark', { inhaber: ['fuhrpark'] }, d)).toBe(true); expect(gehtAn('material', { inhaber: ['fuhrpark'] }, d)).toBe(true); expect(gehtAn('chefin', { inhaber: ['einsatzleiter'] }, d)).toBe(false)
    expect(gehtAn('material', { inhaber: ['fuhrpark'], geschuetzt: true }, d)).toBe(false); expect(gehtAn('verwaltung', { inhaber: [], zeile: ['verwaltung'], geschuetzt: true }, d)).toBe(false); expect(gehtAn('verwaltung', { inhaber: [], zeile: ['verwaltung'] }, d)).toBe(true)
  })
  it('nimmt den vollen Inhalt der Sitzung und die Empfänger des Büros', () => {
    const r = listenJeProfil({ ...basis, eigen: [{ id: 'kompass:schicht_unbestaetigt:a', regel: 'schicht_unbestaetigt', titel: 'voll', frist: '2030-01-02' }, { id: 'kompass:tuev:f1', regel: 'tuev', titel: 'TÜV' }], buero: [{ id: 'kompass:tuev:f1', titel: 'Katalog', inhaber: ['chefin', 'fuhrpark'], profile: [] }], katalog: { zeilen: [], vertretungen: [] } })
    expect(id(r.je.chefin)).toEqual(['kompass:schicht_unbestaetigt:a', 'kompass:tuev:f1']); expect(id(r.je.fuhrpark)).toEqual(['kompass:tuev:f1']); expect(r.je.fuhrpark[0].titel).toBe('TÜV'); expect(id(r.je.einsatzleiter)).toEqual(['kompass:schicht_unbestaetigt:a']); expect(r.je.material).toEqual([])
  })
  it('eine Vorwarnung geht an die Empfänger ihres Ursprungs', () => {
    const r = listenJeProfil({ ...basis, eigen: [{ id: 'vorwarnung:1', regel: 'frist_droht', daten: { quelle_regel: 'schicht_unbestaetigt' } }], buero: [], katalog: {} })
    expect(id(r.je.einsatzleiter)).toEqual(['vorwarnung:1']); expect(r.je.fuhrpark).toEqual([])
  })
  it('ein Fall, der nicht an die Sitzung geht, hat nur den Titel der Katalogzeile, und das wird gezählt', () => {
    const r = listenJeProfil({ ...basis, eigen: [], buero: [{ id: 'netz:x#2', titel: 'Fahrzeug-Schaden', inhaber: [], profile: ['fuhrpark'], frist: '2030-01-01', schwere: 'info' }], katalog: {} })
    expect(r.je.fuhrpark[0]).toMatchObject({ titel: 'Fahrzeug-Schaden', regel: 'kette_schritt_wartet', quelle: 'netz' }); expect(r.ohneInhalt).toMatchObject({ fuhrpark: 1, chefin: 0 }); expect(r.je.chefin).toEqual([])
  })
  it('eine Messung, deren Frische niemand kennt, bleibt draußen und wird gezählt ; eine alte der Sitzung verschwindet', () => {
    const r = listenJeProfil({ ...basis, eigen: [], buero: [{ id: 'kompass:tuev:alt', inhaber: ['chefin', 'fuhrpark'], profile: [] }, { id: 'kompass:tuev:fremd', inhaber: ['fuhrpark'], profile: [] }], katalog: {} })
    expect(r.je.fuhrpark).toEqual([]); expect(r.ungeprueft).toMatchObject({ fuhrpark: 1, chefin: 0 }); expect(regelAusId('kompass:tuev:alt')).toBe('tuev'); expect(regelAusId('netz:1')).toBe(null)
  })
})

describe('Woche, Personen, Objekte', () => {
  it('der Name der Woche, auch über den Jahreswechsel', () => { expect(wochenTag('2030-01-07')).toBe('07.01-13.01.30'); expect(wochenTag('2029-12-31')).toBe('31.12-06.01.30') })
  it('Träger: Hauptprofil zuerst, gewählte und zweite Profile danach, Konten ohne Namen gezählt', () => {
    const konten = [{ id: '1', name: 'Anna Probe', d: 'qm', droles: [], aktiv: true }, { id: '2', name: 'Bert Probe', d: 'lnb', droles: ['qm'], aktiv: true }, { id: '3', name: null, d: 'qm', droles: [], aktiv: true }, { id: '4', name: 'Cleo Probe', d: 'material', droles: [], aktiv: true }, { id: '5', name: 'Weg Probe', d: 'qm', droles: [], aktiv: false }]
    expect(personenVon('qm', { konten, gewaehlt: [{ profil: 'qm', konto: '4' }] })).toEqual({ haupt: ['Anna Probe'], mit: ['Cleo Probe', 'Bert Probe'], ohneNamen: 1 })
  })
  it('ein Fall findet sein Objekt nur in der laufenden Woche ; sonst null', () => {
    const f = objektFinder({ a: { m: { objekte: [{ id: 'schicht:3-1' }, { id: 'fahrzeug:F1' }] } }, b: null }, '07.01-13.01.30')
    expect(f({ id: 'x', sid: '07.01-13.01.30_3_1_0' })).toBe('schicht:3-1'); expect(f({ id: 'x', sid: '14.01-20.01.30_3_1_0' })).toBe(null); expect(f({ id: 'fahrzeug_tuev_laeuft_ab:f1' })).toBe('fahrzeug:F1'); expect(f({ id: 'unbekannt' })).toBe(null)
  })
})

describe('der Satz über die Funktionen', () => {
  const x = (heute, v = ['Anna']) => ({ heute, vertretung: v })
  it('zählt, und sagt „nicht gelesen“ oder „kein Arbeitstag“ statt einer falschen Null', () => {
    expect(funktionenSatz([x('Träger ist da'), x('Heute trägt niemand', [])])).toBe('1 von 2 Funktionen haben heute einen Träger. 1 hat keine Vertretung.')
    expect(funktionenSatz([])).toBe('Funktionen: nicht gelesen'); expect(funktionenSatz([x('nicht gelesen', [])])).toBe('Funktionen: nicht gelesen'); expect(funktionenSatz([x('Heute kein Arbeitstag')])).toBe('Heute ist kein Arbeitstag. 0 haben keine Vertretung.')
  })
})

describe('Bauer profil: der erste Fall nach Regel', () => {
  const F = [
    { id: 'gelb-viel', zustaendig: 'einsatzleiter', zustand: 'offen', stunden: 200, frist: '02.01.2030' },
    { id: 'rot-fern', zustaendig: 'einsatzleiter', zustand: 'blockiert', stunden: 90, frist: '20.01.2030' },
    { id: 'rot-heute', zustaendig: 'einsatzleiter', zustand: 'blockiert', stunden: 8, frist: '02.01.2030, 06:00 Uhr', folgen: [{ ort: 'fuhrpark' }, { ort: 'g4' }], ablauf: { schritte: [{ profil: 'lnb' }] } },
    { id: 'tuev', zustaendig: 'fuhrpark', zustand: 'offen', frist: null },
    { id: 'zu', zustaendig: 'qm', zustand: 'geschlossen' }, { id: 'lohn', zustaendig: 'lohn', zustand: 'offen', folgen: [{ ort: 'material' }] }]
  const m = () => Object.fromEntries(ersteFaelle(F, '2030-01-02'))
  it('eigener Fall, rot, heute oder morgen, dann Stunden', () => { expect(m()).toMatchObject({ gf: 'rot-heute', el: 'rot-heute', fp: 'tuev', ln: 'rot-heute' }) })
  it('Lohn bleibt geschlossen, ein Profil ohne Fall bekommt keinen fremden', () => { expect(m()).toMatchObject({ lo: null, qm: null, ma: null, sa: null }) })
  it('17 Profile, die Geschäftsführung öffnet die Seite ; leere Liste: überall null', () => { expect(CODES.length).toBe(17); expect(ersteFaelle(F, '2030-01-02')[0][0]).toBe('gf'); expect(ersteFaelle([], '2030-01-02').every((x) => x[1] === null)).toBe(true) })
  it('liest beide Schreibweisen einer Frist', () => { expect(fristLesen('02.01.2030, 06:00 Uhr')).toBe('2030-01-02 06:00'); expect(fristLesen('2030-01-02')).toBe('2030-01-02 23:59'); expect(fristLesen('nicht gelesen')).toBe(null); expect([...beteiligt(F[2])].sort()).toEqual(['el', 'fp', 'gf', 'ln']) })
})

describe('Form und Ausfall', () => {
  it('jeder Teil hat die Form des Sockels, und keiner liefert einen Namen zweimal', () => {
    for (const t of TEILE) expect(teilFehler(t)).toEqual([])
    expect(ordnen(TEILE).fehler.filter((x) => !/niemand liefert/.test(x))).toEqual([])
  })
  it('kein Zugang: der Teil sagt es, und was daran hängt, ist ausgelassen (nie eine leere Liste)', async () => {
    const nein = async () => ({ data: null, error: { message: 'permission denied' } }), q = { select: () => q, order: () => q, range: nein }
    const K = kontextNeu({ sb: { rpc: nein, from: () => q }, jetzt: Date.UTC(2030, 0, 2, 9) })
    const { bericht } = await laufen(K, [{ name: 'amont', braucht: [], liefert: ['Q'], tabellen: [], rechne: async () => ({ Q: {} }) }, funk.teil, netzv.teil])
    const z = Object.fromEntries(bericht.map((x) => [x.name, x])); expect(z.funk.zustand).toBe('fehler'); expect(z.funk.grund).toMatch(/permission denied/); expect(z.netzv.zustand).toBe('fehler'); expect(K.werte.has('FUNK')).toBe(false)
  })
})

describe('Bauer profil: wer ist da', () => {
  const lauf = (profil) => { const K = kontextNeu({ jetzt: Date.UTC(2030, 0, 2, 9), profil }); K.werte.set('FAELLE', []); return bauer.teil.rechne(K) }
  it('liefert das angemeldete Profil ; ein unbekanntes ist ein Fehler, nie die Stadt der Geschäftsführung', async () => {
    expect((await lauf('qm')).Z_profil.ich).toEqual({ k: 'qm', darf: ['qm'], geld: false, tank: true }); expect((await lauf('chefin')).Z_profil.ich.k).toBe('gf')
    for (const p of ['unbekannt', null, 'toString']) await expect(lauf(p)).rejects.toThrow('keine Stadt')
  })
})
it('ein Bahnhof der laufenden Woche sagt „bis jetzt“, eine ganze Woche nicht', () => {
  const m = '2030-01-07'
  expect([gliedName('Geplant', { montag: m }, m), gliedName('Geplant', { montag: '2030-01-14' }, m), gliedName('Geplant', { montag: m, vorschau: true }, m), gliedName('Geplant', null, m)]).toEqual(['Geplant bis jetzt', 'Geplant', 'Geplant', 'Geplant'])
})
