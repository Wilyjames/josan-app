// K10 : la vraie réponse et le vrai choix entrent dans la mémoire de la ville, avec leur raison. Monde inventé.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { grundWort, grundText, montagAus, antwortenAus, stadtWahlen, unterkunftWahlen, zwillingWahlen, wahlenZusammen, HOECHSTENS } from '../entschieden.js'
import { tagebuchAus } from '../../../planspiel1215/host/plan1222/hand/tagebuch.js'

const J = Date.parse('2031-01-02T10:00:00Z'), vor = (h) => new Date(J - h * 36e5).toISOString(), MO = '2030-12-30', W = '30.12-05.01.31'
const MA = [{ id: 'ma-1', name: 'Ada Probe' }, { id: 'ma-2', name: 'Bo Muster' }, { id: 'ma-3', name: 'Cy Doppel' }, { id: 'ma-4', name: 'Cy Doppel' }]
const bau = (conf2, mehr = {}) => antwortenAus(conf2, { jetzt: J, montag: MO, mitarbeiter: MA, ...mehr }), snap = (d, b = 'Baustelle Nordkai') => ({ d, u: '07:00-16:00', b })

describe('la raison', () => {
  it('d’une personne : un mot de la liste, jamais son texte', () => {
    expect(grundWort('Kein Auto, die Fahrt ist zu weit').t).toBe('Anfahrt'); expect(grundWort('habe da Urlaub').t).toBe('an diesem Tag nicht verfügbar')
    expect(grundWort('bin schon eingeplant').t).toBe('schon woanders eingeplant'); expect(grundWort('').t).toBe('kein Grund eingetragen'); expect(grundWort('xyz').t).toBe('anderer Grund')
  })
  it('santé, famille, argent : « persönlicher Grund », même si un autre mot y est aussi', () => {
    for (const s of ['Bin krank, AU kommt', 'Fahrt zum Arzt', 'Termin im Krankenhaus', 'mein Kind hat Fieber', 'ohne Vorschuss fahre ich nicht']) expect(grundWort(s)).toEqual({ k: 'persoenlich', t: 'persönlicher Grund' })
  })
  it('d’un choix du bureau : telle quelle, sauf santé et argent', () => {
    expect(grundText('Kürzester Weg, gleiche Funktion')).toEqual({ t: 'Kürzester Weg, gleiche Funktion' }); expect(grundText('Er ist krank')).toEqual({ t: null, zu: 'persönlich' })
    expect(grundText('Hotel für 89,50 je Nacht')).toEqual({ t: null, zu: 'Betrag oder Lohn' }); expect(grundText('Beginn am 05.01.2031 um 07:00')).toEqual({ t: 'Beginn am 05.01.2031 um 07:00' }); expect(grundText('  ')).toBe(null)
  })
})
describe('les réponses', () => {
  it('le lundi, aussi à cheval sur l’an', () => { expect(montagAus(W)).toBe(MO); expect(montagAus('2030-12-30')).toBe(MO); expect(montagAus('x')).toBe(null) })
  it('un refus entre avec sa raison, sa Schicht et sa personne ; son texte ne sort nulle part', () => {
    const r = bau({ [`${W}_ada probe`]: { schichten: { 'b3:t2:p0': { st: 'abgelehnt', ts: vor(1), quelle: 'app', grund: 'Geheimwort: Fahrt zu weit', snap: snap('2031-01-01') } } } })
    expect(r.antworten[0]).toMatchObject({ art: 'absage', person: 'Ada Probe', personId: 'ma-1', tag: '2031-01-01', objekt: 'schicht:3-2', baustelle: 'Baustelle Nordkai', weg: 'App', grund: 'Anfahrt', n: 1 })
    expect(JSON.stringify(r)).not.toContain('Geheimwort'); expect(r.gruende).toEqual([['anfahrt', 'Anfahrt', 1]]); expect(r.jeArt).toEqual({ zusage: 0, absage: 1, unsicher: 0 })
  })
  it('une semaine confirmée d’un geste = une ligne ; les heures d’avant restent dehors', () => {
    const ts = vor(3), r = bau({ [`${W}_ma-2`]: { maId: 'ma-2', schichten: { 'b1:t0:p0': { st: 'bestaetigt', ts, snap: snap('2030-12-30') }, 'b1:t1:p0': { st: 'bestaetigt', ts, snap: snap('2030-12-31', 'Baustelle West') }, 'b1:t3:p0': { st: 'bestaetigt', ts: vor(24 * 20), snap: snap('2031-01-02') } } } })
    expect(r.antworten).toHaveLength(1); expect(r.antworten[0]).toMatchObject({ art: 'zusage', n: 2, tag: '2030-12-30', bis: '2030-12-31', baustelle: null, objekt: null, person: 'Bo Muster' }); expect(r.jeArt.zusage).toBe(2)
  })
  it('un refus corrigé par le bureau : la réponse d’avant reste, avec sa raison', () => {
    const r = bau({ [`${W}_bo muster`]: { schichten: { 'b0:t4:p1': { st: 'bestaetigt', ts: vor(1), quelle: 'telefon', stellvertretend: true, snap: snap('2031-01-03'), ablehnung_korrigiert: { st: 'abgelehnt', ts: vor(9), grund: 'kein Bett' } } } } })
    expect(r.antworten[0]).toMatchObject({ art: 'zusage', weg: 'vom Büro eingetragen', vorher: { art: 'absage', grund: 'Unterkunft' } }); expect(r.absagen8).toBe(1)
  })
  it('deux personnes du même nom : aucune n’est devinée', () => {
    const r = bau({ [`${W}_cy doppel`]: { schichten: { 'b0:t0:p0': { st: 'pendeln', ts: vor(1) } } } }); expect(r.antworten[0]).toMatchObject({ art: 'unsicher', person: null, personId: null, tag: MO })
  })
  it('pas lu ≠ vide ; une coupe est dite et garde les refus', () => {
    expect(bau(null)).toBe(null); expect(bau({}).antworten).toEqual([])
    const c = {}; for (let i = 0; i < HOECHSTENS + 5; i++) c[`${W}_x${i}`] = { schichten: { 'b0:t0:p0': { st: i ? 'bestaetigt' : 'abgelehnt', ts: vor(i ? 1 : 300) } } }
    const r = bau(c); expect(r.weggelassen).toBe(5); expect(r.antworten.some((a) => a.art === 'absage')).toBe(true)
  })
})
describe('les choix', () => {
  const e = (id, aktion, h, mehr) => ({ id, ts: vor(h), aktion, rolle: 'Einsatzleitung', ref: 'plan-1', nachher: 'ganz', details: { titel: 'Weg A', schritte: [{ art: 'person.besetzen', stand: 'erledigt' }] }, ...mehr })
  it('le chemin pris depuis la ville, sa raison, puis sa reprise', () => {
    const [w] = stadtWahlen([e('1', 'szenario_uebernommen', 5, { grund: 'Kürzester Weg' }), e('2', 'szenario_zurueckgenommen', 2, { nachher: 'zurueck' })], { tagebuchAus }, { jetzt: J })
    expect(w).toMatchObject({ art: 'stadt', titel: 'Weg A', von: 'Einsatzleitung', grund: { t: 'Kürzester Weg' }, stand: 'übernommen', zurueck: { um: vor(2), grund: null } })
  })
  it('une confirmation reprise garde sa raison', () => {
    const [w] = stadtWahlen([{ id: '3', ts: vor(1), aktion: 'bestaetigung_zurueckgenommen', rolle: 'Einsatzleitung', ref: { tag: W, name: 'Ada Probe' }, grund: 'Plan neu geschickt' }], { tagebuchAus }, { jetzt: J })
    expect(w).toMatchObject({ art: 'antwort', titel: 'Bestätigung der Woche zurückgenommen', person: 'Ada Probe', grund: { t: 'Plan neu geschickt' } })
  })
  it('Unterkunft : la raison sans le montant, la reprise avec la sienne', () => {
    const [a, b] = unterkunftWahlen([{ id: 'u1', ts: vor(4), wahl: 'fahrt', baustelle: 'Baustelle West', von: '2031-01-03', notiz: 'nur eine Stunde Fahrt', kostenEuro: 77 }, { id: 'u2', ts: vor(900), wahl: 'unterkunft', zurueckgenommen: true, ruecknahmeAm: vor(2), ruecknahmeGrund: 'Haus ist voll' }], { jetzt: J })
    expect(a).toMatchObject({ titel: 'Fahrt statt Unterkunft gewählt', grund: { t: 'nur eine Stunde Fahrt' }, stand: 'gilt' }); expect(JSON.stringify(a)).not.toContain('77'); expect(b.zurueck.grund).toEqual({ t: 'Haus ist voll' })
  })
  it('Zwilling : seulement ce qu’une personne a tranché', () => {
    const l = zwillingWahlen([{ id: 1, status: 'abgelehnt', entschieden_am: vor(1), grund: 'Machen wir selbst' }, { id: 2, status: 'faellig', entschieden_am: null }, { id: 3, status: 'wartet_ja' }], { jetzt: J, nameVon: () => 'Ersatz suchen' })
    expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ titel: 'Vorschlag des Zwillings: Ersatz suchen', stand: 'Nein gesagt', grund: { t: 'Machen wir selbst' } })
  })
  it('aucune source lue → null ; une seule lue → sa liste', () => { expect(wahlenZusammen(null, null)).toBe(null); expect(wahlenZusammen(null, [])).toEqual([]) })
})
describe('le Teil', () => {
  beforeEach(() => { vi.resetModules() })
  const lesen = async ({ kv = {}, gefallen = [], log = [], aus = false, profil = 'chefin', auf = { data: [] } }) => {
    vi.doMock('../../../../lib/storage.js', async (o) => ({ ...(await o()), sGet: async (k, d) => (k in kv ? kv[k] : d) })); vi.doMock('../../../../lib/leseFehler.js', async (o) => ({ ...(await o()), leseFehlerFuer: ([k]) => (gefallen.includes(k) ? { key: k } : null) }))
    vi.doMock('../../../../lib/verlaufGanzAus.js', () => ({ verlaufGanzAus: () => aus })); vi.doMock('../../../../lib/verlaufTabelle.js', async (o) => ({ ...(await o()), tabelleGezielt: async () => { if (log === null) throw new Error('weg'); return { eintraege: log, abgeschnitten: false } } }))
    const { teil } = await import('../teile/entschieden.js'), { kontextNeu } = await import('../kontext.js')
    return (await teil.rechne(kontextNeu({ jetzt: J, profil, sb: { rpc: async () => auf } }))).ENTSCHIEDEN
  }
  it('tout lu ; rien de caché', async () => { const r = await lesen({ kv: { 'state:conf2': {}, 'state:stammdaten': { mitarbeiter: [] } } }); expect(r.antworten).toEqual([]); expect(r.wahlen).toEqual([]); expect(r.nichtGelesen.filter((x) => !/Namen/.test(x.was))).toEqual([]) })
  it('réponses tombées : null et nommées, jamais 0', async () => { const r = await lesen({ gefallen: ['state:conf2'] }); expect(r.antworten).toBe(null); expect(r.jeArt).toBe(null); expect(r.nichtGelesen).toContainEqual({ was: 'Antworten auf Schichten', weil: 'nicht gelesen' }) })
  it('Verlauf éteint, droit manquant, Ausführer éteint : dits chacun', async () => {
    expect((await lesen({ aus: true, auf: { error: { code: '55000', message: 'x' } } })).nichtGelesen.map((x) => x.weil)).toEqual(expect.arrayContaining(['Der Verlauf ist in der App ausgeschaltet', 'Die Ausführung ist in der App ausgeschaltet']))
    vi.resetModules(); expect((await lesen({ profil: 'fuhrpark' })).nichtGelesen).toContainEqual({ was: 'Entscheidungen aus der Stadt', weil: 'für dein Profil nur zum Teil sichtbar' })
  })
  it('rien de lu : le Teil échoue', async () => { await expect(lesen({ gefallen: ['state:conf2', 'state:unterkunft_entscheidungen'], log: null, auf: { error: { code: '42501' } } })).rejects.toThrow('nicht gelesen') })
})
