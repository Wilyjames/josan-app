import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Ein Anschluss, den niemand ruft, fällt in keinem Test seines eigenen Moduls auf: die Seite sagte „Die App hat nicht geantwortet“.
const host = readFileSync(new URL('../Host.jsx', import.meta.url), 'utf8')
describe('der Host schließt an, was die Seite ruft', () => {
  it.each([['josanAnschliessen', 'josanAb'], ['gestenAnschliessen', 'gestenAb']])('%s wird gerufen und beim Schließen gelöst', (an, ab) => {
    expect(host).toMatch(new RegExp(`const ${ab} = ${an}\\(`)); expect(host).toContain(`${ab}();`)
  })
})
