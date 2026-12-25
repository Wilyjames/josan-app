// Z1, 24.12.2026 — le moteur de la ville ne fait descendre que le code du calcul (scripts/lib/worker-ohne-netz.mjs#warmeModule). Le vrai Worker est construit ici, sans réseau :
//  aucun morceau « chaud » n'importe un morceau d'écran, l'app de bureau n'y est plus, et le poids a un plafond. Avant : 6,1 Mo compressés ; ce jour : 3,8.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { workerOhneNetz, warmeModule, GESTE, SCHIRM_TUER, NUR_SEITE } from '../../../../../scripts/lib/worker-ohne-netz.mjs'

it('was nur hinter einer Schirm-Tür liegt, ist kalt ; ein fester Import macht warm', () => {
  const G = { a: [['b'], ['/x/Bild.jsx', 'c']], b: [[], []], c: [['d'], ['/n/node_modules/react-dom/client.js']], d: [[], []], '/x/Bild.jsx': [['stil', 'b'], []], stil: [[], []] }
  const infos = (id) => (G[id] ? { importedIds: G[id][0], dynamicallyImportedIds: G[id][1] } : null)
  expect([...warmeModule(['a'], infos)].sort()).toEqual(['a', 'b', 'c', 'd'])
  G.d[0].push('/x/Bild.jsx'); expect(warmeModule(['a'], infos).has('stil')).toBe(true)
})

describe('der gebaute Worker', () => {
  let aus, teile, vorher
  const einstieg = path.join(os.tmpdir(), `z1-motor-${process.pid}.js`)
  beforeAll(async () => {
    aus = fs.mkdtempSync(path.join(os.tmpdir(), 'z1-motor-')); vorher = process.env.NODE_ENV; process.env.NODE_ENV = 'production'
    fs.writeFileSync(einstieg, `window.W = () => new Worker(new URL(${JSON.stringify(path.resolve('src/modules/planspielFassung/direkt/arbeiter/motor.worker.js'))}, import.meta.url), { type: 'module' })`)
    const liste = { name: 'liste', generateBundle(_o, b) { const l = Object.values(b).filter((c) => c.type === 'chunk'); if (l.some((c) => /motor\.worker/.test(c.fileName))) teile = l.map((c) => ({ name: path.basename(c.fileName), importe: c.imports.map((x) => path.basename(x)), module: Object.keys(c.modules), text: c.code })) } }
    await build({ configFile: false, logLevel: 'silent', mode: 'production', root: path.resolve('.'), plugins: [react()], worker: { format: 'es', plugins: () => [workerOhneNetz(), liste] }, define: { 'import.meta.env.VITE_SUPABASE_URL': '"https://bank.supabase.co"', 'import.meta.env.VITE_SUPABASE_ANON_KEY': '"x"' }, build: { outDir: aus, emptyOutDir: true, rollupOptions: { input: einstieg } } })
  }, 180000)
  afterAll(() => { process.env.NODE_ENV = vorher; fs.rmSync(einstieg, { force: true }); if (aus) fs.rmSync(aus, { recursive: true, force: true }) })
  const warm = () => teile.filter((t) => /^motor-(teil-\d|vorab)|^motor\.worker/.test(t.name))

  it('kein warmer Teil bringt einen kalten mit', () => {
    expect(warm().length).toBeGreaterThan(3); expect(teile.some((t) => /^motor-kalt/.test(t.name))).toBe(true)
    expect(warm().flatMap((t) => t.importe.filter((x) => /^motor-(kalt|fern)/.test(x)).map((x) => `${t.name} → ${x}`))).toEqual([])
  })
  it('weder die Stile der App noch ihre Büro-Seiten noch der alte Rahmen', () => {
    const da = warm().flatMap((t) => t.module), alles = teile.flatMap((t) => t.module)
    for (const n of ['/src/styles.js', '/components/Bestaetigen.jsx', '/planspiel1215/host/PlanspielTor.jsx', '/planspiel1215/host/spaet.js', '/node_modules/pdf-lib/es/index.js']) expect(da.filter((m) => m.endsWith(n)), n).toEqual([])
    for (const n of Object.keys(NUR_SEITE)) expect(alles.filter((m) => m.endsWith('/' + n)), n).toEqual([])
    for (const n of ['/planspielFassung/direkt/lauf.js', '/planspielFassung/direkt/arbeiter/motor.js', '/zwillingNeu/kern/rechner.js', '/host/KanalOrt1221.jsx']) expect(da.some((m) => m.endsWith(n)), n).toBe(true)   // KanalOrt : le calcul y lit le Rückzug ; froid, il ferait descendre tous les écrans
  })
  it('das kleine Stück vorab steht allein, unter 100 KB', () => {
    const v = teile.filter((t) => /^motor-vorab/.test(t.name)); expect(v).toHaveLength(1); expect(v[0].importe.filter((x) => /^motor-/.test(x))).toEqual([]); expect(zlib.gzipSync(v[0].text).length).toBeLessThan(100000)
  })
  it('K7 25.12: von Excel nur, was die Rechnung nimmt ; ein kalter Schirm hat seine eigene ganze Kopie', () => {
    expect(warm().flatMap((t) => t.module).filter((m) => /xlsx\.mjs\?ganz/.test(m))).toEqual([]); expect(teile.some((t) => /^motor-(kalt|fern)/.test(t.name) && t.module.some((m) => /xlsx\.mjs\?ganz/.test(m)))).toBe(true)
    const ganz = (l) => l.filter((t) => t.text.includes('Unrecognized LOTUS BOF')).length; expect(ganz(warm())).toBe(0); expect(ganz(teile)).toBe(1)   // ein Satz, den nur das Lesen alter Dateien kennt
  })
  it('unter 4,4 MB über die Leitung', () => { expect(warm().reduce((a, t) => a + zlib.gzipSync(t.text).length, 0)).toBeLessThan(4400000) })
})
it('die Türen nennen Schirme, keine Lesung', () => { for (const x of ['/s/planspielFassung/direkt/lauf.js', '/s/modules/lohn/logic.js', '/s/data/repositories/planung.js']) expect(SCHIRM_TUER.test(x)).toBe(false) })
it('K7 25.12: was eine Geste erst bei Bedarf holt, ist kalt ; dieselbe Tür in einer Rechnung bleibt warm', () => {
  const g = '/r/src/lib/vernetzung/wirkung/neu1225.js', G = { a: [[g], []], [g]: [['fest'], ['spaet']], fest: [[], ['rechnet']], rechnet: [[], []], spaet: [[], []] }, infos = (id) => (G[id] ? { importedIds: G[id][0], dynamicallyImportedIds: G[id][1] } : null)
  expect([...warmeModule(['a'], infos)].sort()).toEqual(['a', 'fest', 'rechnet', g].sort()); expect(GESTE.test('/r/src/lib/vernetzung/lauf.js')).toBe(false)
})
