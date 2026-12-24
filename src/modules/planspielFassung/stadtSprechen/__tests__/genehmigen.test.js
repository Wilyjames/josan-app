// T2 lot 4 : Wily dit la phrase de la carte avant « Urlaub genehmigen », mot pour mot, sur les dates de l'Antrag. Monde INVENTÉ (simkern/__tests__/_woche.js).
import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { _readFromFuerBank } from '../../../../data/backendFlag.js'
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from '../../../v2/anschluss/werkzeugTor.js'
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from '../../../fuhrpark/logic.js'
import { sitzplaetze } from '../../../fahrgemeinschaft/logic.js'
import { voll, DI, MO, SO, IDS, KARTE } from '../../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js'
import { weltLesen } from '../../../planspiel1215/host/plan1222/simkern/lesen.js'
import { berlinMinuten } from '../../../v2/kern/zeit.js'
import { ereignisseAus } from '../../../zwillingFolgen/ereignis.js'
import { folgenRechnen } from '../../../zwillingFolgen/rechnen.js'
import { folgenSicht } from '../../../zwillingFolgen/sicht.js'
import { frageLesen } from '../../josan/frage.js'
import { gesteLesen, lesenMit } from '../frage.js'
import { genehmigenAntwort } from '../genehmigen.js'

beforeAll(() => { v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }); _readFromFuerBank(KARTE) })
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren() })
const A = (name, von, bis, mehr = {}) => ({ id: name + von, typ: 'urlaub', status: 'eingereicht', name, maId: name, von, bis, ...mehr })
const lies = (t) => gesteLesen(t, frageLesen), porten = (antraege, folgen = async () => ({ satz: '15 Std. offen in 2 Schichten. Beste Lösung: 1 Person springt ein.', teile: [], nichtGelesen: [] })) => ({ stand: async () => ({ antraege, sd: { mitarbeiter: [{ id: 'm', name: 'Marco Muster' }] } }), folgen })

