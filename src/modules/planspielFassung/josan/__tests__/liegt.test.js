// « Was liegt bei mir? » : LA liste du socle, dite par Josan. Monde INVENTÉ (zwillingNeu/kern/beispiel.js).
import { describe, it, expect, vi } from 'vitest'
import { liegtForm, liegtAntwort } from '../liegt.js'
import { frageLesen } from '../frage.js'
import { wasLiegtBei } from '../../../zwillingNeu/kern/liste.js'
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
})
