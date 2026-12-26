// Les cas 7 à 25, sur un petit monde inventé : rien n'est choisi à la main, l'ordre des faits ne change rien, la semaine non plus.
import { lageBauer } from '../faelle/lage.js'
import { describe, it, expect } from 'vitest'
import { kontextNeu } from '../kontext.js'
import { teilFehler, laufen } from '../lauf.js'
import { hilfen, tagPlus, slug, isoAusDe } from '../faelle/hilfe.js'
import { teil, faelleBauen } from '../teile/faelle_b.js'
import { ORTP } from '../teile/signale.js'
import { projektEreignis } from '../../../zwillingZustand/n3Emittenten1213.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'

const de = (i) => (i ? `${String(i).slice(8, 10)}.${String(i).slice(5, 7)}.${String(i).slice(0, 4)}` : null)
/** `tag` : le jour de la lecture. Tout le reste s'en déduit. */
function welt(tag, { fakten = null, ohne = {}, vl = [] } = {}) {
  const K = kontextNeu({ jetzt: Date.parse(`${tag}T09:00:00Z`) }), MO = K.montag, d = (n) => tagPlus(MO, n), so = d(6), WK = `${MO.slice(8)}.${MO.slice(5, 7)}-${so.slice(8)}.${so.slice(5, 7)}.${so.slice(2, 4)}`
  const seg = (n) => ({ von: Date.parse(`${d(n)}T07:00:00Z`) / 1, bis: Date.parse(`${d(n)}T07:00:00Z`) + 8 * 36e5 }), eng = [0, 1, 2, 3].flatMap((t) => [['0', 'Musterstadt'], ['1', 'Beispielhausen']].map(([b, bs]) => ({ engagementId: `${WK}|${b}|${t}`, baustelle: bs, segment: { von: seg(t).von / 6e4, bis: seg(t).bis / 6e4 }, posten: [{ anzahl: 2 }] })))
  const F = (id, regel, daten = {}, frist = null, vor = 1) => ({ id, regel, titel: regel, daten, frist, erste_am: `${tagPlus(tag, -vor)}T08:00:00.000Z`, letzte_am: `${tag}T08:00:00.000Z` })
  const FA = fakten || [
    F(`kompass:fahrzeug_bedarf:bedarf:auto:pa-1:${d(0)}_${d(4)}`, 'fahrzeug_bedarf', { ursache: 'u' }, d(0), 2), F('kompass:pflicht_vor_einsatz:pflicht:person-pa-2:x', 'pflicht_vor_einsatz', { objekte: ['Schein A'], baustelle: 'Beispielhausen', ursache: 'u' }, d(3)),
    F('kompass:rechnung_fehlt:alt:y', 'rechnung_fehlt', { objekte: ['Altdorf'] }, d(-8), 9), F(`kompass:rechnung_fehlt:${WK}:x`, 'rechnung_fehlt', { objekte: ['Musterstadt'] }, d(6)), F('kompass:dokument_auffaelligkeit:1', 'dokument_auffaelligkeit', { objekte: ['Dublette'] }, null, 3), F('kompass:dokument_auffaelligkeit:2', 'dokument_auffaelligkeit', { objekte: ['Dublette'] }, null, 2),
    F(`ereignis:schicht_offen:schicht:${WK}:0:0`, 'schicht_offen', {}, d(0)), F('kompass:traeger_ohne_recht:a', 'traeger_ohne_recht', { objekte: ['Lager'] }), F('kompass:lohn_ist_abweichung:a', 'lohn_ist_abweichung'),
  ]
  const maMap = new Map([['pa-1', { name: 'Person Eins' }], ['pa-2', { name: 'Person Zwei' }]]), leer = { gelesen: true, optionen: [], schichten: [], profile: [], summe: {} }
  const abl = (id, schritt, frist) => ({ id, name: id, schritt, von: 3, schritte: [{ nr: 1, titel: 's', stand: 'jetzt', frist }] })
  const WO = { welt: { engagements: eng, personal: { zuteilungen: eng.map((e) => ({ engagementId: e.engagementId, ressourceId: e.engagementId.includes('|0|') ? 'pa-1' : 'pa-2', rolle: '150' })) } } }
  const bild = (objekte) => ({ m: { objekte } }), BAU = { berichte: bild([]), kraftstoff: bild([]), fuhrpark: bild([]), verwaltung: bild([]), material: bild([]), finanzen: bild([]), antraege: bild([]), projekte: bild([]), unterkunft: bild([]), qm: bild([]), wochenplan: bild([]), ...ohne }
  const FW = {
    WK, ORTP: {}, FAKT: FA, FEHLER: [], maMap, maName: (p) => (maMap.get(p) || {}).name || null, fzName: (x) => x, de, std: (m) => (m == null ? null : Math.round(m / 6) / 10), iso: (x) => (x ? new Date(x).toISOString() : null),
    bauId: (e) => (e ? 'schicht:' + e.split('|').slice(1).join('-') : null), elObj: () => null, obj: (dom, id) => ((BAU[dom] || { m: { objekte: [] } }).m.objekte.find((o) => o.id === id)) || null, ablaufKat: abl, ablaufMod: abl, ablaufLaeuft: () => abl('l', 1), fakten: (r, f = () => true) => FA.filter((x) => x.regel === r && f(x)), vl: (f) => vl.filter(f),
    kandidaten: () => [], optVon: (r) => r.optionen, folgenVon: (r, s) => [s], kernR: () => leer, startF: (ort, was, stunden, zustand) => ({ ort, was, stunden, zustand }), ohneO: () => ({ text: 'Kein Vorschlag', gruende: [] }), kombi: () => null, wannSg: () => 'Mo', ge: (o) => (o && o.gesten) || [], WO, funktion: (r) => r, FP: { ereignisse: [] },
  }
  for (const [k, v] of Object.entries({ FW, BAU, ABL: { punkte: [], modelle: [] }, Q: { dossiers: { ketten: [] } }, WO, FUNKNAME: (r) => r, VERLAUF: { ereignisse: [] } })) K.werte.set(k, v)
  return { K, FW, d, E: { entscheidungen: [], kandidaten: [], vertretung: [{ profil: 'a', vertretung: 'b' }, { profil: 'c', vertretung: null }], todos: [], FP: { ereignisse: [] } } }
}
const bau = async (w) => faelleBauen({ K: w.K, FW: w.FW, H: hilfen(w.K, w.FW), E: w.E })
const von = (r, s) => r.faelle.find((f) => f.sorte === s)

