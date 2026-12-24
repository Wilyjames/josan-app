// « Was liegt bei mir? » : LA liste du socle, dite par Josan. Monde INVENTÉ (zwillingNeu/kern/beispiel.js).
import { describe, it, expect, vi } from 'vitest'
import { liegtForm, liegtAntwort, liegtSofort } from '../liegt.js'
import { frageLesen } from '../frage.js'
import { wasLiegtBei } from '../../../zwillingNeu/kern/liste.js'
import { zustandSetzen } from '../../../zwillingZustand/zustand.js'
import { vergessen } from '../../../zwillingNeu/kern/faelle.js'
import { BUERO_PROFILE } from '../../../../lib/assistent/wissen/szenario.js'
import { werVon } from '../../../zwillingNeu/kern/konto.js'
import { BEISPIEL_TEILE as T, BEISPIEL_JETZT } from '../../../zwillingNeu/kern/beispiel.js'

const liste = (profil, teile = T) => wasLiegtBei({ profil, teile, jetzt: BEISPIEL_JETZT })
describe('une seule liste', () => {
  it('la question', () => { for (const t of ['Was liegt bei mir?', 'Was wartet auf mich?', 'Was muss ich heute tun?', 'Was soll ich als Nächstes tun?']) expect([t, frageLesen(t)]).toEqual([t, { art: 'liegt' }]); expect(frageLesen('Was liegt im Lager?')).toBe(null) })
  it('les mêmes lignes, dans le même ordre, et le même nombre que la liste ; la paie : un nombre, jamais une ligne', () => {
    for (const p of ['einsatzleiter', 'fuhrpark']) { const l = liste(p), f = liegtForm(l), t = f.saetze.map((s) => s.text).join(' '); expect(f.saetze.filter((s) => s.karte).map((s) => s.karte.name)).toEqual(l.vorn.map((e) => e.was)); expect(f.saetze[0].text).toMatch(new RegExp(`^In deiner Lage: ${l.eintraege.length} Sachen?, `)); expect(f.gesten[0]).toMatchObject({ ziel: { view: 'lage' }, text: 'Zur Lage' }); const von = l.eintraege.filter((e) => e.meins !== false).length, fremd = l.eintraege.length - von; if (von && fremd) expect(t).toContain(`${von} von dir, ${fremd} bei anderen im Betrieb`); expect(JSON.stringify(f)).not.toMatch(/geheim|Ist-Abweichung/); expect(f.gesten.every((g) => g.art === 'navigation' && g.ziel.view)).toBe(true) }
  })
  it('la direction : ce qui presse chez un autre, nommé à part, jamais compté avec le sien', () => { const l = liste('chefin', { ...T, FILES: { chefin: { faelle: [] } } }), f = liegtForm(l), t = f.saetze.map((x) => x.text).join(' '); expect(l.andere.length).toBeGreaterThan(0); expect(t).toContain(`Eilig bei anderen: ${l.andere.length}. Zuerst: ${l.andere[0].was}`); expect(f.saetze[0].text).toBe(l.eintraege.length ? `In deiner Lage: ${l.eintraege.length} Sachen, alle von dir.` : 'Bei dir liegt gerade nichts.') })
  it('rien de lui : le titre ne dit pas « bei dir »', () => { const e = (meins) => ({ was: 'Rechnung fehlt', meins, ziel: null }), f = (l) => liegtForm({ eintraege: l, vorn: l, nichtGelesen: [], zahlen: { offen: l.length } }).saetze.filter((x) => x.karte).map((x) => x.block); expect(f([e(false), e(false)])).toEqual(['zwilling_sieht', 'zwilling_sieht']); expect(f([e(true), e(false)])).toEqual(['zwilling_liegt', 'zwilling_liegt']) })
  it('pas lu ≠ rien à faire', () => { const l = liste('einsatzleiter', {}), f = liegtForm(l); expect(f.saetze[0].text).toBe('Was bei dir liegt, ist gerade nicht gelesen.'); expect(f.saetze.some((s) => /^Nicht gelesen: /.test(s.text))).toBe(true) })
  it('d’abord ce que l’app tient, puis les cas calculés ; le moteur s’arrête après la réponse', async () => {
    const ablegen = vi.fn(async () => {}), halt = vi.fn(), zeig = vi.fn(), K = { werte: new Map([['FAELLE', T.FAELLE], ['DRAN', T.DRAN]]), jetzt: BEISPIEL_JETZT }
    const porten = async () => ({ wer: 'probe|einsatzleiter', ablage: { holen: async () => null, ablegen }, laden: async () => ({ teile: [] }), ruhe: (f) => { setTimeout(f, 0); return () => {} }, lauf: ({ fertig }) => ({ start: async () => fertig({ K }), geaendert() {}, halt }) })
    const f = await liegtAntwort('einsatzleiter', { zeig, porten, liste: (p, { dazu }) => wasLiegtBei({ profil: p, jetzt: BEISPIEL_JETZT, teile: { FILES: T.FILES, ...dazu } }) })
    expect(zeig).toHaveBeenCalled(); expect(f.saetze.map((s) => s.text)).toEqual(liegtForm(wasLiegtBei({ profil: 'einsatzleiter', jetzt: BEISPIEL_JETZT, teile: { ...T, BERECHNET: { gelesen: BEISPIEL_JETZT, frisch: true, rechnet: false } } })).saetze.map((s) => s.text)); expect(halt).toHaveBeenCalledTimes(1); expect(ablegen).not.toHaveBeenCalled()   // une question n’écrit rien
    const g = await liegtAntwort('einsatzleiter', { porten: async () => { throw new Error('Netz') }, liste: (p, { dazu }) => wasLiegtBei({ profil: p, jetzt: BEISPIEL_JETZT, teile: { FILES: T.FILES, ...dazu } }) }); expect(g.saetze.some((s) => /Nicht gelesen: .*Berechnete Fälle/.test(s.text))).toBe(true)
  })
  it('une nouvelle question pendant la relecture : le nombre ne redescend pas ; sans rien de gardé, « Bisher » ; relecture tombée : l’ancien reste', async () => {
    vergessen(); const K = { werte: new Map([['FAELLE', T.FAELLE], ['DRAN', T.DRAN]]), jetzt: BEISPIEL_JETZT }, l = (p, { dazu }) => wasLiegtBei({ profil: p, jetzt: BEISPIEL_JETZT, teile: { FILES: T.FILES, ...dazu } })
    const porten = async () => ({ wer: werVon('einsatzleiter'), ablage: null, laden: async () => ({ teile: [] }), ruhe: (f) => { setTimeout(f, 0); return () => {} }, lauf: ({ fertig }) => ({ start: async () => fertig({ K }), geaendert() {}, halt() {} }) })
    const zahl = (f) => Number(/: (\d+) Sach/.exec(f.saetze[0].text)[1]), erst = [], zweit = []
    const a = await liegtAntwort('einsatzleiter', { zeig: (f) => erst.push(f), porten, liste: l }), b = await liegtAntwort('einsatzleiter', { zeig: (f) => zweit.push(f), porten, liste: l })
    expect(erst[0].saetze[0].text).toMatch(/^Noch nicht alles gelesen\. Bisher /); expect(zahl(erst[0])).not.toBe(zahl(a)); expect(a.saetze[0].text).toMatch(/^In deiner Lage: /)
    expect(zweit.map(zahl).concat(zahl(b), zahl(liegtSofort('einsatzleiter', l)))).toEqual(Array(zweit.length + 2).fill(zahl(a)))
    expect(zahl(await liegtAntwort('einsatzleiter', { porten: async () => { throw new Error('Netz') }, liste: l }))).toBe(zahl(a)); vergessen()
  })
  it('ein Fall, der nach der Antwort dazukommt : die Antwort zieht still nach, einmal', async () => {
    const F = [...T.FILES.einsatzleiter.faelle]; let faelle = F.slice(0, 1); const zeig = vi.fn(), K = { werte: new Map([['FAELLE', T.FAELLE], ['DRAN', T.DRAN]]), jetzt: BEISPIEL_JETZT }; vergessen()
    const porten = async () => ({ wer: werVon('einsatzleiter'), ablage: null, laden: async () => ({ teile: [] }), ruhe: (f) => { setTimeout(f, 0); return () => {} }, lauf: ({ fertig }) => ({ start: async () => fertig({ K }), geaendert() {}, halt() {} }) })
    const f = await liegtAntwort('einsatzleiter', { zeig, porten, liste: (p, { dazu }) => wasLiegtBei({ profil: p, jetzt: BEISPIEL_JETZT, teile: { FILES: { ...T.FILES, einsatzleiter: { ...T.FILES.einsatzleiter, faelle } }, ...dazu } }) }); zeig.mockClear()
    zustandSetzen(null); expect(zeig).not.toHaveBeenCalled(); faelle = F; zustandSetzen(null); zustandSetzen(null)
    expect(zeig).toHaveBeenCalledTimes(1); expect(zeig.mock.calls[0][1]).toEqual({ still: true }); expect(zeig.mock.calls[0][0].saetze[0].text).not.toBe(f.saetze[0].text); vergessen()
  })
  it('der Name einer Untersuchung : nur Administrator, Geschäftsführung und Verwaltung, auf jedem Weg zur Antwort', async () => {
    const N = 'Bahnarzt-Untersuchung', e = (mehr) => ({ id: 'x', regel: 'pflicht_vor_einsatz', was: `Nachweis fehlt: ${N}`, wo: N, wann: 'heute', person: null, art: 'meldung', anzahl: 1, meins: true, ziel: null, dokument: N, kurz: N, ...mehr })
    const l = () => { const a = [e(), e({ id: 'y', regel: 'nachweis_laeuft_ab', was: `Abgelaufen: ${N}`, wo: 'Probe Hof', art: 'fall' }), e({ id: 'dokument:7', regel: null, was: `Abgelaufen: ${N}`, art: 'fall', wo: 'Probe Hof' }), { id: 'z', regel: 'rechnung_fehlt', was: 'Rechnung fehlt', wo: 'Probe Hof', ziel: null }]; return { eintraege: a, vorn: a, andere: [e()], danach: [], vertagt: [], nichtGelesen: [], laedt: [], gruppen: [], zahlen: { offen: 4 } } }
    for (const p of BUERO_PROFILE) {
      const zeig = vi.fn(), porten = async () => { throw new Error('Netz') }, alles = [liegtSofort(p, l), await liegtAntwort(p, { zeig, porten, liste: l }), ...zeig.mock.calls.map((c) => c[0])].map((f) => JSON.stringify(f)).join(' ')
      expect([p, alles.includes(N)]).toEqual([p, ['master', 'chefin', 'verwaltung'].includes(p)]); expect(alles).toContain('Rechnung fehlt'); expect(alles).toContain('Probe Hof'); if (p === 'lohn') expect(alles).toContain('Vor dem Einsatz fehlt ein Pflicht-Nachweis')
    }
    expect(BUERO_PROFILE).toHaveLength(15)
  })
})
