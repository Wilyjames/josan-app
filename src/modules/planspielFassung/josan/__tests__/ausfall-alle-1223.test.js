// S2-HANDELN 23.12.2026 (MA-2, défaut 3) : « Was passiert, wenn … ausfällt? » donne à chaque profil la même durée ; qui écrit au plan lit la liste du Planungsassistent, les autres lisent qui l'a. Noms INVENTÉS.
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import * as F from '../../../../data/backendFlag.js'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { personSzenario } from '../../../../lib/assistent/wissen/szenario.js'
import { zwillingFragt } from '../kopf.js'
import { wennOhneStadt } from '../antwort.js'

const setzen = (an) => { const k = { 'josan:zwilling_eins_1223': an, 'josan:voll_handeln_1213': 'an', 'zwilling:stundenkette_1213': 'an' }; F._readFromFuerBank(k); schalterLeserSetzen(() => k) }
const vor = { ...F.readFromKarte() }
beforeEach(() => setzen('an')); afterEach(() => { F._readFromFuerBank(vor); schalterLeserSetzen(F.readFromKarte) })
const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d))
const woche = (monday, n) => ({ tag: monday, monday, blocks: [{ titles: tage((d) => (d < n ? 'Bahnhof Muster' : '')), days: tage((d) => (d < n ? { uhrzeit: '06:00-14:00', anr: '1' } : {})), pers: [{ perDay: tage((d) => (d < n ? { gemeldet: 'Beispiel Ben', maId: 'm4', funktion: '325 BÜP' } : {})) }] }] })
const welt = (jetzt) => ({ jetzt: new Date(jetzt), data: { weeks: [woche('2026-12-14', 5), woche('2026-12-21', 3)], stammdaten: { mitarbeiter: [{ id: 'm4', name: 'Beispiel Ben' }] } } })
const frag = (drole, jetzt) => personSzenario('Beispiel Ben', welt(jetzt), { drole, person: { name: 'Muster' } })

describe('Ausfall : eine Dauer, eine Liste', () => {
  it('von jetzt bis Sonntag ; die beendete Schicht zählt nicht mehr, die Wochen danach stehen für sich', () => {
    const frueh = frag('kraftstoff', '2026-12-16T05:00:00Z'), spaet = frag('kraftstoff', '2026-12-16T16:00:00Z')
    expect(frueh.kopf).toMatch(/^Ausfall Beispiel Ben \(von heute bis Sonntag, 20\.12\.2026\): .+ fallen aus, in 3 Schichten\.$/); expect(spaet.kopf).toMatch(/in 2 Schichten\.$/)
    expect(spaet.zeilen).toHaveLength(3); expect(spaet.zeilen[2].text).toMatch(/^Danach bis .+: 3 weitere Schichten, /); expect(JSON.stringify(spaet)).not.toMatch(/für 0|vier Wochen/)
    expect(frag('kraftstoff', '2026-12-19T10:00:00Z').kopf).toMatch(/Dadurch wird keine Schicht offen\.$/)
  })
  it('wer nicht am Plan schreibt, liest, wer die Namen hat ; die Einsatzleitung, wo sie stehen', () => {
    expect(frag('kraftstoff', '2026-12-16T05:00:00Z').grenze).toMatch(/Sehen können es: Einsatzleitung/); expect(frag('einsatzleiter', '2026-12-16T05:00:00Z').grenze).toContain('Du findest ihn im Wochenplan.')
    const q = 'Was passiert, wenn Beispiel Ben ausfällt?'; expect(zwillingFragt(q, { drole: 'einsatzleiter' })).toMatchObject({ q: { art: 'wenn' }, ohneStadt: true }); expect(zwillingFragt(q, { drole: 'kraftstoff' })).toBe(null); expect(zwillingFragt(q, { drole: 'mitarbeiter' })).toBe(null)
  })
  it('die Einsatzleitung liest dieselbe Liste ; nicht gelesen : null, die Antwort des Wochenplans bleibt', async () => {
    const alt = () => ({ art: 'antwort', saetze: [{ text: 'Ausfall Beispiel Ben: 15 Std. fallen aus.', kopf: true }, { text: 'Wer einspringen kann, rechnet der Planungsassistent.', grenze: true }], gesten: [] }), namen = ['Beispiel Ben'], heute = '2026-12-16'
    const stelle = { iso: '2026-12-17', zeit: '06:00-14:00', baustelle: 'Bahnhof Muster', funktion: '325 BÜP', ersetzt: 'Beispiel Ben', personen: [{ name: 'Muster Anna', gut: [], offen: [], tun: false }], keiner: '' }
    let gefragt = null; const f = await wennOhneStadt({ wer: 'Beispiel Ben' }, async (o) => { gefragt = o; return { gelesen: true, stellen: [stelle] } }, alt, { heute, namen }), t = JSON.stringify(f)
    expect(gefragt).toEqual({ person: 'Beispiel Ben', von: heute, bis: '2026-12-20' }); expect(f.saetze[0].text).toBe('Ausfall Beispiel Ben: 15 Std. fallen aus. Dafür gibt es einen Vorschlag.'); expect(t).toContain('1. Muster Anna'); expect(t).not.toContain('rechnet der Planungsassistent')
    expect(await wennOhneStadt({ wer: 'Beispiel Ben' }, async () => ({ gelesen: false }), alt, { heute, namen })).toBe(null)
  })
  it('Schalter AUS : die Antwort von gestern', () => { setzen('aus'); expect(frag('kraftstoff', '2026-12-16T05:00:00Z').kopf).toContain('im Plan der nächsten vier Wochen'); expect(zwillingFragt('Was passiert, wenn Beispiel Ben ausfällt?', { drole: 'einsatzleiter' })).toBe(null) })
})
