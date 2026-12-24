// C2-PROFILE13 · 23.12.2026 — « alles lesen » : qui lit comme la direction, et ce qui reste à la personne.
import { describe, expect, it } from 'vitest'
import { ALLES_LESEN, RECHTE_VIER, leseAkteur, lesesicht, liestAlles } from '../lesesicht.js'
import { BUERO } from '../rechte.js'
import { kontextNeu } from '../kontext.js'
const mit = (an, rollen = null) => ({ an: (k) => an.includes(k), rollen: () => rollen })
describe('alles lesen', () => {
  it('Schalter aus: jeder liest wie gestern', () => { for (const p of BUERO) { expect(liestAlles(p, mit([]))).toBe(false); expect(lesesicht(p, mit([RECHTE_VIER], BUERO))).toBe(p) } expect(liestAlles('chefin', mit([]))).toBe(true); expect(lesesicht('master', mit([ALLES_LESEN]))).toBe('master') })
  it('Schalter an: das ganze Büro ; mit den vier Rechten nur, wer das Recht hat ; Rechte nicht gelesen: nein ; ein Mitarbeiter nie', () => {
    for (const p of BUERO) expect(lesesicht(p, mit([ALLES_LESEN]))).toBe('chefin')
    expect(lesesicht('fuhrpark', mit([ALLES_LESEN, RECHTE_VIER], ['fuhrpark']))).toBe('chefin'); expect(lesesicht('qm', mit([ALLES_LESEN, RECHTE_VIER], ['fuhrpark']))).toBe('qm'); expect(lesesicht('qm', mit([ALLES_LESEN, RECHTE_VIER], null))).toBe('qm')
    for (const p of ['mitarbeiter', 'sakra', '', undefined]) expect(liestAlles(p, mit([ALLES_LESEN], ['mitarbeiter']))).toBe(false)
  })
  it('die Person bleibt sie selbst ; wer anders liest, übernimmt nichts von vorher', () => {
    const a = { drole: 'lohn', droles: ['qm'], email: 'x@bank.test' }; expect(leseAkteur(a, 'lohn', mit([]))).toBe(a); expect(leseAkteur(a, 'lohn', mit([ALLES_LESEN]))).toEqual({ ...a, selbst: { drole: 'lohn', droles: ['qm'] }, drole: 'chefin', droles: ['chefin', 'lohn', 'qm'] }); expect(leseAkteur(null, 'lohn', mit([ALLES_LESEN]))).toBe(null)
    const K = kontextNeu({ profil: 'chefin', wer: 'lohn' }); K.werte.set('A', 1); expect(K.wer).toBe('lohn'); expect(kontextNeu({ profil: 'chefin', wer: 'lohn', alt: K }).werte.get('A')).toBe(1); expect(kontextNeu({ profil: 'chefin', alt: K }).werte.has('A')).toBe(false); expect(kontextNeu({ profil: 'lohn' }).wer).toBe('lohn')
  })
})
