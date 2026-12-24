// C2-KONZEPT-RECHTE (23.12.2026) : eine Quelle, die ein Haus nicht liest — kein Recht oder Panne? DONNÉES INVENTÉES, Regeln der App.
import { describe, it, expect } from 'vitest'
import { verdecktLesen, verdecktNeu, trennen } from '../rechteHaus.js'
const fuer = async (p, ...l) => l.filter(await verdecktLesen(p))
describe('rechteHaus', () => {
  it('die Dokumente der Mitarbeiter: bei Einsatzleitung und Teamleiter fehlt das Recht, bei der Verwaltung wäre es eine Panne', async () => {
    const t = 'Dokumente der Mitarbeiter'; for (const p of ['einsatzleiter', 'teamleiter']) expect(await fuer(p, t), p).toEqual([t]); for (const p of ['verwaltung', 'qm', 'chefin', 'master']) expect(await fuer(p, t), p).toEqual([])
  })
  it('Nachweise nach der Kategorie des Datencenters, Rechnungen nach dem Schirm, der Motor nur für die Leitung', async () => {
    expect(await fuer('qm', 'Nachweise der Mitarbeiter', 'Audit-Mappen')).toEqual(['Nachweise der Mitarbeiter']); expect(await fuer('verwaltung', 'Nachweise der Mitarbeiter', 'Audit-Mappen')).toEqual(['Audit-Mappen'])
    expect(await fuer('fuhrpark', 'Rechnungsausgang', 'Häuser und Betten: nicht gelesen', 'Verlauf des Motors')).toHaveLength(3); expect(await fuer('teamleiter', 'Rechnungsausgang', 'Häuser und Betten: nicht gelesen')).toEqual([])
  })
  it('die Leitung sieht alles: was ihr fehlt, ist immer eine Panne; ein unbekanntes Wort und eine nicht geladene Regel auch', async () => {
    expect(await fuer('chefin', 'Letzter Durchgang des Motors', 'Zurückgezogene Erinnerungen')).toEqual([]); expect(await fuer('fuhrpark', 'Etwas Neues', 'Wochenplan', 'Postfach deiner Abteilung')).toEqual([])
    expect(['Verlauf des Motors'].filter(verdecktNeu({ profil: 'qm', ansichten: null }))).toEqual([])
  })
  it('das Verbandbuch hat keinen eigenen Schirm: ohne Recht « nicht sichtbar », mit Recht eine Panne, und nur in dem Haus, das es liest', () => {
    const f = (gesperrt, profil = 'qm') => verdecktNeu({ profil, ansichten: ['abweichungen'], worte: { unfaelle: 'Unfälle', schulungen: 'Schulungen' }, schirme: { unfaelle: null }, quellen: { qm: ['unfaelle', 'schulungen'], finanzen: [] }, gesperrt })
    expect(f(['unfaelle'])('Unfälle', 'qm')).toBe(true); expect(f(['unfaelle'])('Unfälle: nicht gelesen')).toBe(true); expect(f([])('Unfälle', 'qm')).toBe(false)
    expect(f(['unfaelle'])('Unfälle', 'finanzen')).toBe(false); expect(f(['unfaelle'])('Schulungen', 'qm')).toBe(false); expect(f(['unfaelle'])('Etwas Neues')).toBe(false); expect(f(['unfaelle'], 'chefin')('Unfälle', 'qm')).toBe(false)
  })
  it('getrennt: die Panne bleibt « nicht gelesen », das Recht wird ein Satz', () => {
    expect(trennen(['A: nicht gelesen', 'B', 'C'], (t) => t !== 'C')).toEqual({ ng: ['C'], satz: 'A, B: für dein Profil nicht sichtbar.' }); expect(trennen(['C'], () => false)).toEqual({ ng: ['C'], satz: null })
  })
})
