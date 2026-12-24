// S2-HANDELN (23.12.2026) — une place, une liste : Josan montre la liste du Planungsassistent (assistent/handelnErsatz.js), dans son ordre. Noms INVENTÉS.
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll } from 'vitest'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { KARTE } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'
import * as S from '../../../planenSmart/planung/saetze.js'
import * as W from '../../../../lib/planung/wochenLots.js'
import * as V from '../../../../lib/planung/wochenVorschlag.js'
import { amStueck, inRuhe } from '../../../../lib/planung/inRuhe.js'
import { namensSchluessel } from '../../../../lib/format.js'
import { richterBauen } from '../../../planenSmart/planung/richter.js'
import { planWelt } from '../../../planenSmart/planung/__tests__/_welt.js'
import { ersatzLesen, stellenFuer, offeneStellen } from '../../../assistent/handelnErsatz.js'
import { postenAntwort, antwortAus, LISTE_UNGELESEN } from '../antwort.js'
import { frageLesen } from '../frage.js'

const JETZT = new Date('2026-12-21T09:00:00+01:00'), HEUTE = '2026-12-21', SO = '2026-12-27', karte = (mehr = {}) => { const k = { ...KARTE, 'josan:zwilling_eins_1223': 'an', ...mehr }; _readFromFuerBank(k); schalterLeserSetzen(() => k) }
beforeAll(() => v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze })); beforeEach(() => karte()); afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank({}) }); afterAll(() => _werkzeugeLeeren())
/** Les vrais calculs ; seuls le réseau (barème, sources du serveur) et la porte médicale sont remplacés. */
const teileVon = (w, gewichte = null) => async () => ({ S, W, V, inRuhe, gewichte, medizinVorab: (f) => f(), richter: async () => richterBauen({ stand: w.stand, matrix: w.matrix }) })
const lesen = (w, f, mehr = {}) => ersatzLesen({ welt: { data: { weeks: [w.week], stammdaten: w.sd }, ctxFuer: w.ctxFuer }, von: HEUTE, bis: SO, jetzt: JETZT, teile: teileVon(w), ...f, ...mehr })
const text = (f) => f.saetze.map((s) => s.text + (s.karte ? ` ${s.karte.name} ${s.karte.pastille}\n${s.karte.zeile}` : '')).join('\n')

