import { describe, it, expect } from 'vitest'
import { verlaufForm } from '../teile/verlauf.js'
import { aktionWort, berlinZeit } from '../../../planspiel1215/lesen/fil.js'
import { kwVon } from '../kontext.js'
/* COORD4, 23.12., 19:55 : une vieille ligne ne porte que le RANG de la Baustelle. Si une Baustelle a été ajoutée, supprimée ou déplacée après elle, ou si on ne peut pas le savoir,
   la phrase dit « Baustelle steht nicht im Verlauf ». Monde inventé. */
const W = '21.12-27.12.26', V = '14.12-20.12.26', T = (n) => ({ titles: [n], days: [] })
const welt = { wochen: [{ tag: W, blocks: [T('Altdorf Gbf'), T('Musterstadt Gbf')] }, { tag: V, blocks: [T('Seeheim')] }], mitarbeiter: [{ id: 'ada', name: 'Ada Alt' }], montag: '2026-12-21', heute: '2026-12-23' }, mod = { aktionWort, berlinZeit, kwVon }
let uhr = 0
const Z = (domaene, aktion, details = {}, x = {}) => ({ ts: new Date(Date.parse('2026-12-22T08:00:00Z') + 60000 * uhr++).toISOString(), domaene, aktion, rolle: 'einsatzleiter', akteur: 'Max Muster', ref: null, details, ...x })
const lies = (l, x = {}) => verlaufForm(l, { ...welt, ...x }, mod).ereignisse
const alt = () => Z('plan', 'schichten_angelegt', { woche: W, block: 1, tag: 2 }), OHNE = 'Baustelle steht nicht im Verlauf'
describe('Nur der Rang der Baustelle', () => {
  it('die Woche ist unverändert: der Name bleibt', () => {
    const [e] = lies([alt()]); expect(e.text).toContain('Musterstadt Gbf'); expect(e.baustelle).toBe('Musterstadt Gbf'); expect(e.objekt).toBe('schicht:1-2')
  })
  for (const [name, z] of [
    ['dupliziert', () => Z('plan', 'kasten_dupliziert', { woche: W, quelleBlock: 0, zielBlock: 1 })],
    ['gelöscht (welche Woche, steht nicht da)', () => Z('planung', 'baustelle_geloescht', { geloescht: ['Neudorf'], kaesten: 1 })],
    ['gelöscht in dieser Woche', () => Z('planung', 'baustelle_teilweise_geloescht', { geloescht: ['Neudorf'], wochen: [W] })],
    ['verschoben', () => Z('bestaetigung', 'bestaetigungen_verschoben', { tag: W, abBlock: 1, verschoben: 3 }, { ref: W })],
    ['ganze Woche ersetzt', () => Z('plan', 'plan_woche_ersetzt', {}, { ref: { tags: [W] } })],
    ['aus der Sicherung zurück', () => Z('system', 'backup_wiederhergestellt', { wochen: 3 })],
  ]) it(`danach ${name}: kein Name, kein Platz im Plan`, () => {
    const [e] = lies([alt(), z()]); expect(e.text).toContain(OHNE); expect(e.text).not.toMatch(/Musterstadt|Altdorf/); expect(e.baustelle).toBeUndefined(); expect(e.objekt).toBeUndefined(); expect(e.kw).toBe('KW 52')
  })
  it('danach am ENDE der Woche hinzugefügt: der Rang der anderen bleibt, der Name auch', () => {
    for (const z of [Z('plan', 'kasten_angelegt', { woche: W, block: 2 }), Z('plan', 'kasten_dupliziert', { woche: W, quelleBlock: 0, zielBlock: 2, ansEnde: true }), Z('plan', 'tag_dupliziert', { woche: W, block: 2, nach: [0], neu: true })]) expect(lies([alt(), z])[0].text).toContain('Musterstadt Gbf')
  })
  it('derselbe Platz ein zweites Mal vergeben: was davor dort stand, hieß vielleicht anders (ABNAHME-2)', () => {
    const wochen = [{ tag: W, blocks: [T('Altdorf Gbf'), T('Seeheim'), T('Neudorf')] }, welt.wochen[1]], P = (block) => Z('plan', 'schichten_angelegt', { woche: W, block, tag: 2 })
    const l = lies([Z('plan', 'tag_dupliziert', { woche: W, block: 2, nach: [0], neu: true }, { ref: W, nachher: 'Musterstadt Gbf' }), P(2), P(1), Z('plan', 'tag_duplizieren_zurueck', { block: 2 }, { ref: W }), Z('plan', 'kasten_angelegt', { woche: W, block: 2 }, { ref: W }), P(2)], { wochen })
    expect(l.slice(0, 4).map((e) => e.text).join(' | ')).not.toContain('Neudorf'); expect(l.find((e) => e.text.includes('Seeheim'))).toBeTruthy(); expect(l.at(-1).text).toContain('Neudorf'); expect(l.filter((e) => e.text.includes(OHNE)).length).toBeGreaterThanOrEqual(2)
  })
  it('davor hinzugefügt, eine andere Woche oder nur eine Personenzeile verschoben: der Name bleibt', () => {
    expect(lies([Z('plan', 'kasten_dupliziert', { woche: W, quelleBlock: 0, zielBlock: 1 }), alt()])[1].text).toContain('Musterstadt Gbf')
    expect(lies([alt(), Z('plan', 'kasten_dupliziert', { woche: V, quelleBlock: 0, zielBlock: 1 })])[0].text).toContain('Musterstadt Gbf')
    expect(lies([alt(), Z('planung', 'baustelle_geloescht', { geloescht: ['Neudorf'], wochen: [V] })])[0].text).toContain('Musterstadt Gbf')
    expect(lies([alt(), Z('bestaetigung', 'bestaetigungen_verschoben', { tag: W, block: 1, zeile: 0 }, { ref: W })])[0].text).toContain('Musterstadt Gbf')
  })
  it('wer den Verlauf des Plans nicht liest, kann es nicht wissen: kein Name', () => {
    expect(lies([alt()], { planGelesen: false })[0].text).toContain(OHNE)
  })
  it('steht die Baustelle in der Zeile, bleibt sie immer', () => {
    const z = Z('plan', 'schicht_geloescht', { woche: W, block: 1, tag: 2, baustelle: 'Neudorf' }), [e] = lies([z, Z('plan', 'kasten_dupliziert', { woche: W, quelleBlock: 0, zielBlock: 1 })])
    expect(e.text).toContain('Neudorf'); expect(e.objekt).toBeUndefined()
    expect(lies([z], { planGelesen: false })[0].text).toContain('Neudorf')
  })
  it('danach umbenannt: der Name von damals', () => {
    const l = lies([alt(), Z('plan', 'baustelle_umbenannt', { woche: W, block: 1, baustelle: 'Musterstadt Gbf' }, { ref: W, vorher: 'Neudorf', nachher: 'Musterstadt Gbf' }), alt()])
    expect(l[0].text).toContain('Neudorf'); expect(l[0].text).not.toContain('Musterstadt'); expect(l.at(-1).text).toContain('Musterstadt Gbf')
  })
  it('die Schicht hat eine eigene Nummer: sie bleibt richtig, auch nach einer Kopie darüber', () => {
    const wochen = [{ tag: W, blocks: [T('Altdorf Gbf'), { titles: ['Musterstadt Gbf'], days: [{ sid: 's-eins' }] }] }]
    const [e] = lies([Z('plan', 'schichten_angelegt', { sid: 's-eins' }), Z('plan', 'kasten_dupliziert', { woche: W, quelleBlock: 0, zielBlock: 1 })], { wochen }); expect(e.text).toContain('Musterstadt Gbf')
  })
  it('eine Zusage wird nicht mit dem falschen Platz verglichen', () => {
    const l = lies([Z('plan', 'schicht_zugewiesen', { woche: W, block: 1, tag: 2, maId: 'ada', funktion: '100 SI' }, { nachher: 'Ada Alt' }), Z('plan', 'kasten_dupliziert', { woche: W, quelleBlock: 0, zielBlock: 1 })], { zusage: () => true })
    expect(JSON.stringify(l[0])).not.toContain('zugesagt'); expect(l[0].text).toContain(OHNE)
  })
})
