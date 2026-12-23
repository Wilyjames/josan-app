import { afterEach, describe, expect, it, vi } from 'vitest'
import { faelleWelt, faelleLauf } from './_faelleWelt.js'
import { teil, absageLesen, absagenAus, ohneZugesagte } from '../teile/absage_gemeldet.js'
import { ordnenFaelle } from '../teile/faelle.js'
import { kernFaelle } from '../kern/faelle.js'
import { kontextNeu } from '../kontext.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { istAbsageNachricht } from '../../../notifications/absageZurueck1124.js'
import * as SG from '../../../../lib/storage.js'
const GRUND = 'Fieber seit der Nacht', msg = (o = {}) => ({ id: 'n1', maId: 'p4', name: 'Person p4', from: 'ma', topic: 'allgemein', text: `✋ ABSAGE · Wagenau · Freitag 25.12.26: ${GRUND}`, ts: '2026-12-23T06:10:00.000Z', rd: false, rm: true, ...o })
const aus = (l, ab = '2026-12-22', themen = ['allgemein']) => absagenAus(l, { themen, ab, istAbsage: istAbsageNachricht, themaVon: (m) => m.topic || 'allgemein' })
afterEach(() => vi.restoreAllMocks())
describe('absage_gemeldet: die Nachricht', () => {
  it('liest Ort und Tag, nie den Grund', () => {
    expect(absageLesen(msg().text)).toEqual({ baustelle: 'Wagenau', tag: '2026-12-25' }); expect(absageLesen('✋ ABSAGE · A · B: Nord · Freitag 25.12.2026: x 01.01.2027: y')).toEqual({ baustelle: 'A · B: Nord', tag: '2026-12-25' })
    expect(absageLesen('✋ ABSAGE · Wagenau · Freitag: am 25.12.2026')).toEqual({ baustelle: 'Wagenau', tag: null }); expect(absageLesen('Hallo')).toBeNull(); expect(absageLesen('✋ ABSAGE: heute nicht')).toEqual({ baustelle: null, tag: null })
    expect(absageLesen('✋ ABSAGE · Wagenau · Freitag 24.12.2026: x').tag).toBe('2026-12-25'); expect(absageLesen('✋ ABSAGE · Wagenau · Freitag 22.12.2026: x').tag).toBeNull()   // Telefon in einer anderen Zeitzone: der Wochentag gilt, ein Tag Abstand höchstens
    const r = aus([msg()]); expect(r).toEqual({ meldungen: [{ id: 'n1', personId: 'p4', baustelle: 'Wagenau', tag: '2026-12-25', ts: '2026-12-23T06:10:00.000Z' }], ohneTag: 0, grund: null }); expect(JSON.stringify(r)).not.toMatch(/Fieber|Person p4/)
  })
  it('zurückgezogen, von der Dispo, vorbei oder fremdes Thema zählt nicht; ohne lesbaren Tag wird gesagt', () => {
    expect(aus([msg({ zurueckgezogen: true }), msg({ from: 'dispo' }), msg({ topic: 'ln' }), msg({ text: '✋ ABSAGE · Wagenau · Montag 21.12.26: x' })])).toMatchObject({ meldungen: [], ohneTag: 0 })
    const ohne = '✋ ABSAGE · Wagenau · Freitag: x'; expect(aus([msg({ text: ohne }), msg({ text: ohne, ts: '2026-11-01T00:00:00Z' })])).toMatchObject({ meldungen: [], ohneTag: 1 })
  })
  it('es sich anders überlegt: eine Bestätigung nach der Nachricht löscht sie, jede andere Antwort nicht', () => {
    const conf2 = (e = {}, k = '21.12-27.12.26_p4', oben = {}) => ({ [k]: { ...oben, schichten: { 'b4:t4:p0': { st: 'bestaetigt', ts: '2026-12-23T07:00:00.000Z', quelle: 'app', snap: { d: '2026-12-25', b: 'Wagenau', u: '22:00-23:30' }, ...e } } } }), lies = (karte, tag, name, id) => karte[`${tag}_${id}`] || karte[`${tag}_${name}`]
    const rest = (c, m = msg()) => ohneZugesagte([m], c, lies).length
    expect(rest(conf2())).toBe(0); expect(rest(conf2({ stellvertretend: true, quelle: 'telefon' }))).toBe(0); expect(rest(conf2({}, '21.12-27.12.26_Person p4'))).toBe(0)
    for (const e of [{ ts: '2026-12-23T06:00:00.000Z' }, { ts: msg().ts }, { ts: null }, { st: 'pendeln' }, { st: 'abgelehnt' }, { snap: null }, { snap: { d: '2026-12-24', b: 'Wagenau' } }, { snap: { d: '2026-12-25', b: 'Testdorf' } }]) expect(rest(conf2(e)), JSON.stringify(e)).toBe(1)
    expect(rest(conf2({}, '28.12-03.01.27_p4'))).toBe(1); expect(rest(conf2({}, '21.12-27.12.26_Person p4', { maId: 'p9' }))).toBe(1); expect(rest({})).toBe(1)
    expect(rest(conf2(), msg({ ts: '2026-12-23T08:00:00.000Z' }))).toBe(1)   // danach noch einmal „Kann nicht“
  })
  it('gefallen ist nicht leer, und ohne Recht wird nicht gelesen', async () => {
    const lies = vi.spyOn(SG, 'sGetStand'), lauf = async (profil) => (await teil.rechne(kontextNeu({ sb: {}, jetzt: Date.parse('2026-12-23T07:00:00Z'), profil }))).ABSAGEMSG
    const zwei = (m, c) => lies.mockImplementation(async (k) => (k === 'state:msgs' ? m : c)), leer = { wert: {}, gefallen: null }, da = { wert: [msg()], gefallen: null }
    zwei(da, leer); expect(await lauf('einsatzleiter')).toMatchObject({ meldungen: [{ id: 'n1' }], zusagenOffen: false })
    zwei(da, { wert: {}, gefallen: 'netz' }); expect(await lauf('einsatzleiter')).toMatchObject({ meldungen: [{ id: 'n1' }], zusagenOffen: true })   // Zusagen nicht gelesen: der Fall bleibt, und es wird gesagt
    lies.mockResolvedValue({ wert: null, gefallen: null }); expect(await lauf('einsatzleiter')).toEqual({ meldungen: [], ohneTag: 0, grund: null, zusagenOffen: false })
    lies.mockResolvedValue({ wert: [msg()], gefallen: 'netz' }); expect(await lauf('einsatzleiter')).toEqual({ meldungen: null, ohneTag: 0, grund: 'nicht gelesen', zusagenOffen: false })
    lies.mockClear(); expect(await lauf('gibtesnicht')).toMatchObject({ meldungen: null, grund: 'für dein Profil nicht sichtbar' }); expect(lies).not.toHaveBeenCalled()
  })
  it('ist ein Teil des Vertrags', () => expect(teil).toMatchObject({ name: 'absage_gemeldet', liefert: ['ABSAGEMSG'], tabellen: ['app_state#state:msgs', 'app_state#state:conf2'], kopieSelbst: ['state:msgs', 'state:conf2'] }))
})
for (const heute of ['2026-12-23', '2027-02-10']) describe(`Fall „Absage gemeldet“, Tag ${heute}`, () => {
  const mit = (l, tun = () => {}) => { const w = faelleWelt(heute); w.werte.ABSAGEMSG = { meldungen: l.map(([personId, baustelle, d, ts = heute + 'T05:00:00.000Z'], i) => ({ id: 'n' + i, personId, baustelle, tag: w.tag(d), ts })), ohneTag: 0, grund: null }; tun(w); return w }
  const fall = async (w) => (await faelleLauf(w)).FAELLE_A.find((x) => x.sorteId === 'absage_gemeldet') || null, WAG = ['p4', 'Wagenau', 4]
  it('wartet, sagt nie „abwesend“, und lässt die anderen Fälle in Ruhe', async () => {
    const vor = (await faelleLauf(faelleWelt(heute))).FAELLE_A, w = mit([WAG]), { FAELLE_A: nach, nichtGelesen } = await faelleLauf(w), f = nach.find((x) => x.sorteId === 'absage_gemeldet'), D = w.tag(4).split('-').reverse().join('.')
    expect(nichtGelesen).toEqual([]); expect(nach.filter((x) => x !== f)).toEqual(vor)
    const ev = [{ art: 'ausfall', personId: 'p4', von: w.tag(4), bis: w.tag(4) }], wenn = `Gerechnet für den Fall, dass die Person am ${D} nicht kommt.`
    expect(f).toMatchObject({ id: 'absage-gemeldet-wagenau', sorte: 'Absage gemeldet', titel: 'Wagenau: Absage gemeldet, noch nicht im Plan', was: `Für die Schicht am ${D} hat eine eingeteilte Person „Kann nicht“ gemeldet. Im Wochenplan steht sie weiter.`, zustand: 'offen', objekt: 'schicht:4-4', personId: 'p4', frist: `${D}, 22:00 Uhr`, seit: heute + 'T05:00:00.000Z', weitere: null, rechnung: { ev, kand: `${w.wk}|4|4`, wenn } })
    const { ersatz, optionen, ohneOption, ...sagt } = f; expect(ersatz && optionen && ohneOption).toBeTruthy(); expect(JSON.stringify(sagt)).not.toMatch(/abwesend|krank|fehlt|urlaub/i)
    const k = kernFaelle({ faelle: nach, welt: w.werte.WO.welt, wk: w.wk, heute, sonntag: w.tag(6), jetzt: w.jetzt / 60000, tagVon: (m) => new Date(m * 60000).toISOString().slice(0, 10) }); expect(k['absage-gemeldet-wagenau']).toEqual({ ev, kand: `${w.wk}|4|4`, wenn })
    expect(ordnenFaelle(nach, { da: new Set(['schicht:4-4']) }).find((x) => x.id === f.id)).toMatchObject({ bahnhof: 'g3', bruecke: 'bed.person_regel' })
  })
  it('erlischt: Abwesenheit eingetragen, Ersatz gesetzt, Nachricht gelöscht, abgelehnt oder Schicht vorbei', async () => {
    const sperre = (id, d) => (w) => { w.werte.WO.welt.personal.ressourcen = [{ id, eigenschaften: { sperren: [{ von: berlinMinuten(w.tag(d), '00:00'), bis: berlinMinuten(w.tag(d + 1), '00:00') }] } }] }
    expect(await fall(mit([WAG]))).not.toBeNull(); expect(await fall(mit([WAG], sperre('p4', 4)))).toBeNull(); expect(await fall(mit([WAG], sperre('p4', 2)))).not.toBeNull()
    expect(await fall(mit([WAG], (w) => { w.werte.WO.welt.personal.zuteilungen.find((z) => z.ressourceId === 'p4').ressourceId = 'p5' }))).toBeNull(); expect(await fall(mit([]))).toBeNull()
    expect(await fall(mit([['p3', 'Neinheim', 3]]))).toBeNull()   // schon als „Zusage abgelehnt“ gesagt
    expect(await fall(mit([WAG], (w) => { w.jetzt = berlinMinuten(w.tag(4), '23:40') * 60000 }))).toBeNull(); expect(await fall(mit([['p4', 'Testdorf', 4], ['p4', 'Wagenau', 3]]))).toBeNull()
  })
  it('die nächste Schicht zuerst, zweimal gemeldet zählt einmal, die anderen werden gezählt', async () => {
    expect(await fall(mit([WAG, WAG, ['p1', 'Testdorf', 4], ['p2', 'Testdorf', 4]]))).toMatchObject({ baustelle: 'Testdorf', personId: 'p1', weitere: '2 weitere Absagen sind gemeldet' })
  })
  it('nicht gelesen wird gesagt, und nimmt keinen anderen Fall mit', async () => {
    const vor = (await faelleLauf(faelleWelt(heute))).FAELLE_A
    for (const [v, grund] of [[{ meldungen: null, ohneTag: 0, grund: 'nicht gelesen' }, 'Nachrichten: nicht gelesen'], [null, 'Nachrichten: nicht gelesen'], [{ meldungen: [], ohneTag: 1, grund: null }, 'Eine Absage-Nachricht ohne lesbaren Tag'], [{ meldungen: [], ohneTag: 0, grund: null, zusagenOffen: true }, 'Bestätigungen nach der Nachricht: nicht gelesen']]) {
      const r = await faelleLauf(mit([], (w) => { if (v) w.werte.ABSAGEMSG = v; else delete w.werte.ABSAGEMSG })); expect(r.FAELLE_A).toEqual(vor); expect(r.nichtGelesen).toEqual([{ sorte: 'Absage gemeldet', grund }])
    }
  })
})
