// C2-NICHT-GELESEN : une pièce vide dit ce qui n'y est pas, ce qui vient ensuite (si l'app le sait) et ce qui la remplit.
import { describe, expect, it } from 'vitest'
import { KOMMT, leerSatz } from '../form/leerGrund.js'
import { LEER } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/_leer.js'
import { RAEUME } from '../../../planspiel1215/lesen/innen/modell1222/domaenen/_raeume.js'
const alle = Object.entries(KOMMT).flatMap(([h, R]) => Object.entries(R).map(([r, t]) => [h, r, t]))

describe('leere Räume', () => {
  it('jeder Raum, den die App leer nennen kann, hat seine Erklärung', () => {
    for (const [h, R] of Object.entries(LEER)) for (const r of Object.keys(R)) expect(KOMMT[h][r], `${h}/${r}`).toBeTruthy()
    for (const [plan, h] of Object.entries({ wochenplan: 'wochenplan', baustellen: 'baustelle', baustelle: 'bs', berichte: 'berichte', mitarbeiter: 'mitarbeiter', mitarbeiterEine: 'ma', sakra: 'sakra', projekte: 'projekte' })) for (const r of RAEUME[plan]) expect(KOMMT[h][r.id], `${h}/${r.id}`).toBeTruthy()
  })
  it('kein Satz ist halb, lang oder in der Sprache der Technik', () => {
    for (const [h, r, t] of alle) { const x = leerSatz(h, r, ''); expect(t, `${h}/${r}`).toMatch(/^[A-ZÄÖÜ].*\.$/); expect(x.length, x).toBeLessThan(300); expect(x).not.toMatch(/undefined|null|Kachel|Status|synchron|Datensatz|Modul|Schalter|hält hier|—/i) }
  })
  it('die Antwort der App bleibt ; nur eine nichtssagende wird ersetzt', () => {
    expect(leerSatz('qm', 'massnahme', 'Keine Maßnahme läuft.')).toBe('Keine Maßnahme läuft. Hierher kommt eine Abweichung, sobald ihre Maßnahme festgelegt ist.')
    expect(leerSatz('wochenplan', 'bedarf', 'Gerade hält hier keine Schicht.')).toBe('Keine Schicht wartet hier auf ihre Uhrzeit. Hierher kommt eine Schicht, solange ihre Uhrzeit fehlt. Eintragen im Bildschirm Wochenplan.')
    expect(leerSatz('wochenplan', 'bedarf', 'In der KW 53 ist keine Schicht geplant.')).toMatch(/^In der KW 53 ist keine Schicht geplant\. /)
    expect(leerSatz('kraftstoff', 'fertig', '')).toMatch(/^Diese Woche ist noch keine Anfrage abgeschlossen\. /)
    expect(leerSatz('qm', 'bewertet', '')).toMatch(/^Gerade liegt hier nichts\. Hierher kommt /)
  })
  it('« nicht gelesen » wird nie zu « leer », und ein fehlendes Recht bleibt ein fehlendes Recht', () => {
    const x = leerSatz('administrator', 'ohne_zugang', 'Konten: nicht gelesen.'); expect(x).toMatch(/^Konten: nicht gelesen\. Das heißt nicht/); expect(x).not.toMatch(/Hierher kommt|Verglichen/)
    expect(leerSatz('material', 'lager', 'Lager: für dein Profil nicht sichtbar. Im Lager: nichts bereit.')).toBe('Lager: für dein Profil nicht sichtbar. Im Lager: nichts bereit.')
    expect(leerSatz('antraege', 'gestellt', 'Nichts für dich.')).toBe('Nichts für dich.')
  })
  it('das Nächste kommt aus der App, mit seinem Tag, nie aus der Vergangenheit', () => {
    const schichten = [['B', 'Freitag, 25.12.2026'], ['A', 'Donnerstag, 24.12.2026'], ['C', 'Donnerstag, 24.12.2026'], ['H', 'Mittwoch, 23.12.2026']].map(([name, unter]) => ({ name, unter }))
    expect(leerSatz('mitarbeiter', 'einsatz', 'Gerade hält hier niemand.', { schichten, heute: '2026-12-23' })).toBe('Für heute ist hier niemand eingetragen. Als Nächstes: A am 24.12.2026 (und 1 weitere am selben Tag). Hierher kommt, wer heute arbeitet und bei wem nichts anderes offen ist.')
    const objekte = [{ stufe: 'bald', name: 'Schein X', frist: '2027-01-01' }, { stufe: 'gueltig', name: 'Schein Y', grund: 'Gültig bis 05.05.2027' }, { stufe: 'abgelaufen', name: 'Z', frist: '2026-12-24' }]
    expect(leerSatz('verwaltung', 'woche', 'Hier läuft in dieser Woche nichts ab.', { objekte, heute: '2026-12-23' })).toContain('Als Nächstes: Schein X am 01.01.2027.')
    expect(leerSatz('verwaltung', 'bald', 'x', { objekte, heute: '2026-12-23' })).toContain('Als Nächstes: Schein Y am 05.05.2027.')
    expect(leerSatz('verwaltung', 'woche', 'x', { objekte, heute: '2027-02-01' })).not.toContain('Als Nächstes')
  })
})
