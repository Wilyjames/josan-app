// Point C : la crise (moteur 4) et le mandat (moteur 1) répondent aux sept questions. Données inventées.
import { describe, expect, it } from 'vitest'
import { kriseLage, mandatLage } from '../motoren/motorLage.js'
import { teil } from '../teile/motoren.js'
import { krise, spiele } from './_motorenwelt.js'
const ALLE = ['was', 'wen', 'seit', 'bis', 'warum', 'folge', 'tun', 'wer', 'quelle'], voll = (l) => { for (const k of ALLE) expect(l[k], k).toMatch(/\S{2}/); expect([1, 2, 3, 4]).toContain(l.dringend); expect(JSON.stringify(l)).not.toMatch(/undefined|NaN|€|krank|null/i) }
const K0 = { ...krise, fristen: [{ ...krise.fristen[0], wann: 'heute, 10:30 Uhr', restText: 'in 30 Minuten', stufe: 'heute' }], ohneHandeln: { text: 'Ohne Handeln gehen 8 Std. verloren.' } }
describe('Lage der Motoren', () => {
  it('die Krise: alle Antworten, die Person ohne Grund, der Beruf der nächsten Hand', () => {
    const l = kriseLage({ ...K0, ergebnis: { ...K0.ergebnis, ereignisse: [{ art: 'krank', satz: 'Eine Person meldet sich krank.' }] } }, { titel: 'Eine Störung', um: '10:00' }); voll(l)
    expect(l).toMatchObject({ was: 'Eine Störung', wen: '1 Schicht · Nord · 1 Person fällt aus', bis: 'heute, 10:30 Uhr, in 30 Minuten', warum: 'Eine Person fällt aus.', folge: 'Ohne Handeln gehen 8 Std. verloren.', wer: 'Fuhrpark', dringend: 2, quelle: 'Wochenplan und Rechenkern der App, gerechnet um 10:00 Uhr' })
    expect(kriseLage(null)).toBeNull(); voll(kriseLage({ gelesen: true, fristen: [], plaene: [{ key: 'bester', fehlt: true, grund: 'Kein Plan rettet eine Stunde.' }] }, { titel: 'Eine Störung' }))
  })
  it('das Mandat: was offen ist, bis wann, was fehlt; ohne offene Stunde sagt es das', () => {
    const u = { satz: 'Mit uns erreichbar.', minuten: { ziel: 600, offen: 510, mitUns: 480 }, schritte: [{ engagementId: 'a', baustelle: 'Nord', rolle: 'fuhrpark', text: 'Wagen zuordnen', segment: { von: 5, bis: 9 } }, { engagementId: 'b', baustelle: 'Süd', rolle: 'einsatzleiter', text: 'x', segment: { von: 1, bis: 2 } }], fehlt: [{ text: 'Es fehlt ein Bahnerder' }], uebernehmen: { titel: 'Zwei Personen einteilen' } }
    const l = mandatLage({ u }, { wann: (s) => 'Di ' + s.von, um: '10:00' }); voll(l); expect(l).toMatchObject({ was: '8,5 Std. dieser Woche sind noch nicht besetzt', wen: '2 Schichten · Nord, Süd', bis: 'bis Di 1: die erste Schicht', warum: 'Es fehlt ein Bahnerder.', folge: 'Ohne diese Schritte bleiben 8,5 Std. offen. Auch mit ihnen fehlen noch 0,5 Std.', tun: 'Zwei Personen einteilen', wer: 'Einsatzleitung' })
    voll(mandatLage({ u: { satz: 's', minuten: { offen: 0 } } })); expect(mandatLage(null)).toBeNull()
  })
  it('beide kommen im Teil an', async () => { const { K, schlecht } = await spiele([teil]); expect(schlecht).toEqual([]); voll(K.MOTTEIL.ziel.ergebnis.woche.lage); expect(K.MOTTEIL.plan.ergebnis.krise.lage).toMatchObject({ was: K.MOTTEIL.plan.ergebnis.krise.titel, tun: '1 Fahrzeug würde wechseln (in 3 Schichten)' }) })
})
