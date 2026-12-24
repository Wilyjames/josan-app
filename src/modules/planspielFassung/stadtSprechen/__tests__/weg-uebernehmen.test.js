// « Bester Weg » → la feuille « Übernehmen » : le vrai moteur de la ville, l'exemplaire anonyme, et le vrai lecteur de l'app (geste/vertrag.js).
import { describe, it, expect } from 'vitest'
import { stadt } from '../../josan/__tests__/_stadt.js'
import { werkNeu } from '../../josan/__tests__/_werk.js'
import { wegUebernehmen } from '../wegUebernehmen.js'
import { wahlLesen } from '../../geste/vertrag.js'

const fallVon = (b, id) => ({ id, ti: (b.D2 && (b.D2.f || []).find((f) => f.id === id) || {}).ti || 'Ein Fall' })
describe('le meilleur Weg devient le message de la feuille', () => {
  it('chaque cas que le moteur sait jouer : le message se lit, mêmes Schichten et mêmes personnes que le Weg', async () => {
    const b = stadt(), w = werkNeu(); let n = 0
    for (const id of Object.keys(b.kern.faelle)) {
      const r = await w.frage(b, { art: 'fall', id }), o = (r.opt || [])[0]; if (!o) continue
      const g = wegUebernehmen(fallVon(b, id), o, b, { ruf: 'r1' }); if (!g) continue
      n++; const l = wahlLesen(g); expect([id, l.ok]).toEqual([id, true])
      expect(l.wahl.fall).toBe(id); expect(l.wahl.offen.length).toBe(g.offen.length)
      const soll = o.wahl.flatMap((s) => s.bes.filter((q) => q.p >= 0).map((q) => `${s.id}|${b.D1.ma[q.p].n}|${q.fn}`))
      expect(l.wahl.schichten.flatMap((s) => s.personen.map((p) => `${s.id}|${p.name}|${p.funktion}`))).toEqual(soll)
      expect(g.offen.some((x) => /Verfügbarkeit|Im Wochenplan eintragen/.test(x.text))).toBe(false)
    }
    expect(n).toBeGreaterThanOrEqual(4)
  }, 60000)
  const B = () => ({ D1: { ma: [{ n: 'Ida Beispiel' }, { n: 'Marco Muster' }], o: [{ n: 'MU-ST 1' }] }, kern: { jetzt: 29967000, p: [0, 1], faelle: { x: { ev: [{ art: 'ausfall', personId: 'p000', von: '2026-12-24', bis: '2026-12-25' }] } } } })
  const S = (m = {}) => ({ id: '21.12-27.12.26|1|3', bn: 'Musterbau', von: 100, beginn: 100, bes: [{ p: 1, fn: '100 SI', gr: ['für 100 zulässig, noch zu bestätigen: Nachweis für 100 noch nicht geprüft; Verfügbarkeit nicht erklärt'], uk: { art: 'suchen', text: 'Bett suchen' }, fahrt: { art: 'nicht_gelesen' } }], ...m })
  it('qui manque, le véhicule et ce qui reste ouvert partent avec', () => {
    const g = wegUebernehmen({ id: 'x', ti: 'Fall X' }, { p: [1], f: [0], wahl: [S({ fz: { art: 'wechsel', f: 0, fahrer: 1 } })], hand: [{ profil: 'fuhrpark', text: 'Fahrzeug übergeben' }, { profil: 'einsatzleiter', text: 'Im Wochenplan eintragen: x' }] }, B())
    expect(g.faelltAus).toEqual([{ name: 'Ida Beispiel', von: '2026-12-24', bis: '2026-12-25' }]); expect(g.schichten[0].fahrzeug).toEqual({ name: 'MU-ST 1', fahrer: 'Marco Muster' })
    expect(g.offen.map((x) => x.profil)).toEqual(['verwaltung', 'unterkunft', 'fahrgemeinschaft', 'fuhrpark'])
  })
  it('un seul véhicule : la feuille le porte aussi', () => { const g = wegUebernehmen({ id: 'x' }, { p: [], f: [0], wahl: [S({ bes: [], fz: { art: 'wechsel', f: 0, fahrer: 1 } })] }, B()); expect(g.schichten).toHaveLength(1); expect(wahlLesen(g).ok).toBe(true) })
  it('nom non lu, nom double, Schicht sans adresse, rien à faire : pas de bouton', () => {
    const o = (s) => ({ p: [], f: [], wahl: [s] }), d = B(); d.D1.ma.push({ n: 'Marco Muster' })
    expect(wegUebernehmen({ id: 'x' }, o(S({ bes: [{ p: 9, fn: 'a' }] })), B())).toBe(null); expect(wegUebernehmen({ id: 'x' }, o(S()), d)).toBe(null)
    expect(wegUebernehmen({ id: 'x' }, o(S({ id: 'w|0|2' })), B())).toBe(null); expect(wegUebernehmen({ id: 'x' }, o(S({ bes: [] })), B())).toBe(null); expect(wegUebernehmen({ id: 'x' }, null, B())).toBe(null)
  })
})
