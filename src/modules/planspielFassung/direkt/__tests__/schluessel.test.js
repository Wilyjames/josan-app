import { describe, it, expect } from 'vitest'
import { alleTeile, trifft } from '../lauf.js'
import { magasin, glocke } from '../schluessel.js'
const L = (x) => (Array.isArray(x) ? x : [])
/** Ce que l'hôte annonce quand cette clé bouge (host/horchen.js). */
const wach = (teile, key) => teile.filter((t) => L(t.tabellen).some((x) => magasin([key]).some((y) => trifft(x, y)))).map((t) => t.name)

describe('planspielFassung · direkt · die Schlüssel, die ein Teil liest', () => {
  it('beide Namen, eine Familie auch', () => {
    expect(magasin(['state:ln', 'plan:*'])).toEqual(['app_state#state:ln', 'kv_zeilen#state:ln', 'app_state#plan:*', 'kv_zeilen#plan:*']); expect(glocke(['state:ln'])).toEqual(['app_state#state:ln'])
  })
  it('kein Teil hängt am ganzen Speicher', async () => {
    const { teile, fehler } = await alleTeile(); expect(fehler).toEqual([]); expect(teile.length).toBeGreaterThan(60)
    expect(teile.filter((t) => t.tabellen.includes('app_state') || t.tabellen.includes('kv_zeilen')).map((t) => t.name)).toEqual([])
  })
  it('Chat, Anwesenheit am Gerät und Oberfläche wecken niemanden; ein gelesener Schlüssel weckt seine Leser', async () => {
    const { teile } = await alleTeile(); for (const k of ['state:chat', 'state:chatindex', 'state:presence', 'app:ui']) expect(wach(teile, k), k).toEqual([])
    const muss = { 'state:ketten': ['ablaeufe', 'dran', 'entschieden'], 'state:antraege': ['dran', 'faktdaten', 'profilstand', 'sakra'], 'state:rechnreg': ['kosten', 'lnGeld', 'wirtschaft', 'zahlen'], 'state:unterkunft_entscheidung_regeln': ['betr', 'bew', 'kosten'],
      'state:ln': ['faktdaten', 'profilstand', 'sakra', 'vergangen'], 'state:conf2': ['entschieden', 'zahlen'], 'plan:week:21.12-27.12.26': ['entschieden', 'kosten', 'wirtschaft'], 'state:fuelreq': ['betr', 'kosten', 'profilstand'] }
    for (const [k, namen] of Object.entries(muss)) expect(wach(teile, k), k).toEqual(expect.arrayContaining(namen))
  })
  it('was nur der Server liest, ist auch genannt : eine Abwesenheit im Büro ändert die Vertretung, die Fälle und den Stand der App', async () => {
    const { teile } = await alleTeile(), je = (n) => teile.find((t) => t.name === n)
    expect(wach(teile, 'state:antraege')).toEqual(expect.arrayContaining(['appstand', 'dran', 'files', 'funk'])); expect(wach(teile, 'state:fahrgemeinschaft_vorschlaege')).toContain('appstand')
    for (const n of ['dran', 'files', 'funk']) expect(je(n).kopieSelbst, n).toContain('state:antraege')   // die App liest den Schlüssel hier nicht: ihre Kopie macht diese Teile nicht alt
  })
})