describe('la liste est celle du Planungsassistent', () => {
  it('« Such einen Ersatz » : mêmes personnes, même ordre, mêmes raisons, pour chaque place de la personne', async () => {
    const w = planWelt(), r = await lesen(w, { person: 'Malik Beispiel' }), stellen = S.stellenVon(w.week, 'Malik Beispiel'); expect(r.stellen).toHaveLength(stellen.length); expect(stellen.length).toBeGreaterThan(0)
    stellen.forEach((s, i) => { const z = amStueck(W.ersatzLauf({ week: w.week, ctxFuer: w.ctxFuer, punkt: { ...s, name: 'Malik Beispiel', art: 'tuer' }, richter: richterBauen({ stand: w.stand, matrix: w.matrix }) })).zeile
      expect(r.stellen[i].personen.map((p) => p.name)).toEqual([z.vorschlag, ...z.alternativen.map((a) => a.name)]); expect(r.stellen[i].personen[0].offen).toEqual(V.zuBestaetigen(z.fakten)) })
  })
  it('une place ouverte : la ligne du brouillon ; un lieu, un jour et une fonction la trouvent', async () => {
    const w = planWelt(), brouillon = V.wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, tage: [1], richter: richterBauen({ stand: w.stand, matrix: w.matrix }) }).zeilen.find((z) => z.funktion === '150 SA')
    const f = { tag: '2026-12-22', funktion: '150', text: 'Wer kann am 22.12.2026 die 150 in Musterstadt Nord übernehmen?' }, r = await lesen(w, { stellen: stellenFuer(f) }); expect(r.stellen).toHaveLength(1)
    expect(r.stellen[0]).toMatchObject({ iso: '2026-12-22', baustelle: 'Musterstadt Nord', funktion: '150 SA', ersetzt: '' }); expect(r.stellen[0].personen[0].name).toBe(brouillon.vorschlag)
    expect((await lesen(w, { stellen: offeneStellen([`${w.week.tag}|0|1`]) })).stellen.map((s) => s.funktion)).toEqual(['100 SI', '150 SA'])
  })
  it('une Schicht déjà finie ne se remplace plus ; sans contexte lu : « gelesen: false », jamais une liste vide', async () => {
    const w = planWelt(); expect((await lesen(w, { person: 'Malik Beispiel' }, { jetzt: new Date('2026-12-23T17:00:00+01:00') })).stellen).toEqual([]); expect((await lesen(w, { person: 'Malik Beispiel' }, { jetzt: new Date('2026-12-23T12:00:00+01:00') })).stellen).toHaveLength(1)
    for (const welt of [null, {}, { data: { weeks: [w.week] }, ctxFuer: null }, { data: {}, ctxFuer: w.ctxFuer }]) expect(await ersatzLesen({ welt, person: 'x', von: HEUTE, bis: SO, teile: teileVon(w) })).toEqual({ gelesen: false })
  })
})
describe('repos sous 11 Std. et plus de 60 Std. : dits, jamais refusés ; derrière les autres', () => {
  const nord = (w, mehr = {}) => V.wochenVorschlag({ week: w.week, ctxFuer: w.ctxFuer, tage: [1], kaesten: [0], richter: richterBauen({ stand: w.stand, matrix: w.matrix }), ...mehr }).zeilen.find((z) => z.funktion === '100 SI')
  const alle = (z) => [{ name: z.vorschlag, fakten: z.fakten }, ...z.alternativen]
  const nacht = (w, name, id) => { const b = structuredClone(w.week.blocks[0]); b.titles = Array(7).fill(''); b.titles[0] = 'Nachtort'; b.days = b.days.map(() => ({})); b.days[0] = { uhrzeit: '17:00-23:00', kunde: 'Musterbahn' }; b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d ? {} : { funktion: '100 SI', gemeldet: name, maId: id, abgerechnet: '' })) }]; w.week.blocks.push(b) }
  it('9 Std. de repos : proposé derrière, avec le nombre ; seul : proposé quand même', () => {
    const w = planWelt(), erst = nord(w).vorschlag, id = w.sd.mitarbeiter.find((m) => m.name === erst).id; nacht(w, erst, id); const z = nord(w); expect(z.vorschlag).not.toBe(erst); expect(z.uebergangen.map((u) => u.name)).not.toContain(erst)
    const allein = nord(w, { ausgeschlossen: w.namen.filter((n) => n !== erst) }); expect(allein.vorschlag).toBe(erst); expect(V.zuBestaetigen(allein.fakten)[0]).toBe('nur 9 Std. Ruhe zwischen zwei Schichten (vorgesehen: 11 Std.)'); expect(V.vorschlagGruende(allein.fakten).map((g) => g.text).join()).not.toMatch(/Ruhe/)
  })
  it('réglage « planung:arbzg_streng » allumé : l’app refuserait, donc pas proposé', () => {
    const w = planWelt(), erst = nord(w).vorschlag; nacht(w, erst, w.sd.mitarbeiter.find((m) => m.name === erst).id); karte({ 'planung:arbzg_streng': 'an' })
    const z = nord(w, { ausgeschlossen: w.namen.filter((n) => n !== erst) }); expect(z.vorschlag).toBe(null); expect(z.uebergangen).toEqual([expect.objectContaining({ name: erst, grund: 'ruhe' })])
  })
  it('63 Std. dans la semaine : dit avec le total, derrière les autres', () => {
    const w = planWelt(), erst = nord(w).vorschlag, ctx = () => ({ ...w.ctxFuer(), wochenMinuten: { [namensSchluessel(erst)]: 56 * 60 } }), z = nord(w, { ctxFuer: ctx }); expect(z.vorschlag).not.toBe(erst)
    const allein = nord(w, { ctxFuer: ctx, ausgeschlossen: w.namen.filter((n) => n !== erst) }); expect(allein.vorschlag).toBe(erst); expect(V.zuBestaetigen(allein.fakten).join()).toMatch(/6[34](,5)? Std\. in dieser Woche \(vorgesehen: höchstens 60 Std\.\)/)
    expect(V.wochenVorschlag({ week: w.week, ctxFuer: ctx, tage: [1], kaesten: [0], ausgeschlossen: w.namen.filter((n) => n !== erst) }).zeilen[0].uebergangen).toEqual([{ name: erst, grund: 'woche', minuten: 3360 }])   // sans le juge (clé éteinte) : hier
  })
  it('l’ordre : sans obstacle, puis Nachweis, puis repos', () => {
    const w = planWelt(), n = alle(nord(w)).map((x) => x.name), id = (x) => w.sd.mitarbeiter.find((m) => m.name === x).id; nacht(w, n[0], id(n[0])); const ohne = w.stand.qualis.filter((q) => !(q.maId === id(n[1]) && /SIPO/.test(q.name))); w.stand.qualis = ohne
    const l = alle(nord(w, { ctxFuer: () => ({ ...w.ctxFuer(), qualis: ohne }), ausgeschlossen: w.namen.filter((x) => !n.slice(0, 3).includes(x)) })).map((x) => x.name); expect(l).toEqual([n[2], n[1], n[0]])
  })
})
describe('la réponse de Wily', () => {
  const platz = { iso: '2026-12-24', zeit: '06:00-14:00', baustelle: 'Testdorf BÜ', funktion: '325 BÜP', ersetzt: 'Joris Fernbach', keiner: '', personen: [{ name: 'Kira Vorlage', gut: ['Ruhezeit eingehalten'], offen: ['kein Nachweis für 325 erfasst'], tun: false }, { name: 'Oda Skizze', gut: [], offen: [], tun: false }] }
  const FRAGE = 'Wer kann am 24.12. die 325 BÜP in Testdorf BÜ übernehmen?'
  it('« Wer kann … übernehmen? » : la place, qui la tient, la liste numérotée ; aucune place au plan → null', async () => {
    const gefragt = [], f = await postenAntwort(frageLesen(FRAGE), async (x) => { gefragt.push(x); return { gelesen: true, stellen: [platz] } }, { heute: '2026-12-23' }), t = text(f)
    expect(gefragt[0]).toMatchObject({ von: '2026-12-24', bis: '2026-12-24', posten: { funktion: '325' } }); expect(t).toContain('Eingeteilt ist Joris Fernbach.\n1. Kira Vorlage: Ruhezeit eingehalten\nNoch zu bestätigen: kein Nachweis für 325 erfasst\n2. Oda Skizze'); expect(t).not.toMatch(/zulässig|gerettet/)
    for (const r of [null, { gelesen: false }, { gelesen: true, stellen: [] }]) expect(await postenAntwort(frageLesen(FRAGE), async () => r, { heute: '2026-12-23' })).toBe(null)
  })
  it('ce qui vaut pour plusieurs personnes est dit une seule fois, avec leurs noms ; sous un nom, seulement ce qui n’est qu’à elle (MA-TELEFON, 24.12.)', async () => {
    const p = (name, offen, tun = true) => ({ name, gut: [], offen, tun }), lang = 'Fahrzeug der ausgefallenen Person übergeben', sag = async (...personen) => text(await postenAntwort(frageLesen('Wer kann am 24.12.2026 die 325 in Testdorf BÜ übernehmen?'), async () => ({ gelesen: true, stellen: [{ ...platz, personen }] }), { heute: HEUTE }))
    const drei = await sag(p('Kira Vorlage', []), p('Oda Skizze', [lang, 'Entfernung nicht gemessen']), p('Rasmus Entwurf', [lang])); expect(drei.split(lang)).toHaveLength(2); expect(drei).toContain(`Noch zu tun, bei Oda Skizze und Rasmus Entwurf: ${lang}`); expect(drei).toContain('2. Oda Skizze\nNoch zu tun: Entfernung nicht gemessen')
    expect(await sag(p('Kira Vorlage', [lang]), p('Oda Skizze', [lang]))).toContain(`Noch zu tun, bei jeder Person: ${lang}`); expect((await sag(p('Kira Vorlage', [lang]), p('Oda Skizze', [lang], false))).split(lang)).toHaveLength(3)   // « à faire » et « à confirmer » ne se mélangent pas
  })
  it('« wenn … ausfällt » : la liste à la place des Wege ; pas lue : les Wege, et c’est dit', async () => {
    const b = { D1: { ma: [{ n: 'Joris Fernbach' }, { n: 'Ida Fantasius' }], o: [], bs: [] }, kern: { f: [], jetzt: 0 } }, o = { off: 0, ger: 900, p: [1], f: [], satz: 'x', wahl: [{ b: 0, bes: [{ p: 1, fn: '325', gr: [], fahrt: null, uk: null }] }] }
    const r = async (f) => (f.art === 'woche' ? { gelesen: true, woche: [] } : { gelesen: true, schichten: [{ bn: 'Testdorf BÜ', wann: 'Do' }], summe: 900, opt: [o] }), q = { art: 'wenn', wer: 'joris fernbach' }
    const mit = text(await antwortAus(q, b, r, { heute: '2026-12-23', liste: async (x) => { expect(x).toMatchObject({ person: 'Joris Fernbach', von: '2026-12-23', bis: SO }); return { gelesen: true, stellen: [platz] } } })); expect(mit).toContain('1. Kira Vorlage'); expect(mit).not.toMatch(/Ida Fantasius|gerettet/); expect(mit).toContain('Dafür gibt es einen Vorschlag; vorher ist noch etwas zu klären.')
    const ohne = text(await antwortAus(q, b, r, { heute: '2026-12-23', liste: async () => ({ gelesen: false }) })); expect(ohne).toContain('Ida Fantasius'); expect(ohne).toContain(LISTE_UNGELESEN)
  })
  it('wer schon als offen zählt, hat trotzdem Schichten : Wily sagt nie « keine Schicht »', async () => {
    const n = 'Joris Fernbach', b = { D1: { ma: [{ n }], o: [], bs: [] }, D2: { f: [] }, kern: { f: [], jetzt: 0 } }, r = async () => ({ gelesen: true, schichten: [], opt: [], ng: [], summe: 0 }), frag = async (liste) => text(await antwortAus({ art: 'wenn', wer: n }, b, r, { heute: '2026-12-23', liste }))
    const zwei = await frag(async () => ({ gelesen: true, stellen: [platz, platz] })); expect(zwei).toContain('fehlt die Person in 2 Schichten'); expect(zwei).toContain('schon jetzt als offen'); expect(zwei).not.toMatch(/keine Schicht/)
    expect(await frag(async () => ({ gelesen: true, stellen: [] }))).toContain('keine Schicht. Fällt die Person aus, wird nichts offen')
    const zu = await frag(async () => ({ gelesen: false })); expect(zu).toContain('konnte ich gerade nicht lesen'); expect(zu).not.toMatch(/hat in dieser Zeit/)
  })
})
