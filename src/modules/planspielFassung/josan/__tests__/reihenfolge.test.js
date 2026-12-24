// « Das brennt » : la première phrase de Wily est le premier cas de la page. L'ordre de la page est joué tel qu'elle est servie (public/planspiel-fassung/direkt-*.js, KLAR et UEBER). Monde INVENTÉ.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'
import { berlinMinuten, berlinTeile } from '../../../v2/kern/zeit.js'
import { faelleVon, siehtGanzes } from '../stadt.js'
import { antwortAus } from '../antwort.js'
import { stadt } from './_stadt.js'

const plusTage = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10)
const dir = path.resolve('public/planspiel-fassung'), SEITE = fs.readdirSync(dir).filter((n) => /^direkt-.*\.js$/.test(n)).map((n) => fs.readFileSync(path.join(dir, n), 'utf8')).find((x) => x.includes('const UEBER = (() => {'))
const stueck = (n) => { const a = SEITE.indexOf(`const ${n} = (() => {`); return SEITE.slice(a, SEITE.indexOf('\n})();', a) + 6) }
function seite(b, k) {
  const FALL = b.D2.f.map((x) => ({ id: x.id, z: x.z, st: x.st, bis: x.bis || 'ohne Frist', werc: x.wer, p: (x.p || []).join(' '), f: x }))
  const c = { ZUSATZ: { kern: b.kern }, OBJ: b.D1.o, FALL, KERN: { berlinMinuten, berlinTeile, plusTage, tagVon: (m) => berlinTeile(m).tag }, BS: [], HAUS: {}, S: { profil: k }, REST: {}, C: {}, ACT: {}, document: { addEventListener() {} }, addEventListener() {}, komma: (v) => v.toLocaleString('de-DE'), und: (l) => l.join(' und '), zahl: (n, x, y) => `${n} ${n === 1 ? x : y}`, UNGELESEN: new Set(), console }
  vm.createContext(c); vm.runInContext(`${stueck('KLAR')}\n${stueck('UEBER')}\nthis.K = KLAR; this.U = UEBER`, c)
  // la liste de la page (teile/a2-szene.js#faelleVon), puis ses blocs (ueberblick.js#faelleT) : les siens d'abord, sauf la direction
  const ganz = c.K.leitung(k), l = FALL.filter((f) => f.id !== 'lohn-aussen' && (ganz || f.p.split(' ').includes(k))).sort((x, y) => (ganz ? 0 : (y.werc === k) - (x.werc === k)) || c.K.nach(x, y))
  return { ganz, ids: (ganz ? c.U.ordne(l) : [...c.U.ordne(l.filter((f) => f.werc === k)), ...c.U.ordne(l.filter((f) => f.werc !== k))]).map((q) => q.f.id) }
}
const B0 = stadt(), ohneRechnung = async () => ({ gelesen: false, grund: 'im Test nicht gerechnet' })

describe('Wily et « Das brennt » : la même liste, le même ordre', () => {
  for (const k of ['gf', 'ad', 'el', 'fp', 'uk', 'vw', 'ln']) it(k, () => {
    const s = seite(B0, k); expect(s.ganz).toBe(siehtGanzes(k)); expect(s.ids.length).toBeGreaterThan(0); expect(faelleVon({ ...B0, k }).map((f) => f.id)).toEqual(s.ids)
  })
  it('avec le jugement de l’app (`lage`) : le même ordre aussi', () => {
    const b = structuredClone(B0); b.D2.f.forEach((f, i) => { if (i % 3) f.lage = { dringend: 1 + (i * 7) % 4, ...(i % 2 ? { bisUm: `${b.kern.heute}T${String(6 + (i % 12)).padStart(2, '0')}:00` } : {}), zahl: { std: (i * 13) % 40, schichten: i % 2 } } })
    for (const k of ['gf', 'el', 'fp']) expect([k, faelleVon({ ...b, k }).map((f) => f.id)]).toEqual([k, seite(b, k).ids])
  })
  it('vu en production : une Zusage qui attend ne passe pas devant la Baustelle sans personne aujourd’hui ; première phrase de Wily = premier cas de la page', async () => {
    const [j, m, t] = B0.kern.heute.split('-'), T = `${t}.${m}.${j}`, wt = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(B0.kern.heute + 'T12:00:00Z').getUTCDay()], leer = { x: '', st: null, stt: '', bis: '', wer: 'el', z: 'w', b: -1, ob: [], bed: [], fo: [], opt: [], oo: ['kein Weg'], lt: [], p: ['gf', 'el'] }
    const zusage = { ...leer, id: 'zusage-woche', ti: '21 Schichten warten auf eine Zusage', z: 'x', st: 300, bis: `${T}, 23:00` }, niemand = { ...leer, id: 'niemand-probe', ti: 'Probestadt: ab heute niemand eingeteilt', fo: [['el', `Probestadt, ${wt} ${T}, 22:00–06:00 Uhr: fällt aus`, 15, 'x', 'einsatzleitung', -1]] }
    const b = { ...B0, D2: { ...B0.D2, f: [zusage, niemand] } }; expect(seite(b, 'gf').ids[0]).toBe('niemand-probe')
    const r = await antwortAus({ art: 'brennt' }, b, ohneRechnung, { heute: b.kern.heute }); expect(r.saetze[0].text).toMatch(/Zuerst: Probestadt: ab heute niemand eingeteilt\.$/); expect(r.gesten[0].ziel.fall).toBe('niemand-probe')
  })
  it('la première phrase nomme le premier cas de la page, pour chaque profil', async () => {
    for (const k of ['gf', 'el', 'fp']) { const b = { ...B0, k }, r = await antwortAus({ art: 'brennt' }, b, ohneRechnung, { heute: b.kern.heute }), f = b.D2.f.find((x) => x.id === seite(B0, k).ids[0]); expect([k, r.saetze[0].text.includes(`Zuerst: ${f.ti.replace(/[.\s]+$/, '')}`), r.gesten[0].ziel.fall]).toEqual([k, true, f.id]) }
  })
})
