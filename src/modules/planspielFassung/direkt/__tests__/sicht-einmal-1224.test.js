// SRV2-SCHNELL (24.12.2026) — la question des droits (planspiel_lese_sicht_1223) part UNE fois par ouverture : la liste envoyée d'avance (arbeiter/vorrat.gen.js) est
//  mot pour mot celle que le moteur demande ensuite. Mesuré en production : deux demandes de 4,1 s, parce que onze clés de la paie manquaient dans la liste d'avance.
//  Un Teil a une source de plus ? VORRAT_SICHT=schreiben npx vitest run src/modules/planspielFassung/direkt/__tests__/sicht-einmal-1224.test.js
import fs from 'node:fs'
import { it, expect } from 'vitest'
import { alleTeile } from '../lauf.js'
import { bedarf, sichtLesen, SICHT_RPC } from '../rechte.js'
import { RUFE } from '../arbeiter/vorrat.gen.js'
import { vorratNeu } from '../arbeiter/vorrat.js'

const VORAB = RUFE.filter((r) => r[1].endsWith('/' + SICHT_RPC)), DATEI = 'src/modules/planspielFassung/direkt/arbeiter/vorrat.gen.js'
it('la liste d’avance est celle du moteur', async () => {
  const b = bedarf((await alleTeile()).teile), soll = JSON.stringify({ p_tabellen: b.tabellen, p_schluessel: b.schluessel })
  if (process.env.VORRAT_SICHT === 'schreiben') { const t = fs.readFileSync(DATEI, 'utf8'); fs.writeFileSync(DATEI, t.split('\n').map((z) => (z.includes(`/rpc/${SICHT_RPC}"`) ? ` ["POST","/rest/v1/rpc/${SICHT_RPC}",${JSON.stringify(soll)},""]${z.endsWith(',') ? ',' : ''}` : z)).join('\n')); return }
  expect(VORAB).toHaveLength(1); expect(JSON.parse(VORAB[0][2])).toEqual(JSON.parse(soll)); expect(VORAB[0][2]).toBe(soll)
}, 60000)
it('demandée d’avance puis par le moteur : une seule demande au serveur', async () => {
  const { createClient } = await import('@supabase/supabase-js'), rufe = []
  const V = vorratNeu({ hole: async (u, i) => { rufe.push([u, i.body]); return new Response('{"tabellen":{"schichten":"offen"},"schluessel":{}}', { status: 200, headers: { 'content-type': 'application/json' } }) } })
  const sb = createClient('https://x.supabase.co', 'k', { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: V.fetch } })
  const vor = V.vorholen({ rufe: VORAB, heute: '2026-12-24', profil: 'chefin', schicken: (p, i) => sb.rest.fetch('https://x.supabase.co' + p, i) })
  V.beginn(); const s = await sichtLesen(sb, 'chefin', bedarf((await alleTeile()).teile)); await vor; V.ende()
  expect(s.geprueft).toBe(true); expect(s.sicht.schichten).toBe('offen'); expect(rufe.filter(([u]) => u.endsWith(SICHT_RPC))).toHaveLength(1)
}, 60000)