describe('planspielFassung · direkt · Fälle 7 bis 25', () => {
  it('hat die Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]); expect(teil.liefert).toEqual(['FAELLE_B']) })
  it('eine leere Welt gibt keinen Fall und keinen Fehler, keinen falschen Zahlwert', async () => { const r = await bau(welt('2026-03-11', { fakten: [] })); expect(r).toEqual({ faelle: [], nichtGelesen: [] }) })
  it('findet Person, Baustelle und Frist aus den Daten', async () => {
    const w = welt('2026-03-11'), r = await bau(w); expect(r.nichtGelesen).toEqual([])
    expect(von(r, 'Fahrzeug benötigt')).toMatchObject({ personId: 'pa-1', baustelle: 'Musterstadt', fristIso: w.d(0) }); expect(von(r, 'Pflicht vor dem Einsatz')).toMatchObject({ personId: 'pa-2', baustelle: 'Beispielhausen' })
    expect(von(r, 'Rechnung fehlt').was).toBe('Die älteste ist Altdorf vom ' + de(w.d(-8)) + '. In dieser Woche ist es eine.'); expect(von(r, 'Schicht nicht beendet').objekt).toBe('schicht:0-0'); expect(von(r, 'Rolle ohne Recht').weitere).toBe('Vertretung: für 1 von 2 Profilen eingetragen')
  })
  it('O1 : ein neuer Auftrag ist ein Fall bei der Projektleitung, nur mit dem Schalter ; der Name kommt aus den Projekten, sonst wird das gesagt', async () => {
    const F = (id, inhaber) => ({ id, regel: 'neuer_auftrag', titel: 'Neuer Auftrag — Baustelle vorbereiten', daten: {}, frist: null, inhaber, erste_am: '2026-03-10T08:00:00.000Z', letzte_am: '2026-03-11T08:00:00.000Z' })
    const ref = projektEreignis({ id: 'P-1' }).objektRef, neu = (ids, extra = {}) => { const w = welt('2026-03-11', { fakten: ids.map((x) => F(`ereignis:neuer_auftrag:projekt:${x}`, ['projektmanager', 'fuhrpark'])), ohne: { projekte: { m: { objekte: [{ id: 'projekt:P-1', name: 'Übungsheim' }] } } }, ...extra }); w.FW.ORTP = ORTP; return w }
    try {
      schalterLeserSetzen(() => ({})); expect(von(await bau(neu([ref])), 'Neuer Auftrag')).toBeUndefined()
      schalterLeserSetzen(() => ({ 'planspiel:neuer_auftrag_1223': 'an' })); expect(von(await bau(neu([])), 'Neuer Auftrag')).toBeUndefined()
      const f = von(await bau(neu([ref])), 'Neuer Auftrag'); expect(f).toMatchObject({ zustaendig: 'projektmanager', ort: 'projektmanager', objekt: 'projekt:P-1', titel: 'Übungsheim: neuer Auftrag, Baustelle vorbereiten' })
      expect(f.folgen.map((x) => x.ort)).toEqual(['projektmanager', 'einsatzleitung', 'material', 'unterkunft', 'fuhrpark'])
      expect(f.was).toContain('Diesen Fall sehen Geschäftsführung, Administrator, Projektleitung und Fuhrpark. Nicht: Einsatzleitung, Materialwirtschaft und Unterkunft. Dort kommt eine Aufgabe an'); expect(f.was).not.toContain('Auch nicht')
      const ohneFp = neu([ref]); ohneFp.FW.FAKT.forEach((x) => { if (x.regel === 'neuer_auftrag') x.inhaber = ['projektmanager'] }); expect(von(await bau(ohneFp), 'Neuer Auftrag').folgen.map((x) => x.ort), 'der Fuhrpark steht da, auch wenn der Fakt ihn nicht nennt').toEqual(['projektmanager', 'einsatzleitung', 'material', 'unterkunft', 'fuhrpark']); expect(von(await bau(ohneFp), 'Neuer Auftrag').was).toContain('Nicht: Einsatzleitung, Materialwirtschaft, Unterkunft und Fuhrpark. Dort kommt eine Aufgabe an')
      const zwei = von(await bau(neu([ref, '0123456789abcdef'])), 'Neuer Auftrag'); expect(zwei.titel).toBe('2 neue Aufträge: Baustellen vorbereiten'); expect(zwei.eintraege.map((x) => x.name).sort()).toEqual(['Projekt nicht gelesen', 'Übungsheim'])
      expect(JSON.stringify(zwei)).not.toMatch(/undefined|NaN|0123456789abcdef/)
    } finally { schalterLeserSetzen(null) }
  })
  it('die Reihenfolge der Fakten ändert nichts', async () => { const w = welt('2026-03-11'), a = await bau(w), f = [...w.FW.FAKT].reverse(), b = await bau(welt('2026-03-11', { fakten: f })); expect(b).toEqual(a) })
  it('in einer anderen Woche und über den Jahreswechsel: dieselben Fälle, andere Tage', async () => {
    const a = await bau(welt('2026-03-11')), b = await bau(welt('2026-12-30')); expect(b.faelle.map((f) => f.id)).toEqual(a.faelle.map((f) => f.id)); expect(JSON.stringify(b)).not.toMatch(/03\.2026|2026-03/)
  })
  it('kein undefined und kein NaN in den Texten', async () => { expect(JSON.stringify(await bau(welt('2026-03-11')))).not.toMatch(/undefined|NaN|\[object/) })
  it('eine Sorte, die nicht lesbar ist, wird genannt; die anderen bleiben', async () => {
    const w = welt('2026-03-11'), alt = w.FW.fakten; w.FW.fakten = (r, f) => { if (r === 'rechnung_fehlt') throw new Error('kein Zugriff'); return alt(r, f) }
    const r = await bau(w); expect(r.nichtGelesen).toEqual([{ sorte: 'Rechnung fehlt', grund: 'kein Zugriff' }]); expect(von(r, 'Rechnung fehlt')).toBeUndefined(); expect(von(r, 'Lohn')).toBeTruthy()
  })
  it('ein bestätigter Bedarf ohne Haus: der Fall kommt; die freien Betten der App werden vorgeschlagen', async () => {
    const w = welt('2026-03-11', { ohne: { unterkunft: { m: { objekte: [] } } } }); w.E.entscheidungen = [{ id: 'e1', baustelle: 'Musterstadt', mitarbeiter_ref: 'pa-1', von: w.d(0), bis: w.d(1), wahl: 'bedarf', zurueckgenommen: false, daten: { ts: w.d(0) + 'T08:00:00.000Z' } }, { id: 'e2', baustelle: 'Alt', von: w.d(-9), bis: w.d(-8), daten: {} }]
    const r = await bau(w); expect(r.nichtGelesen).toEqual([]); expect(von(r, 'Unterkunft')).toMatchObject({ baustelle: 'Musterstadt', fristIso: w.d(0) }); w.E.entscheidungen = null; expect((await bau(w)).nichtGelesen[0]).toEqual({ sorte: 'Unterkunft', grund: 'unterkunft_entscheidungen: nicht gelesen' })
  })
  it('kein falscher Alarm: wer sein Bett für alle Tage hat, wer fährt und wer noch nicht entschieden ist, fehlt im Fall', async () => {
    const w = welt('2026-03-11', { ohne: { unterkunft: { m: { objekte: [] } } } }), e = (id, wahl) => ({ id, baustelle: 'Musterstadt', mitarbeiter_id: 'pa-1', von: w.d(0), bis: w.d(1), wahl, zurueckgenommen: false, daten: {} }), bett = (bis, status) => [{ id: 'u1', belegungen: [{ maId: 'pa-1', von: w.d(-3), bis, status }] }]
    const ist = async (wahl, haeuser) => { w.E.entscheidungen = [e('e1', wahl)]; w.E.haeuser = haeuser; return bau(w) }
    expect(von(await ist('unterkunft', bett(w.d(3))), 'Unterkunft')).toBeUndefined(); expect(von(await ist('unterkunft', bett('')), 'Unterkunft')).toBeUndefined()
    expect(von(await ist('unterkunft', bett(w.d(0))), 'Unterkunft'), 'das Bett endet vorher').toBeTruthy(); expect(von(await ist('unterkunft', bett(w.d(3), 'storniert')), 'Unterkunft')).toBeTruthy()
    expect(von(await ist('fahrt', []), 'Unterkunft')).toBeUndefined(); expect(von(await ist('offen', []), 'Unterkunft')).toBeUndefined()
    expect((await ist('unterkunft', null)).nichtGelesen[0]).toEqual({ sorte: 'Unterkunft', grund: 'state:unterkunft: nicht gelesen' })
  })
  it('ein Fahrzeug-Bedarf von gestern ist kein Fall mehr; ohne Rechnung in dieser Woche steht das in Worten', async () => {
    const w = welt('2026-03-11'), F = (id, regel, daten, frist) => ({ id, regel, titel: regel, daten, frist, erste_am: '2026-03-01T08:00:00.000Z', letzte_am: '2026-03-11T08:00:00.000Z' })
    const r = await bau(welt('2026-03-11', { fakten: [F(`kompass:fahrzeug_bedarf:bedarf:auto:pa-1:${w.d(0)}_${w.d(1)}`, 'fahrzeug_bedarf', {}, w.d(0)), F('kompass:rechnung_fehlt:alt:y', 'rechnung_fehlt', { objekte: ['Altdorf'] }, w.d(-8))] }))
    expect(von(r, 'Fahrzeug benötigt')).toBeUndefined(); expect(von(r, 'Rechnung fehlt').was).toMatch(/In dieser Woche ist keine dabei\.$/)
  })
  it('ein Fahrzeug-Bedarf in der Schreibweise der App (Montag, Person, von_bis): der Montag ist nicht der Beginn, ein Bedarf bis heute bleibt ein Fall', async () => {
    const w = welt('2026-03-11'), F = (von, bis) => [{ id: `kompass:fahrzeug_bedarf:fz-bedarf:${w.d(0)}:pa-1:${von}_${bis}`, regel: 'fahrzeug_bedarf', titel: 'x', daten: {}, frist: von, erste_am: `${w.d(0)}T08:00:00.000Z`, letzte_am: '2026-03-11T08:00:00.000Z' }]
    const f = von(await bau(welt('2026-03-11', { fakten: F(w.d(1), w.d(2)) })), 'Fahrzeug benötigt'); expect(f).toMatchObject({ personId: 'pa-1', fristIso: w.d(1) }); expect(f.titel).toMatch(new RegExp(`fehlt bis ${de(w.d(2))}$`)); expect(f.was).toContain(`vom ${de(w.d(1))} bis ${de(w.d(2))}`)
    expect(von(await bau(welt('2026-03-11', { fakten: F(w.d(0), w.d(1)) })), 'Fahrzeug benötigt')).toBeUndefined()
  })
  it('ohne Sperre kein Blockieren (26.12.): die Folge liest die Sperre, beim abgelaufenen und beim fehlenden Nachweis', async () => {
    const dok = (sperre, zustand = 'offen') => ({ id: 'dokument:7', name: 'Erste Hilfe – pa-1', stufe: 'abgelaufen', zustand, grund: 'Abgelaufen', frist: '05.03.2026', stunden: null, links: ['mitarbeiter:pa-1'], bedingungen: [], gesten: [], sperre }), lage = (f) => lageBauer({ jetzt: Date.parse('2026-03-11T08:00:00Z'), heute: '2026-03-11', sonntag: '2026-03-15' })(f).folge
    const fall = async (sperre, z) => von(await bau(welt('2026-03-11', { fakten: [], ohne: { verwaltung: { m: { objekte: [dok(sperre, z)] } } } })), 'Nachweis abgelaufen')
    const ohne = await fall({ ja: false, fuer: [] }), mit = await fall({ ja: true, fuer: ['Aufsicht'] }), hart = await fall({ ja: true, fuer: [] }, 'blockiert'), unbekannt = await fall(undefined)
    expect(ohne.sperre).toEqual({ ja: false, fuer: [] }); expect(lage(ohne)).toBe('Erinnerung: Die Person bleibt einsetzbar, für diesen Nachweis gilt keine Sperre.'); expect(lage(mit)).toMatch(/^Mit der Sperre ist die Person nicht einsetzbar als Aufsicht\./); expect(lage(hart)).toMatch(/darf die Person nicht arbeiten/); expect(lage(unbekannt)).not.toMatch(/einsetzbar|nicht arbeiten/)
    const w = welt('2026-03-11'), p = await bau(w), f0 = von(p, 'Pflicht vor dem Einsatz'), eid = w.K.werte.get('WO').welt.personal.zuteilungen.find((z) => z.ressourceId === 'pa-2'); expect(f0.sperre.ja).toBeNull(); expect(f0.zustand).toBe('blockiert')
    const mitTor = async (gesperrt, quellen, nichtGelesen) => { const v = welt('2026-03-11'); Object.assign(v.K.werte.get('WO'), { nichtGelesen }); v.K.werte.get('WO').welt.personal.quellen = quellen; v.K.werte.get('WO').welt.personal.ressourcen = [{ id: 'pa-2', eigenschaften: { funktionen: { [eid.rolle]: { gueltig: [], offen: [], abgelaufen: [], gesperrt } } } }]; return von(await bau(v), 'Pflicht vor dem Einsatz') }
    const frei = await mitTor([]), zu = await mitTor([{ von: 0, bis: 1e9 }]); expect([frei.zustand, frei.sperre.ja, zu.zustand, zu.sperre.ja]).toEqual(['offen', false, 'blockiert', true]); expect(lage(frei)).toMatch(/^Erinnerung: Die Person bleibt einsetzbar/);
    // nicht gelesen ist kein Nein: weder ohne Akte noch ohne die medizinischen Nachweise ; ein Ja bleibt ein Ja
    const zuAkte = { 'Mitarbeiter-Dokumente': 'nicht gelesen' }, med = ['Medizinische Nachweise']; for (const f of [await mitTor([], zuAkte), await mitTor([], undefined, med)]) { expect(f.sperre.ja).toBeNull(); expect(f.zustand).toBe('blockiert'); expect(lage(f)).toBe('Ob für diesen Nachweis eine Sperre gilt, ist nicht gelesen.') } expect((await mitTor([{ von: 0, bis: 1e9 }], undefined, med)).sperre.ja).toBe(true);
    expect(lage(zu)).toMatch(/darf die Person nicht arbeiten/)
  })
  it('ein abgelaufener Nachweis ist ein Fall, auch wenn ihn die App für diese Schichten nicht verlangt; ein sperrender geht vor', async () => {
    const dok = (id, wer, zustand, x = {}) => ({ id: `dokument:${id}`, name: `Schein ${id} – ${wer}`, stufe: 'abgelaufen', zustand, grund: 'Abgelaufen, seit 6 Tagen überfällig, für die Schichten dieser Woche nicht verlangt', frist: '05.03.2026', stunden: null, links: [`mitarbeiter:${wer}`], bedingungen: [], gesten: [], ...x }), mit = (...l) => bau(welt('2026-03-11', { fakten: [], ohne: { verwaltung: { m: { objekte: l } } } }))
    const a = await mit(dok('1', 'pa-9', 'offen'), dok('2', 'pa-1', 'offen'), dok('3', 'pa-2', 'offen', { stufe: 'bald' })); expect(a.nichtGelesen).toEqual([])
    expect(von(a, 'Nachweis abgelaufen')).toMatchObject({ objekt: 'dokument:2', personId: 'pa-1', zustand: 'offen', titel: 'Abgelaufen: Schein 2', stunden: 15, baustelle: 'Musterstadt' }); expect(von(a, 'Nachweis abgelaufen').weitere).toBe('2 abgelaufen, 1 laufen bald ab; 1 davon trifft Schichten dieser Woche'); expect(von(a, 'Nachweis abgelaufen').folgen[0].zustand).toBe('offen')
    expect(von(await mit(dok('2', 'pa-1', 'offen'), dok('4', 'pa-9', 'blockiert')), 'Nachweis abgelaufen')).toMatchObject({ objekt: 'dokument:4', zustand: 'blockiert', person: null }); expect(von(await mit(dok('3', 'pa-2', 'offen', { stufe: 'bald' })), 'Nachweis abgelaufen')).toBeUndefined()
    expect(von(await mit(dok('5', 'pa-1', 'offen', { grund: 'Bei der Prüfung als ungültig markiert' })), 'Nachweis abgelaufen').titel).toBe('Ungültig: Schein 5')
  })
  it('fehlt nur das Haus für den Link, bleibt der Fall', async () => { const r = await bau(welt('2026-03-11', { ohne: { finanzen: undefined, qm: { m: null } } })); expect(von(r, 'Rechnung fehlt')).toBeTruthy(); expect(von(r, 'Dokument-Auffälligkeit')).toBeTruthy(); expect(r.nichtGelesen).toEqual([]) })
  it('ein Haus, das nicht gelesen ist, ist kein leeres Haus: die Sorten, die es brauchen, werden genannt', async () => {
    const w = welt('2026-03-11', { ohne: { berichte: { art: null, m: null }, kraftstoff: undefined } }), r = await bau(w); expect(r.nichtGelesen.map((x) => x.sorte)).toEqual(['Leistungsnachweis fehlt', 'Leistungsnachweis zu prüfen', 'Tankbeleg fehlt', 'Tankanfrage offen']); expect(r.nichtGelesen[0].grund).toBe('berichte: nicht gelesen'); expect(von(r, 'Lohn')).toBeTruthy()
  })
  it('Vertretung nicht gelesen: gesagt, nicht 0', async () => { const w = welt('2026-03-11'); w.E.vertretung = null; expect(von(await bau(w), 'Rolle ohne Recht').weitere).toBe('Vertretung: nicht gelesen') })
  it('Lohn zeigt nur die Zahl', async () => { const f = von(await bau(welt('2026-03-11')), 'Lohn'); expect(f).toMatchObject({ geschlossen: true, person: null, stunden: null }) })
  it('fehlt der Werkzeugkasten, ist der Teil ausgelassen', async () => { const K = kontextNeu({}); const { bericht } = await laufen(K, [teil]); expect(bericht[0].zustand).toBe('ausgelassen') })
  it('hinter jeder Zahl liegt ihre Liste: so viele Zeilen, wie der Titel nennt, jede mit Namen, keine über Lohn', async () => {
    const F = (id, regel, daten = {}, frist = null, titel = regel) => ({ id, regel, titel, daten, frist, erste_am: '2026-03-09T08:00:00.000Z', letzte_am: '2026-03-11T08:00:00.000Z' }), n = (k, f) => Array.from({ length: k }, (_, i) => f(i)), WK = '09.03.-15.03.26'
    const o = (id, stufe, zustand, x = {}) => ({ id, name: `Ding ${id}`, stufe, zustand, grund: 'g', links: [], punkte: [], gesten: [], ...x }), haus = (...l) => ({ m: { objekte: l } })
    const w = welt('2026-03-11', {
      fakten: [
        ...n(11, (i) => F(`kompass:traeger_ohne_recht:${i}`, 'traeger_ohne_recht', { objekte: [`Funktion ${i} (Vertretung) — fehlt „Menü: Punkt ${i}“`] })), ...n(8, (i) => F(`kompass:dokument_auffaelligkeit:${i}`, 'dokument_auffaelligkeit', { objekte: ['Dublette'] })),
        ...n(12, (i) => F(`ereignis:planaenderung:projekt:P-${i}`, 'planaenderung', {}, null, 'Planänderung · KW 11 — Projekt')), F('ereignis:planaenderung:projekt:alt', 'planaenderung', {}, null, 'Planänderung · KW 10 — Projekt'),
        ...n(60, (i) => F(`kompass:rechnung_fehlt:alt:${i}`, 'rechnung_fehlt', { objekte: [`Ort ${i}`] }, '2026-02-20')), ...n(5, (i) => F(`kompass:stunden_ohne_lv:${i}`, 'stunden_ohne_lv', { objekte: [`Projekt ${i} · Funktion`] })),
        ...n(3, (i) => F(`ereignis:schicht_offen:schicht:${WK}:${i % 2}:${i}`, 'schicht_offen', {}, '2026-03-09')), F('ereignis:schicht_offen:schicht:alt', 'schicht_offen'), ...n(14, (i) => F(`kompass:ln_ruecklauf_zu_pruefen:02.03.-08.03.26|${i}|ln_manager`, 'ln_ruecklauf_zu_pruefen', { objekte: ['ln_manager'], baustelle: i ? `Ort ${i}` : null })),
        F('kompass:lohn_ist_abweichung:a', 'lohn_ist_abweichung'),
      ],
      ohne: {
        berichte: haus(...n(37, (i) => o(`ln:${i % 2}-${i % 4}`, 'offen', 'offen', { stunden: 8 })), o('ln:9-9', 'zurueck', 'offen', { grund: 'wird geprüft' })), projekte: haus(...n(12, (i) => o(`projekt:p-${i}`, 'x', 'ok', { name: `Projekt ${i}` }))),
        kraftstoff: haus(...n(43, (i) => o(`tank:${i}`, 'beleg', 'blockiert', { grund: `Beleg fehlt seit ${i} Tagen` })), ...n(4, (i) => o(`frage:${i}`, 'angefragt', 'offen'))), antraege: haus(...n(7, (i) => o(`abwesenheit:${i}`, 'offen', 'offen'))),
      },
    }); w.E.todos = n(37, (i) => ({ id: `t${i}`, titel: `Aufgabe ${i}`, deadline: '2026-03-02', status: 'offen' }))
    const r = await bau(w), zahl = (s) => { const f = von(r, s); return f && [f.eintraege.length, f.titel] }; expect(r.nichtGelesen).toEqual([])
    for (const [s, k] of [['Rolle ohne Recht', 11], ['Dokument-Auffälligkeit', 8], ['Planänderung', 12], ['Rechnung fehlt', 60], ['Schicht nicht beendet', 4], ['Leistungsnachweis zu prüfen', 14], ['Leistungsnachweis fehlt', 37], ['Tankbeleg fehlt', 43], ['Tankanfrage offen', 4], ['Aufgabe überfällig', 37]]) { expect(zahl(s)[0], s).toBe(k); expect(zahl(s)[1], s).toMatch(new RegExp(`(^|\\s)${k}\\s`)) }
    expect(von(r, 'Stunden ohne LV-Position').eintraege).toHaveLength(5); expect(von(r, 'Antrag offen').eintraege).toHaveLength(7); expect(von(r, 'Lohn').eintraege).toBeUndefined()
    for (const f of r.faelle) for (const e of f.eintraege || []) { expect(e.name, f.sorte).toBeTruthy(); expect(JSON.stringify(e), f.sorte).not.toMatch(/undefined|NaN|null,null|ln_manager/) }
    expect(von(r, 'Rolle ohne Recht').eintraege[0]).toEqual({ name: 'Funktion 0 (Vertretung)', neben: 'fehlt „Menü: Punkt 0“ · gemeldet am 09.03.2026', zustand: 'offen', objekt: null })
    expect(von(r, 'Planänderung').eintraege.map((e) => e.objekt).sort()).toEqual(n(12, (i) => `projekt:p-${i}`).sort()); expect(von(r, 'Leistungsnachweis zu prüfen').eintraege.map((e) => e.name)).toContain('Leistungsnachweis')
  })
  it('kleine Helfer', () => { expect(slug('Übungs-Bf (Süd)')).toBe('uebungs-bf-sued'); expect(isoAusDe('am 05.01.2027')).toBe('2027-01-05'); expect(tagPlus('2026-12-31', 1)).toBe('2027-01-01') })
})

it('ein Fakt ohne Titel sagt nur, dass er gemeldet ist, nie „null“', () => {
  const { K, FW } = welt('2026-12-23'), g = hilfen(K, FW).gemeldet
  expect(g({ titel: null, erste_am: '2026-12-22T08:00:00.000Z', letzte_am: null })[0].text).toBe('Vom Zwilling gemeldet')
  expect(g({ titel: 'Fahrzeug fehlt', erste_am: '2026-12-22T08:00:00.000Z', letzte_am: null })[0].text).toBe('Vom Zwilling gemeldet: Fahrzeug fehlt')
})
