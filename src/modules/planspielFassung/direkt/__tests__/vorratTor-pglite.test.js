// C2-VITESSE-SERVEUR (23.12.2026) — vorratTor.js sagt dasselbe wie der Server: ohne diesen Schlüssel 55000, mit allen nicht. PGlite, alle Migrationen, erfundene Daten.
import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { weltAufbauen, als } from '../../../../__tests__/m2-s-droits/_welt.js'
import { RUFE } from '../arbeiter/vorrat.gen.js'
import { einsetzen } from '../arbeiter/vorratDatum.js'
import { TOR, nurOffene } from '../arbeiter/vorratTor.js'
const rufe = new Map(); for (const [, p, b] of RUFE) { const m = /\/rpc\/([a-z0-9_]+)$/.exec(p); if (m && !rufe.has(m[1])) rufe.set(m[1], JSON.parse(einsetzen(b, '2026-12-23', 'chefin') || '{}')) }
let W; const karte = (k) => W.query("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(k.map((x) => [x, 'an'])))])
/** Der Fehlercode dieser Frage unter diesen Schlüsseln ; '' : keiner. */
const ruf = async (name) => { const a = rufe.get(name), n = Object.keys(a); try { await als(W, 'chefin', () => W.query(`select public.${name}(${n.map((k, i) => `${k} => $${i + 1}`).join(', ')})`, n.map((k) => a[k]))); return '' } catch (e) { return String(e.code || e) } }
beforeAll(async () => { W = await weltAufbauen(); await W.query("insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing") }, 900000)
afterAll(async () => { if (W) await W.close() })
describe('was vorab geht, darf nicht an einem ausgeschalteten Schlüssel scheitern', () => {
  it('ohne Schlüssel: genau die Funktionen der Liste sagen 55000', async () => {
    await karte([]); const zu = []; for (const n of rufe.keys()) if ((await ruf(n)) === '55000') zu.push(n)
    expect(zu.sort()).toEqual(Object.keys(TOR).sort())
  }, 300000)
  it('mit allen ihren Schlüsseln antwortet sie ; fehlt einer, sagt sie 55000', async () => {
    const alle = [...new Set(Object.values(TOR).flat())]
    for (const [n, k] of Object.entries(TOR)) { await karte(alle); expect(await ruf(n), n).not.toBe('55000'); for (const x of k) { await karte(alle.filter((y) => y !== x)); expect(await ruf(n), `${n} ohne ${x}`).toBe('55000') } }
  }, 600000)
  it('nur die verschlossenen fallen weg', () => {
    const start = 'perf:start_lesen_1223', kopf = RUFE.filter(([, p]) => p.endsWith('/dokumente_koepfe_stand_seit')).length;   // 24.12 (Z1) : clé AN, die ganze Liste der Köpfe geht nicht mehr voraus
    const an = (k) => k !== 'zwilling:q6_konzept_1213' && k !== start, l = nurOffene(RUFE, an); expect(RUFE.length - l.length).toBe(3); expect(kopf).toBe(1); expect(nurOffene(RUFE, (k) => k !== 'zwilling:q6_konzept_1213').length).toBe(l.length - kopf); expect(l.some(([, p]) => /ersatz_offene|kette_woche_spanne|vorausblick_fakten/.test(p))).toBe(false); expect(nurOffene(RUFE, (k) => k !== start)).toEqual(RUFE); expect(RUFE.some(([, p]) => /frist_wirkung|regler_ziel/.test(p))).toBe(false)
  })
})
