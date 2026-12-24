// Eine Frage nach einer Sorte : dieselben Einträge wie die Lage desselben Profils (MA-2, 23.12.2026). Erfundene Welt.
import { describe, it, expect } from 'vitest'
import { THEMEN, themaFrage, themaTag } from '../thema.js'
import { themaOhneLage } from '../thema.js'
import { themaVon } from '../liegt.js'
import { zwillingFragt } from '../kopf.js'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'

const e = (regel, was, mehr = {}) => ({ id: `${regel}:${was}`, regel, was, wo: 'Probe Hof', wann: 'Mo 21.12.2026', warumDu: 'Deine Aufgabe', folge: 'Das Geld fehlt weiter', anzahl: 1, ziel: { view: 'finanzen', pfad: '/finanzen' }, geste: 'Rechnung öffnen', ...mehr })
const liste = (eintraege, mehr = {}) => ({ eintraege, danach: [], gruppen: [], vertagt: [], nichtGelesen: [], laedt: [], ...mehr }), texte = (f) => f.saetze.map((s) => s.text || s.karte.name)
describe('eine Sorte aus der Lage', () => {
  it('jedes Beispiel findet seine Sorte ; auch in der Mehrzahl ; eine andere Frage nicht', () => {
    for (const [id, t] of Object.entries(THEMEN)) expect([id, themaFrage(t.beispiel)]).toEqual([id, id])
    for (const [q, id] of [['Welche Rechnungen sind überfällig?', 'rechnung_ueberfaellig'], ['Wo fehlt noch ein Fahrzeug?', 'fahrzeug_fehlt'], ['Welche Projekte sind bald ausgeschöpft?', 'projekt_ausgeschoepft'], ['Wem fehlen Rechte?', 'rechte_fehlen']]) expect([q, themaFrage(q)]).toEqual([q, id])
    for (const q of ['Welche Fahrzeuge sind frei?', 'Welche Projekte laufen?', 'Welche Rechnung fehlt?', 'Welche Aufgaben sind überfällig?', 'Wer fehlt heute?']) expect([q, themaFrage(q)]).toEqual([q, null])
  })
  it('nur die Einträge der Sorte, auch die späteren, mit der Zahl der Lage', () => {
    const f = themaVon('rechnung_ueberfaellig')(liste([e('rechnung_ueberfaellig', 'Eine Rechnung ist nicht bezahlt'), e('ln_fehlt', 'LN fehlt')], { danach: [e('rechnung_ueberfaellig', 'Zweite', { anzahl: 2 })] }))
    expect(texte(f)).toEqual(['3 Rechnungen sind überfällig.', 'Eine Rechnung ist nicht bezahlt', 'Zweite', 'Quelle: deine Lage.']); expect(f.gesten.map((g) => g.text)).toEqual(['Zur Lage', 'Rechnung öffnen'])
  })
  it('nichts da ≠ nicht gelesen ; ein unvollständiges Profil sagt « mindestens »', () => {
    const f = themaVon('fahrzeug_fehlt'); expect(texte(f(liste([])))[0]).toBe('In deiner Lage steht gerade kein Einsatz ohne Fahrzeug.')
    for (const l of [liste([], { nichtGelesen: ['Fehlende Fahrzeuge'] }), liste([], { laedt: ['Aufgaben'] })]) expect(texte(f(l))[0]).toBe('Das ist gerade noch nicht gelesen.')
    expect(texte(f(liste([e('fahrzeug_bedarf', 'Es fehlt ein Fahrzeug')], { laedt: ['Aufgaben'] })))[0]).toMatch(/^Noch nicht alles gelesen\. Bisher: 1 Einsatz hat/)
    expect(texte(f(liste([e('fahrzeug_bedarf', 'Es fehlt ein Fahrzeug')], { gruppen: [{ regel: 'fahrzeug_bedarf', einheit: 'offene Punkte, mindestens' }] })))[0]).toMatch(/^Mindestens 1 Einsatz/)
  })
  it('leer : wer zuständig ist, steht dabei ; ohne die Messung des Zwillings nie « nichts »', () => {
    expect(texte(themaVon('fahrzeug_fehlt')(liste([]))).join(' ')).toMatch(/Dein Profil sieht vielleicht nicht alles\. Zuständig ist \S/)
    expect(themaOhneLage('rechnung_ueberfaellig').saetze[0].text).toBe('Das ist hier gerade nicht gelesen.'); expect(themaOhneLage('fahrzeug_fehlt')).toBe(null)
  })
  it('der gesagte Tag zählt : nur seine Einträge, die anderen genannt ; ein Sammel-Eintrag wird nicht zerlegt', () => {
    const t = themaTag('Hat jedes Team morgen ein Auto?', '2026-12-31'); expect(t).toEqual({ iso: '2027-01-01', wort: 'Morgen' }); expect(themaTag('Welchem Team fehlt ein Fahrzeug?', '2026-12-31')).toBe(null)
    const a = e('fahrzeug_bedarf', 'A', { tag: '2027-01-01' }), b = e('fahrzeug_bedarf', 'B', { tag: '2027-01-03' }), f = (l) => texte(themaVon('fahrzeug_fehlt', t)(liste(l)))
    expect(f([a, b])).toEqual(['Morgen, 01.01.2027: 1 Einsatz hat noch kein passendes Fahrzeug.', 'A', 'An anderen Tagen: 1.', 'Quelle: deine Lage.'])
    expect(f([b])[0]).toBe('Morgen, 01.01.2027: In deiner Lage steht für diesen Tag kein Einsatz ohne Fahrzeug.')
    expect(f([{ ...a, anzahl: 3 }])).toContain('Gezählt sind alle offenen Tage, nicht nur dieser.')
  })
  it('TÜV : nur für ein Profil ohne den TÜV-Schirm (Vertretung) ; leer : die Antwort von gestern', () => {
    for (const q of ['Bei welchem Auto läuft der TÜV ab?', 'Welcher TÜV läuft demnächst ab?', 'Welches Fahrzeug muss zum TÜV?']) expect([q, themaFrage(q)]).toEqual([q, 'fahrzeug_tuev'])
    expect(themaFrage('Was bedeutet TÜV?')).toBe(null)
    const f = themaVon('fahrzeug_tuev', null, 'material'); expect(texte(f(liste([e('fahrzeug_tuev_laeuft_ab', 'Der TÜV ist abgelaufen')])))[0]).toBe('1 Fahrzeug braucht einen neuen TÜV.'); expect(f(liste([])).leer).toBe(true); expect(f(liste([e('fahrzeug_tuev_laeuft_ab', 'X')])).leer).toBeUndefined()
    _readFromFuerBank({ 'josan:zwilling_eins_1223': 'an', 'zwilling:nach_planspiel_1223': 'an' })
    try { const q = 'Bei welchem Auto läuft der TÜV ab?'; expect(zwillingFragt(q, { drole: 'material' }).q.thema).toBe('fahrzeug_tuev'); expect(zwillingFragt(q, { drole: 'fuhrpark' })?.q?.thema).toBeUndefined() } finally { _readFromFuerBank(null) }
  })
  it('wer selbst zuständig ist, wird nicht an sich verwiesen', () => { expect(texte(themaVon('fahrzeug_fehlt', null, 'fuhrpark')(liste([]))).join(' ')).not.toContain('Zuständig'); expect(texte(themaVon('fahrzeug_fehlt', null, 'lohn')(liste([]))).join(' ')).toContain('Zuständig ist Fuhrpark') })
  it('nie eine Sorte der Lohnabrechnung', () => { for (const t of Object.values(THEMEN)) for (const r of t.regeln) expect(r).not.toMatch(/lohn/) })
})
