// Was wird gefragt? Phrases INVENTÉES. Ce qui n'est pas pour le jumeau rend null : Josan répond comme hier.
import { describe, it, expect } from 'vitest'
import { frageLesen, tagAus, andereWoche, finde, imSatz, flach } from '../frage.js'

describe('la phrase', () => {
  it('« Was brennt heute? »', () => { for (const t of ['Was brennt heute?', 'was brennt', 'Wo brennt es gerade?', 'Was ist heute dringend?', 'Was blockiert uns?', 'Was blockiert uns heute?', 'Was hält uns gerade auf?', 'Woran hängt es?']) expect([t, frageLesen(t)]).toEqual([t, { art: 'brennt' }]); expect(frageLesen('Was blockiert die Rechnung?')).toBe(null); expect(frageLesen('Was blockiert den Monatsabschluss?')).toBe(null) })
  it('« Wer kann einspringen? »', () => { for (const t of ['Wer kann einspringen?', 'Wer kann am Freitag in Musterstadt einspringen?', 'Wer springt ein?', 'Gibt es Ersatz?']) expect([t, (frageLesen(t) || {}).art]).toEqual([t, 'einspringen']) })
  it('« Wer kann … übernehmen? » : un poste, un lieu ou un jour doit être dit', () => {
    expect(frageLesen('Wer kann am 23.12.2026 die 325 BÜP in Testdorf BÜ übernehmen?')).toMatchObject({ art: 'einspringen', nurOffen: true })
    for (const t of ['Wer kann diese Aufgabe heute übernehmen?', 'Wer übernimmt die Kosten?', 'Wer kann übernehmen?']) expect([t, frageLesen(t)]).toEqual([t, null])
    for (const t of ['Was ist heute meins?', 'Was ist meins?']) expect([t, frageLesen(t)]).toEqual([t, { art: 'liegt' }])
  })
  it('un nombre de personnes ou d’articles : jamais la pièce de la ville, l’app répond', () => {
    for (const t of ['Wer ist heute abwesend?', 'Wer ist diese Woche abwesend?', 'Wie viele Personen sind heute untergebracht?', 'Wer braucht ein Bett?', 'Was muss nachbestellt werden?', 'Welche Fahrzeuge sind in der Werkstatt?', 'Welche Schichten sind noch nicht bestätigt?', 'Wie viel Material ist im Lager?']) expect([t, frageLesen(t)]).toEqual([t, null])
  })
  it('« Was passiert, wenn … ausfällt? » garde seulement qui ou quoi', () => {
    expect(frageLesen('Was passiert, wenn Mia Beispiel morgen ausfällt?')).toEqual({ art: 'wenn', wer: 'mia beispiel' }); expect(frageLesen('Wenn das Fahrzeug XX-YZ 12 kaputt geht?')).toEqual({ art: 'wenn', wer: 'xx yz 12' })
    expect(frageLesen('Was passiert, wenn Mia Beispiel am 24.12. ausfällt?')).toEqual({ art: 'wenn', wer: 'mia beispiel' })
    expect(frageLesen('Was ist, wenn Kollegin Beispiel krank ist?')).toEqual({ art: 'wenn', wer: 'beispiel' })
  })
  it('un profil de bureau, une question personnelle, un autre temps, la paie : hier', () => {
    for (const t of ['', 'Was passiert, wenn die Einsatzleitung ausfällt?', 'Was passiert, wenn es regnet?', 'Wer arbeitet morgen?', 'Wie viele Schichten hatte ich letzte Woche?', 'Welche Schichten sind nächste Woche unbesetzt?', 'Wie hoch ist der Lohn?', 'Welche Scheine laufen bei Mia Beispiel ab?', 'Plane Musterstadt am Montag']) expect([t, frageLesen(t)]).toEqual([t, null])
  })
})
describe('le jour, le nom', () => {
  it('jour de la semaine, date, « morgen » ; fin décembre, le 2.1. est de l’année qui vient', () => {
    const h = '2026-12-22'   // un mardi
    expect([['am Freitag', '2026-12-25'], ['heute', h], ['morgen', '2026-12-23'], ['übermorgen', '2026-12-24'], ['am Dienstag', h], ['am Montag', '2026-12-28'], ['am 24.12.', '2026-12-24'], ['am 2.1.', '2027-01-02'], ['am 31.2.2026', null], ['irgendwann', null]].filter(([t, x]) => tagAus(t, h) !== x)).toEqual([])
    expect([andereWoche('nächste Woche'), andereWoche('in KW 3'), andereWoche('am Freitag')]).toEqual([true, true, false])
  })
  it('un nom entier, un bout de nom, plusieurs, aucun : jamais deviné', () => {
    const n = ['Mia Beispiel', 'Mia Muster', 'Tom Weiß']; expect(finde('Mia Beispiel', n)).toEqual({ i: 0 }); expect(finde('beispiel', n)).toEqual({ i: 0 }); expect(finde('mia', n)).toEqual({ mehrere: [0, 1] }); expect(finde('weiss', n)).toEqual({ i: 2 }); expect(finde('Lena', n)).toBe(null); expect(finde('', n)).toBe(null)
    expect(imSatz('Wer kann in Muster Nord einspringen?', ['Muster', 'Muster Nord'])).toBe(1); expect(imSatz('Wer kann in Musterland einspringen?', ['Muster'])).toBe(-1); expect(flach('Süd-West, 7:00')).toBe('sud west 7 00')
  })
})
