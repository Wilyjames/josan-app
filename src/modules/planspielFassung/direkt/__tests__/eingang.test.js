// Teil `eingang` : l'état de l'app à la minute de la lecture ; pas lu = dit. L'égalité avec l'origine : scripts/planspiel-direkt-1223/gleich-stunde.mjs.
import { describe, it, expect, afterEach } from 'vitest'
import { teil } from '../teile/eingang.js'
import { teilFehler } from '../lauf.js'
import { kontextNeu } from '../kontext.js'
import { planUngeprueftSetzen } from '../../../einsatzsteuerung/besterPlan/schalter.js'
import { medizinProfilSetzen, medizinRpcSetzen, medizinZuruecksetzen } from '../../../verwaltung/medizinUrteil.js'
afterEach(() => { planUngeprueftSetzen(null); medizinZuruecksetzen() })
const mit = (stand, jetzt = Date.UTC(2027, 0, 1, 23, 30)) => { const K = kontextNeu({ jetzt }); K.werte.set('AS', { appStand: () => stand }); return K }
describe('planspielFassung · direkt · eingang', () => {
  it('Form des Vertrags', () => { expect(teilFehler(teil)).toEqual([]) })
  it('Tag und Minute kommen aus der Lesung (Berlin)', async () => { const K = mit({ weeks: [] }), r = await teil.rechne(K); expect(r.EIN.heute).toBe('2027-01-02'); expect(r.EIN.heute).toBe(K.heute); expect(r.EIN.jetzt).toBe(Math.floor(K.jetzt / 60000)); expect(Object.keys(r).sort()).toEqual([...teil.liefert].sort()) })
  it('leerer Plan: die Motoren sagen es selbst; kein Plan: der Teil scheitert laut', async () => {
    const r = await teil.rechne(mit({ weeks: [] })); for (const x of [r.VORSCHLAG, r.HEUTEROT, r.ZIELE]) { expect(x.gelesen).toBe(false); expect(x.grund).toMatch(/nicht gelesen/) }
    for (const s of [null, { weeks: null }]) await expect(teil.rechne(mit(s))).rejects.toThrow('Wochenplan nicht gelesen')
  })
  // planung:plan_ungeprueft_1226 : die Seite rechnet mit denselben Nachweisen wie « Bester Plan » und sagt, was fehlt
  it('Medizinisches ohne Antwort des Servers: VORSCHLAG nennt es; Schlüssel aus: derselbe Stand, nichts gefragt', async () => {
    const jetzt = Date.UTC(2026, 11, 26, 8), MED = { id: 'dt-med', name: 'Eignung', kategorie: 'medizinisch', voraussetzungFuerFunktionen: ['200 HELFER'] }, stand = { weeks: [{ tag: 'KW 52', monday: '2026-12-21', blocks: [] }], sd: { mitarbeiter: [{ id: 'm1', name: 'Ida Beispiel' }] }, dokumentTypen: [MED], maDokumente: [] }
    let gefragt = 0; medizinProfilSetzen('einsatzleiter'); medizinRpcSetzen(async (f) => { gefragt += 1; return f.map(() => null) })
    planUngeprueftSetzen(false); const aus = await teil.rechne(mit(stand, jetzt)); expect([gefragt, aus.EIN.stand.nachweise, aus.VORSCHLAG.nichtGelesen.includes('Medizinische Nachweise')]).toEqual([0, undefined, false])
    planUngeprueftSetzen(true); const an = await teil.rechne(mit(stand, jetzt)); expect(gefragt).toBe(1); expect(an.EIN.stand.nachweise.ungeprueft).toEqual(['Medizinische Nachweise']); expect(an.VORSCHLAG.nichtGelesen).toContain('Medizinische Nachweise')
  })
})
