// Die Schlüssel, die die direkte Seite für sich selbst einschaltet (schalterDirekt.js) : ohne sie öffnet sich die Stadt in der Produktion nicht.
import { describe, expect, it, afterEach } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { schalterLeserSetzen } from '../../../../lib/schalterKarte.js'
import { innenModellAn } from '../../../../lib/planspielInnenModell1222.js'
import { DIREKT_IMMER, direktAn } from '../schalterDirekt.js'

const ORDNER = path.resolve(import.meta.dirname, '..')
const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.name === '__tests__' ? [] : x.isDirectory() ? dateien(path.join(d, x.name)) : /\.js$/.test(x.name) ? [path.join(d, x.name)] : []))

describe('direktAn', () => {
  afterEach(() => schalterLeserSetzen(null))
  it('leere Karte : die eigenen Schlüssel an, jeder andere aus', () => {
    schalterLeserSetzen(() => ({}))
    for (const k of DIREKT_IMMER) expect(direktAn(k)).toBe(true)
    expect(direktAn('planspiel:gibt_es_nicht')).toBe(false)
    expect(innenModellAn(direktAn)).toBe(true)
    expect(innenModellAn()).toBe(false)   // die App selbst bleibt, wie sie ist
  })
  it('ein Schlüssel der App gilt auch hier', () => {
    schalterLeserSetzen(() => ({ 'fix:probe': 'an', 'fix:probe2': 'aus' }))
    expect(direktAn('fix:probe')).toBe(true)
    expect(direktAn('fix:probe2')).toBe(false)
  })
  it('kein Schlüssel, der schreibt oder eine Regel der App ändert', () => {
    for (const k of DIREKT_IMMER) expect(k).toMatch(/^(planspiel|fix:planspiel|perf:planspiel)/)
    for (const k of ['planspiel:fassung_geste_1223', 'planspiel:fassung_einstellen_1223', 'planspiel:wenn_geld_frisch_1223']) expect(DIREKT_IMMER).not.toContain(k)
  })
  it('wer direktAn benutzt, holt es auch', () => {
    const mit = dateien(ORDNER).filter((f) => /\bdirektAn\b/.test(fs.readFileSync(f, 'utf8')) && !f.endsWith('schalterDirekt.js'))
    expect(mit.length).toBeGreaterThanOrEqual(3)   // quellen, innenLauf, innenViele
    for (const f of mit) expect(fs.readFileSync(f, 'utf8'), path.basename(f)).toMatch(/import \{[^}]*\bdirektAn\b[^}]*\} from ['"][./]+schalterDirekt\.js['"]/)
  })
})
