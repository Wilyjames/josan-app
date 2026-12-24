// L2 : aucun Handgriff ohne Bildschirm, kein Ding ohne Handgriff ohne Grund, und die App öffnet, was die Seite nennt.
import { describe, expect, it } from 'vitest'
import { adresseBauen, adresseLesen, linkAdresse } from '../../../../lib/navigation/adresse.js'
import { VIEW_IDS } from './_ansichten.js'
import { gestenForm, grund, pfadAus, stelle } from '../gesten/form.js'
import { NAMEN, SCHIRM, schirmFuer, schirmName } from '../gesten/tabelle.js'
import { ANTWORT, GESTE, gesteOeffnen, gestenAnschliessen } from '../gesten/anschluss.js'
import { teil } from '../bauer/gesten.js'
import { teilFehler } from '../lauf.js'
import { kontrolleZiel } from '../../../audit/abweichungVorlage.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'

const MO = '2026-03-02', zu = (view, mehr = {}) => linkAdresse(adresseBauen({ view, ...mehr })), g = (name, ziel) => ({ name, ziel })
const form = (...dinge) => gestenForm({ montag: MO, DINGE: dinge.map((l) => [].concat(l).map((o) => ({ o, h: o.h || 'wochenplan' }))), D1: { o: dinge.map((l) => ({ h: ([].concat(l)[0].gesten || []).map((x) => x.name) })) } })
const ziel = (Z, i, j = 0) => Z.z[Z.o[i][j]]

