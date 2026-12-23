// « In Gefahr » : Josan et la ville comptent la MÊME liste. La fonction de la ville est jouée telle qu'elle est servie (public/planspiel-fassung/direkt-*.js#KLAR). Monde INVENTÉ.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'
import { berlinMinuten, berlinTeile } from '../../../v2/kern/zeit.js'
import { gefahrVon, gefahrZahl, summe, bisTag, fkt } from '../gefahr.js'
import { faelleVon, siehtGanzes } from '../stadt.js'
import { stadt } from './_stadt.js'
import { zahlenKarte } from '../../../assistent/antwortPremium/zahlen.js'
import { antwortAus } from '../antwort.js'
import { frageLesen } from '../frage.js'

const HEUTE = '2026-12-23', plusTage = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const O = (n, tag, z, von, bis, p, h, g = '') => ({ a: 'schicht', n, z, g, f: tag, q: [`${von}–${bis} Uhr, zwei Leute, verlangt: ${p} Personen, ${h} Std. je Person`] })
const o = [
  O('Musterbau', '22.12.2026', 'x', '07:00', '15:00', 2, '7,5', 'Niemand eingeteilt.'),            // vorbei
  O('Musterbau', '23.12.2026', 'x', '07:00', '15:00', 2, '7,5', '1 × 150 SA nicht besetzt'),        // läuft
  O('Musterbau', '24.12.2026', 'x', '07:00', '15:00', 2, '7,5', '1 × 150 SA nicht besetzt'),
  O('Beispielheim', '23.12.2026', 'w', '22:00', '06:00', 3, '7,5'),                                // nur ein Fall kostet sie, über Mitternacht
  O('Beispielheim', '25.12.2026', 'ok', '07:00', '15:00', 2, '7,5'),
]
const f = (id, fo, mehr = {}) => ({ id, ti: id, x: '', st: null, stt: '', z: 'x', b: -1, fo, pn: [], ob: [], ...mehr })
const FAELLE = [
  f('pflicht-a', [['el', 'Beispielheim, Mi 23.12.2026, 22:00–06:00 Uhr: fällt aus', 22.5, 'x', 'einsatzleitung', 3]]),
  f('posten-b', [['el', 'Musterbau, Do 24.12.2026, 07:00–15:00 Uhr: Team nicht vollständig', 15, 'w', 'einsatzleitung', 2]], { ti: 'Musterbau: eine 150 SA fehlt' }),
  f('fahrzeug-bedarf-c', [['fp', 'Beispielheim, Fr 25.12.2026, 07:00–15:00 Uhr', 15, 'w', 'fuhrpark', 4]]),                 // kostet keine Schicht
]
const welt = (mehr = {}) => ({ D1: { o, ma: [], h: {} }, D2: { f: FAELLE }, kern: { heute: HEUTE, jetzt: berlinMinuten(HEUTE, '10:00'), eo: Object.fromEntries(o.map((_, i) => ['w|0|' + i, i])), welt: { engagements: [] } }, ...mehr })
const stadtKlar = (b) => {
  const dir = path.resolve('public/planspiel-fassung'), t = fs.readdirSync(dir).filter((n) => /^direkt-.*\.js$/.test(n)).map((n) => fs.readFileSync(path.join(dir, n), 'utf8')).find((x) => x.includes('const KLAR = (() => {')), a = t.indexOf('const KLAR = (() => {'), e = t.indexOf('\n})();', a) + 6
  const c = { ZUSATZ: { kern: b.kern }, OBJ: b.D1.o, FALL: b.D2.f.map((x) => ({ id: x.id, z: x.z, wer: x.wer, f: x })), KERN: { berlinMinuten, berlinTeile, plusTage }, BS: [], komma: (v) => v.toLocaleString('de-DE'), und: (l) => l.join(' und '), zahl: (n, x, y) => `${n} ${n === 1 ? x : y}`, UNGELESEN: new Set() }
  vm.createContext(c); vm.runInContext(t.slice(a, e) + '\nthis.K = KLAR', c); return c.K
}

const B0 = stadt()
describe('l’ordre des cas : celui de la page servie', () => {
  for (const k of ['gf', 'ad', 'el', 'fp', 'uk']) it(k, () => {
    const K = stadtKlar(B0), ganz = K.leitung(k), page = B0.D2.f.map((x) => ({ id: x.id, z: x.z, f: x })).filter((f) => f.id !== 'lohn-aussen' && (ganz || f.f.p.includes(k))).sort((a, b) => (ganz ? 0 : (b.f.wer === k) - (a.f.wer === k)) || K.nach(a, b))
    expect(ganz).toBe(siehtGanzes(k)); expect(faelleVon({ ...B0, k }).map((f) => f.id)).toEqual(page.map((f) => f.id))
  })
})