describe('la phrase se lit', () => {
  it('Urlaub et Krankmeldung, avec ou sans date ; « krank melde » reste « ausfällt »', () => {
    expect(lies('Was passiert, wenn ich den Urlaub von Marco Muster genehmige?')).toMatchObject({ art: 'genehmigen', was: 'urlaub', wer: 'marco muster', von: null })
    expect(lies('Was passiert, wenn ich den Urlaub von Marco Muster vom 28.12.2026 genehmige?')).toMatchObject({ wer: 'marco muster', von: '2026-12-28' })
    expect(lies('Was wäre, wenn Marco Muster Urlaub bekommt?')).toMatchObject({ was: 'urlaub', wer: 'marco muster' }); expect(lies('Was passiert, wenn wir die Krankmeldung von Marco Muster bestätigen?')).toMatchObject({ was: 'krank' })
    expect(lies('Was passiert, wenn ich Marco Muster krank melde?')).toEqual(frageLesen('Was passiert, wenn Marco Muster ausfällt?'))
    for (const t of ['Genehmige den Urlaub von Marco Muster', 'Was passiert, wenn ich den Urlaub genehmige?', 'Was passiert, wenn ich den Plan sende?']) expect([t, lies(t)]).toEqual([t, null])
  })
  it('clé éteinte : comme hier', () => { const t = 'Was passiert, wenn ich den Urlaub von Marco Muster genehmige?'; expect(lesenMit(frageLesen, () => false, () => DI)(t)).toEqual(frageLesen(t)); expect(lesenMit(frageLesen, () => true, () => DI)(t).art).toBe('genehmigen') })
})
describe('la réponse', () => {
  const q = lies('Was passiert, wenn ich den Urlaub von Marco Muster genehmige?')
  it('un Antrag ouvert : sa phrase, ses dates ; un Antrag déjà genehmigt, effacé, ou d’un autre ne compte pas', async () => {
    const folgen = vi.fn(porten([]).folgen), a = A('Marco Muster', '2026-12-28', '2026-12-30'), r = await genehmigenAntwort(q, porten([A('Marco Muster', '2026-12-01', '2026-12-02', { status: 'genehmigt' }), A('Marco Muster', '2026-12-05', '2026-12-05', { deletedAt: 'x' }), A('Eva Probe', '2026-12-28', '2026-12-30'), a], folgen))
    expect(folgen).toHaveBeenCalledWith('urlaub', a); expect(r.saetze[0].text).toBe('15 Std. offen in 2 Schichten. Beste Lösung: 1 Person springt ein.'); expect(r.saetze[1].text).toBe('Gerechnet für: Urlaubsantrag von Marco Muster, vom 28.12.2026 bis 30.12.2026.')
  })
  it('plusieurs : Wily demande lequel, et chaque choix se relit avec sa date', async () => {
    const l = [A('Marco Muster', '2026-12-28', '2026-12-30'), A('Marco Muster', '2027-01-04', '2027-01-04')], r = await genehmigenAntwort(q, porten(l)); expect(r.art).toBe('praezisierung'); expect(r.vorschlaege.map((v) => v.text)).toEqual(['Marco Muster, vom 28.12.2026 bis 30.12.2026', 'Marco Muster, am 04.01.2027'])
    const folgen = vi.fn(porten([]).folgen); await genehmigenAntwort(lies(r.vorschlaege[1].frage), porten(l, folgen)); expect(folgen).toHaveBeenCalledWith('urlaub', l[1])
  })
  it('« die Abwesenheit » : la sorte se lit dans l’Antrag ; clé « Lösung » allumée : la suite est l’ordre, avec ses dates', async () => {
    const w = lies('Was passiert, wenn ich die Abwesenheit von Marco Muster vom 28.12.2026 genehmige?'); expect(w).toMatchObject({ was: 'abwesend', wer: 'marco muster', von: '2026-12-28' })
    const a = A('Marco Muster', '2026-12-28', '2026-12-30', { typ: 'krank' }), folgen = vi.fn(porten([]).folgen), r = await genehmigenAntwort(w, porten([a], folgen)); expect(folgen).toHaveBeenCalledWith('krank', a); expect(r.saetze[1].text).toMatch(/^Gerechnet für: Krankmeldung von Marco Muster/); expect(r.vorschlaege).toEqual([])
    _readFromFuerBank({ ...KARTE, 'josan:loesung_knopf_1224': 'an' }); const an = await genehmigenAntwort(w, porten([a])); _readFromFuerBank(KARTE)
    expect(an.saetze.at(-1).text).toBe('Soll ich genehmigen?'); expect(an.vorschlaege).toEqual([{ text: 'Ja, genehmigen', frage: 'Genehmige die Krankmeldung von Marco Muster vom 28.12.2026 bis 30.12.2026' }])
    const zwei = await genehmigenAntwort(lies('Was passiert, wenn ich die Abwesenheit von Marco Muster genehmige?'), porten([a, A('Marco Muster', '2027-01-04', '2027-01-04')])); expect(zwei.saetze[0].text).toMatch(/^Da sind 2 offene Anträge/); expect(zwei.vorschlaege.map((v) => v.text)).toEqual(['Marco Muster, Krankmeldung vom 28.12.2026 bis 30.12.2026', 'Marco Muster, Urlaubsantrag am 04.01.2027']); expect(zwei.vorschlaege.map((v) => v.frage)[1]).toContain('den Urlaub von Marco Muster vom 04.01.2027')
  })
  it('aucun, pas lu, pas calculé : Wily le dit, sans nombre à la place', async () => {
    expect((await genehmigenAntwort(q, porten([]))).saetze[0].text).toBe('Für Marco Muster liegt kein offener Urlaubsantrag vor.'); expect((await genehmigenAntwort(q, { stand: async () => null })).saetze[0].text).toMatch(/nicht gelesen/)
    expect((await genehmigenAntwort(q, porten([A('Marco Muster', '2026-12-28', '2026-12-30')], async () => null))).saetze[0].text).toMatch(/nicht gerechnet/)
  })
  it('le vrai moteur : Wily dit mot pour mot la phrase de la carte', async () => {
    const st = voll(), namen = Object.fromEntries(weltLesen(st, [MO]).namen); let mit = 0
    for (const p of IDS) {
      const name = namen[p] || p, a = A(name, DI, SO, { maId: p }), o = { standVon: () => st, jetzt: berlinMinuten(DI, '06:00') * 60000 }, e0 = ereignisseAus('urlaub', { antrag: a })
      const carte = async () => { const e = await folgenRechnen(e0.ereignisse, o); return e ? folgenSicht(e.r, { titelVon: e.titelVon, wer: e0.wer }) : null }, s = await carte(); if (!s) continue
      const f = lies(`Was passiert, wenn ich den Urlaub von ${name} genehmige?`); expect([name, f && f.art]).toEqual([name, 'genehmigen'])
      const r = await genehmigenAntwort(f, { stand: async () => ({ ...st, antraege: [a] }), folgen: async () => carte() }); expect(r.saetze[1].text.startsWith('Gerechnet für') ? r.saetze[0].text : `${r.saetze[0].text} ${r.saetze[1].text}`).toBe(s.satz); if (/Std\./.test(s.satz)) mit++
    }
    expect(mit).toBeGreaterThan(0)
  }, 120000)
})