describe('planspielFassung · direkt · gesten', () => {
  it('ist ein gültiger Bauer', () => expect(teilFehler(teil)).toEqual([]))
  it('jeder Name der Tabelle führt auf einen Bildschirm, den die App kennt und dessen Adresse sie liest', () => {
    const Z = form({ id: 'x', gesten: [] }); expect(Object.keys(Z.n)).toEqual([...NAMEN]); expect(new Set(NAMEN).size).toBe(NAMEN.length)
    for (const n of NAMEN) { const [p, wort] = Z.z[Z.n[n]]; expect(adresseLesen(p), n).toBeTruthy(); expect(wort).toBe(SCHIRM[adresseLesen(p).view]) }
    for (const v of Object.keys(SCHIRM)) expect(VIEW_IDS.has(v), v).toBe(true)
  })
  it('nimmt die Adresse des Modells, setzt die Woche und den Kasten der Schicht dazu', () => {
    const id = `schicht:${MO}:3-1`, Z = form({ id, art: 'schicht', gesten: [g('Schicht besetzen', zu('plan', { montag: MO })), g('Leistungsnachweis anfordern', zu('ln', { montag: MO })), g('Tankbeleg prüfen', zu('fuel'))] })
    expect(ziel(Z, 0, 0)).toEqual(['/plan/kw10-2026/kasten-3', 'Wochenplan', 1]); expect(ziel(Z, 0, 1)).toEqual(['/ln/kw10-2026', 'Leistungsnachweise', 1, [MO, 3, 1]]); expect(ziel(Z, 0, 2)[2]).toBe(0)
    expect(stelle({ id: 'schicht:3-1' }, MO)).toEqual({ montag: MO, bi: 3, d: 1 }); expect(stelle({ id: 'schicht:2026-02-23:3-1' }, MO).montag).toBe('2026-02-23')
  })
  it('Kontrollbogen: nur mit dem Recht, nur Schichten ab heute, mit dem Kasten der Woche, den der Bildschirm versteht', () => {
    const d = (i, x = {}) => ({ id: `schicht:${MO}:3-${i}`, art: 'schicht', gesten: [], ...x }), D = { montag: MO, DINGE: [[{ o: d(0) }], [{ o: d(1) }], [{ o: d(4) }], [{ o: d(5, { zustand: 'ohne' }) }], [{ o: { id: 'person:1', gesten: [] } }]], D1: { o: [0, 1, 2, 3, 4].map(() => ({ h: [] })) } }
    expect(gestenForm(D).k).toBeUndefined(); expect(gestenForm({ ...D, bogen: '2026-03-03', offen: (v) => v !== 'postfach' }).k).toBeUndefined()
    const k = gestenForm({ ...D, bogen: '2026-03-03' }).k; expect(k.p[1]).toBe('Baustellen-Postfach'); expect(adresseLesen(k.p[0]).view).toBe('postfach'); expect(Object.keys(k).sort()).toEqual(['1', '2', 'p'])
    expect(k[1]).toEqual(['02.03-08.03.26|3', 1, 1]); expect(k[2]).toEqual(['02.03-08.03.26|3', 4, 0]); expect(kontrolleZiel({ kasten: k[1][0], tag: k[1][1], jetzt: !!k[1][2] })).toMatchObject({ baustelleKey: '02.03-08.03.26|3', tag: 1, jetzt: true })
  })
  it('ein Bildschirm, den das Profil nicht im Menü hat, ist als geschlossen gekennzeichnet ; die Leitung hat alle', async () => {
    const id = `schicht:${MO}:3-1`, D = { montag: MO, DINGE: [[{ o: { id, art: 'schicht', gesten: [g('Schicht besetzen', zu('plan', { montag: MO })), g('Leistungsnachweis anfordern', zu('ln', { montag: MO })), g('Tankbeleg prüfen', zu('fuel'))] }, h: 'wochenplan' }]], D1: { o: [{ h: ['Schicht besetzen', 'Leistungsnachweis anfordern', 'Tankbeleg prüfen'] }] } }
    const Z = gestenForm({ ...D, offen: (v) => v === 'plan' }); expect(ziel(Z, 0, 0)).toHaveLength(3); expect(ziel(Z, 0, 1)).toEqual(['/ln/kw10-2026', 'Leistungsnachweise', 1, [MO, 3, 1], 1]); expect(ziel(Z, 0, 2)).toEqual(['/fuel/kw10-2026', 'Kraftstoff', 0, 0, 1])
    const zuBei = async (profil) => new Set((await teil.rechne({ ...D, profil })).Z_gesten.z.filter((q) => q[4]).map((q) => adresseLesen(q[0]).view))
    for (const p of ['chefin', 'master']) expect([...(await zuBei(p))]).toEqual([])
    const el = await zuBei('einsatzleiter'), qm = await zuBei('qm'); expect(el.has('ln') && el.has('finanzen')).toBe(true); expect(el.has('plan') || el.has('mein_zwilling')).toBe(false); expect(qm.has('tagesbericht_stand')).toBe(false); expect(qm.has('tagesberichte_team')).toBe(true)
  })
  it('die Zwilling-Steuerung ist offen, wo das Menü der App sie hat: Leitung, mit ihrem Schalter', async () => {
    const D = { montag: MO, D1: { o: [{ h: ['Zwilling-Steuerung öffnen'] }] }, DINGE: [[{ o: { id: 'ausgesetzt:x', art: 'ablauf', gesten: [{ name: 'Zwilling-Steuerung öffnen' }] }, h: 'zwilling' }]] }
    const q = async (profil) => { const Z = (await teil.rechne({ ...D, profil })).Z_gesten; return Z.z[Z.o[0][0]] }
    try {
      schalterLeserSetzen(() => ({ 'zwilling:regler_1213': 'an' })); for (const p of ['chefin', 'master']) expect((await q(p)).slice(0, 2).concat((await q(p))[4] || 0), p).toEqual(['/zwilling_regler', 'Zwilling-Steuerung', 0]); expect((await q('einsatzleiter'))[4]).toBe(1)
      schalterLeserSetzen(() => ({})); expect((await q('chefin'))[4]).toBe(1)
    } finally { schalterLeserSetzen(null) }
  })
  it('an den Tagesbericht erinnert man im Stand der Tagesberichte, nicht in „Berichte“, auch wenn das Modell dorthin zeigt', () => {
    const Z = form({ id: 'x', art: 'person', gesten: [g('An den Tagesbericht erinnern', zu('berichte')), g('Tagesberichte ansehen', zu('berichte')), g('Personalakte ansehen', zu('bestaetigungen'))] })
    expect([0, 1, 2].map((j) => ziel(Z, 0, j).slice(0, 2))).toEqual([['/tagesbericht_stand', 'Tagesbericht · Stand'], ['/tagesberichte_team', 'Leitwerk'], ['/bestaetigungen', 'Bestätigungen']])
  })
  it('ein Handgriff ohne Adresse, mit einer kaputten oder einer fremden bekommt trotzdem seinen Bildschirm', () => {
    const Z = form({ id: 'bedarf:1', art: 'person', h: 'unterkunft', gesten: [g('Adresse ergänzen'), g('Ganz neuer Handgriff', null), g('Fahrzeug ansehen', '/?ort=%E0%A4%A')] })
    expect(Z.o[0].map((i) => Z.z[i][0])).toEqual(['/unterkunft', '/unterkunft', '/fzliste']); expect(pfadAus('https://fremd.example/plan')).toBe(''); expect(pfadAus('//fremd/plan')).not.toMatch(/fremd/)
    expect(schirmFuer('Völlig unbekannt')).toBe('lage'); expect(schirmName('gibtsnicht')).toBe('Bildschirm der App')
  })
  it('kennt auch die Handgriffe der Musterseite und der Fälle, die im Modell von heute nicht vorkommen', () => {
    for (const n of ['Unterschrift einholen', 'Bett zuweisen', 'Belegung ändern', 'Datei prüfen', 'Tankbeleg nachfordern', 'Dokument einem Ziel zuordnen', 'Ist-Zeiten bestätigen', 'Nächster Schritt', 'Recht je Konto geben']) expect(NAMEN, n).toContain(n)
  })
  it('zwei Dinge der App hinter einem Ding der Seite: verschiedene Kästen → der Wochenplan der Woche, nie ein falscher Kasten', () => {
    const s = (bi) => ({ id: `schicht:${MO}:${bi}-1`, art: 'schicht', gesten: [g('Schicht besetzen', zu('plan', { montag: MO, objekt: { art: 'kasten', bi } }))] })
    expect(ziel(form([s(1), s(2)]), 0)).toEqual(['/plan/kw10-2026', 'Wochenplan', 0]); expect(ziel(form([s(1), s(1)]), 0)[0]).toBe('/plan/kw10-2026/kasten-1')
  })
  it('ein Ding ohne Handgriff sagt warum und wo man es ansieht', () => {
    const f = (geste, fehlt) => ({ fuenf: { geste, fehlt } }), Z = form({ id: 'bedarf:x', art: 'material', h: 'material', zustand: 'offen', ...f('Den Eintrag im Wochenplan ergänzen.') }, { id: 'dokument:x', art: 'dokument', h: 'verwaltung', zustand: 'ok', ...f('Keine') }, { id: 'abwesend:x', art: 'signal', h: 'mitarbeiter', zustand: 'ok', ...f('Nichts zu tun.') })
    expect(Z.o).toEqual({}); expect(Z.w[0][0]).toBe('Den Eintrag im Wochenplan ergänzen.'); expect([0, 1, 2].map((i) => Z.z[Z.w[i][1]][0])).toEqual(['/plan/kw10-2026', '/dokumente', '/abwesenheiten'])
    for (const zustand of ['ok', 'ohne', 'offen', 'blockiert', undefined]) for (const art of ['person', 'signal', 'ablauf', 'material']) expect(grund({ id: 'x', art, zustand, fuenf: {} }).length).toBeGreaterThan(10)
    expect(grund({ id: 'x', art: 'person', zustand: 'offen', verantwortlich: 'Einsatzleitung', ...f('Nichts zu tun.', 'Die Bestätigung.') })).toBe('Die App hat hier keinen eigenen Handgriff. Dran ist: Einsatzleitung. Offen: Die Bestätigung.')
  })
  it('ein Ablauf führt zum Fenster seines Schritts, eine Meldung zu dem, der dran ist, nie dorthin, wo man schon steht', () => {
    const a = { id: 'ablauf:funktion_folge:ersatz:x_1:2', art: 'ablauf', h: 'zwilling', zustand: 'offen', verantwortlich: 'Verwaltung', fuenf: { fehlt: 'Nachweise prüfen' } }, D = { D1: { o: [{ h: [] }, { h: [] }, { h: ['In „Abläufe“ klären'] }] }, montag: MO, DINGE: [a, { id: 'voraus:x', art: 'signal', h: 'zwilling', zustand: 'offen', verantwortlich: 'Fuhrpark' }, { ...a, gesten: [g('In „Abläufe“ klären', null)] }].map((o) => [{ o, h: o.h }]) }
    const Z = gestenForm({ ...D, schritt: (x, nr) => (x === 'ersatz' && nr === 2 ? '/schulungen' : '') }); expect([Z.w[0][1], Z.w[1][1], Z.o[2][0]].map((i) => Z.z[i][0])).toEqual(['/schulungen', '/fzliste', '/schulungen']); expect(Z.w[0][0]).toBe('Der Ablauf wartet auf: Nachweise prüfen. Dran ist: Verwaltung.')
    const Z2 = gestenForm(D); expect([Z2.w[0][1], Z2.o[2][0]].map((i) => Z2.z[i][0])).toEqual(['/dokumente', '/dokumente']); expect(gesteOeffnen({ pfad: '/mein_zwilling' }, {}, () => null)).toBe('schon_da')
  })
  it('die App öffnet über ihre eigene Tür: diesen Leistungsnachweis, diesen Kasten; ein fehlendes Recht wird gesagt', () => {
    const rufe = [], hand = (nein) => () => ({ weeks: [{ tag: 'T10', monday: new Date(2026, 2, 2) }], ziel: (z) => { rufe.push(z); return nein ? false : undefined } })
    expect(gesteOeffnen({ pfad: '/ln/kw10-2026', ln: [MO, 3, 1] }, {}, hand())).toBe(''); expect(rufe[0]).toEqual({ view: 'ln', weekTag: 'T10', lnKey: 'T10|3|1' })
    gesteOeffnen({ pfad: '/plan/kw10-2026/kasten-0' }, {}, hand()); expect(rufe[1]).toEqual({ view: 'plan', weekTag: 'T10', bi: 0 }); expect(gesteOeffnen({ pfad: '/finanzen' }, {}, hand(true))).toBe('nicht_offen')
    expect(gesteOeffnen({ pfad: 'https://fremd.example' }, {}, hand())).toBe('ziel_ungueltig')
  })
  it('ohne diese Tür, für eine Person oder eine nicht geladene Woche: über die Adresse', () => {
    const weg = [], fenster = { history: { state: 1, pushState: (s, t, p) => weg.push(p) }, dispatchEvent: (e) => weg.push(e.type), PopStateEvent: class { constructor(type) { this.type = type } } }
    expect(gesteOeffnen({ pfad: '/bestaetigungen/person-abc' }, fenster, () => ({ weeks: [], ziel: () => { throw new Error('nein') } }))).toBe(''); expect(gesteOeffnen({ pfad: '/ln/kw9-2026' }, fenster, () => null)).toBe('')
    expect(weg).toEqual(['/bestaetigungen/person-abc', 'popstate', '/ln/kw9-2026', 'popstate'])
  })
  it('hört nur auf die eigene Seite, antwortet, und hört wieder auf', () => {
    const seite = { l: [], postMessage(m) { this.l.push(m) } }, h = new Set(), fenster = { location: { origin: 'https://a' }, addEventListener: (_, f) => h.add(f), removeEventListener: (_, f) => h.delete(f) }, auf = []
    const aus = gestenAnschliessen({ rahmen: () => seite, fenster, oeffnen: (d) => { auf.push(d.pfad); return d.pfad ? '' : 'ziel_ungueltig' } }), send = (e) => h.forEach((f) => f(e))
    send({ origin: 'https://b', source: seite, data: { art: GESTE, pfad: '/x' } }); send({ origin: 'https://a', source: {}, data: { art: GESTE, pfad: '/x' } }); send({ origin: 'https://a', source: seite, data: { art: 'josan-frage' } }); expect(auf).toEqual([])
    send({ origin: 'https://a', source: seite, data: { art: GESTE, nr: 1, pfad: '/plan' } }); send({ origin: 'https://a', source: seite, data: { art: GESTE, nr: 2 } }); expect(seite.l).toEqual([{ art: ANTWORT, nr: 1, ok: true }, { art: ANTWORT, nr: 2, ok: false, grund: 'ziel_ungueltig' }]); aus(); expect(h.size).toBe(0)
  })
})