describe('Stunden in Gefahr: un seul calcul', () => {
  it('même liste et même somme que la page servie', () => {
    const b = welt(), K = stadtKlar(b), ville = K.gefahr(), l = gefahrVon(b)
    expect(l.map((s) => [s.bn, s.d, s.von, s.bis, s.std])).toEqual(ville.map((s) => [s.bn, s.d, s.von, s.bis, s.std]))
    expect(summe(l)).toBe(K.summe(ville)); expect(summe(l)).toBe(52.5)   // 15 läuft + 15 morgen + 22,5 heute Nacht ; gestern ne compte plus
  })
  it('la phrase dit la période, le nombre de Schichten et la cause ; une cause = une ligne', async () => {
    const r = await antwortAus(frageLesen('Wie viele Stunden sind in Gefahr?'), welt(), null, { heute: HEUTE }), t = r.saetze.map((s) => s.text)
    expect(t[0]).toBe('In Gefahr, ab jetzt bis Sonntag, 27.12.2026: 52,5 Std. Arbeit, 3 Schichten.'); expect(zahlenKarte(t[0])).toMatchObject({ titel: 'In Gefahr, ab jetzt bis Sonntag, 27.12.2026', zahlen: [{ wert: '52,5 Std.' }, { wert: '3' }], rest: '' })
    const k = r.saetze.filter((s) => s.karte && s.block === 'fakten').map((s) => s.karte); expect(r.saetze.filter((s) => s.block === 'was_jetzt').map((s) => s.karte.name)).toEqual(['Wenn niemand etwas tut', 'Nächster Schritt'])
    expect(k).toEqual([
      { name: 'Musterbau', pastille: '30 Std.', zeile: '1 × Sakra nicht besetzt\n2 Schichten: heute, 07:00–15:00 Uhr · morgen, 07:00–15:00 Uhr.' },
      { name: 'Beispielheim', pastille: '22,5 Std.', zeile: 'Ein gültiger Nachweis fehlt\nheute, 22:00–06:00 Uhr.' }])
    expect(t.join(' ')).toMatch(/Stunden des ganzen Teams.*vorbei ist, zählt nicht mit/)
  })
  it('une semaine = lundi à dimanche : la Schicht du lundi suivant, nommée par un cas, est dite à part ; la nuit du dimanche compte', () => {
    const b = welt(); b.D2 = { f: [...FAELLE, f('tuev-d', [['el', 'Fernbau, So 27.12.2026, 22:00–06:00 Uhr: fällt aus', 7.5, 'x', 'einsatzleitung', -1], ['el', 'Fernbau, Mo 28.12.2026, 07:00–15:00 Uhr: fällt aus', 22.5, 'x', 'einsatzleitung', -1]])] }
    const g = gefahrZahl(b); expect(g.satz).toBe('In Gefahr, ab jetzt bis Sonntag, 27.12.2026: 60 Std. Arbeit, 4 Schichten.'); expect(g.regel).toContain('Nicht mitgezählt, weil erst nächste Woche: 1 Schicht mit 22,5 Std.'); expect(JSON.stringify(g.karten)).not.toContain('28.12.')
  })
  it('« Welche Schichten sind in Gefahr? » a la même réponse', () => expect(frageLesen('Welche Schichten sind diese Woche in Gefahr?')).toEqual({ art: 'zahl', id: 'stunden_gefahr' }))
  it('les cas manquent : « Mindestens » ; ni plan ni heures : nicht gelesen, jamais 0', () => {
    expect(gefahrZahl(welt({ D2: null })).satz).toMatch(/^Mindestens in Gefahr, .*: 30 Std\. /)
    expect(gefahrZahl({ D1: null }).zahl).toBe(null)
    const b = welt(); expect(gefahrZahl({ ...b, D1: { o: o.map(({ q, ...x }) => x) } }).zahl).toBe(null)
  })
  it('rien en danger : une phrase, avec la période', () => expect(gefahrZahl(welt({ D1: { o: [o[4]] }, D2: { f: [] }, kern: { ...welt().kern, eo: { a: 0 } } })).satz).toBe('Von jetzt bis Sonntag, 27.12.2026 ist keine Stunde in Gefahr.'))
  it('une durée manque : pas de somme trop petite', () => {
    const b = welt(); b.D1.o = o.map((x, i) => (i === 2 ? { ...x, q: ['07:00–15:00 Uhr'] } : x)); b.D2 = { f: [] }
    const r = gefahrZahl(b); expect(r.satz).toMatch(/Wie viele Stunden das sind, ist nicht gelesen/); expect(r.zahl).toBe(2)
  })
  it('un dimanche : la semaine finit aujourd’hui ; les codes deviennent des mots', () => { expect(bisTag('2026-12-27')).toBe('Sonntag, 27.12.2026'); expect(fkt('275 MO LF Monteur / Lokführer fehlt')).toBe('Monteur / Lokführer fehlt') })
})
