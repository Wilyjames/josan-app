// K1 · 23.12.2026 — chaque table qu'un Teil déclare existe : un nom faux ne dit rien, le Teil n'est simplement plus jamais refait quand elle change
// (vu : « tagesbericht_zuordnung » pour « tagesbericht_zuordnungen » dans netzv et funk). Le banc PGlite le dit aussi, mais il est hors de la suite.
import fs from 'node:fs'
import { it, expect } from 'vitest'
import { alleTeile } from '../lauf.js'
import { bedarf } from '../rechte.js'
it('toute table déclarée par un Teil est créée par une migration', async () => {
  const { teile } = await alleTeile(), O = 'supabase/migrations', da = new Set()
  for (const f of fs.readdirSync(O)) for (const m of fs.readFileSync(`${O}/${f}`, 'utf8').matchAll(/\b(?:table|view)\s+(?:if\s+not\s+exists\s+)?(?:public\.)?"?([a-z][a-z0-9_]*)/gi)) da.add(m[1].toLowerCase())
  const namen = bedarf(teile).tabellen
  expect(namen.length).toBeGreaterThan(50)
  expect(namen.filter((t) => !da.has(t)).map((t) => `${t} (${teile.filter((x) => x.tabellen?.includes(t)).map((x) => x.name)})`)).toEqual([])
}, 60000)
