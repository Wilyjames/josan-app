import { describe, it, expect } from 'vitest'
import { alleTeile, ordnen, laufen, betroffen } from '../lauf.js'
import { kontextNeu } from '../kontext.js'

// `quellen` setzt den Stand der Durchführung und das Bestätigungs-Tor in lib/woche.js. Wer die Einsätze der Woche zählt, rechnet vorher anders als nachher.
describe('Kosten und Erlöse rechnen erst, wenn die Quellen gelesen sind', () => {
  it('kosten und wirtschaft stehen hinter quellen, auch wenn quellen lange braucht, und folgen ihm nach einer Änderung', async () => {
    const { teile } = await alleTeile(), { folge } = ordnen(teile), namen = folge.map((t) => t.name)
    for (const n of ['kosten', 'wirtschaft']) expect(namen.indexOf(n)).toBeGreaterThan(namen.indexOf('quellen'))
    let da = 0, runde = 0; const gelesen = []
    const klein = ['kosten', 'wirtschaft'].map((n) => teile.find((t) => t.name === n)).map((t) => ({ ...t, async rechne() { gelesen.push(`${t.name} ${da}`); return Object.fromEntries(t.liefert.map((w) => [w, runde])) } }))
    const quellen = { name: 'quellen', braucht: [], liefert: ['Q'], tabellen: ['app_state#state:conf2'], async rechne() { await new Promise((r) => setTimeout(r, 20)); da = ++runde; return { Q: { runde } } } }
    const K = kontextNeu({ jetzt: Date.UTC(2026, 11, 23, 11) }); await laufen(K, [...klein, quellen], { gleichzeitig: 3 }); expect(gelesen.sort()).toEqual(['kosten 1', 'wirtschaft 1'])
    gelesen.length = 0; await laufen(kontextNeu({ jetzt: Date.UTC(2026, 11, 23, 11, 1), alt: K }), [...klein, quellen], { gleichzeitig: 3, tabellen: ['app_state#state:conf2'] }); expect(gelesen.sort()).toEqual(['kosten 2', 'wirtschaft 2'])
  })
  it('eine neue Zusage liest beide neu: dieselbe Lesung dient beiden, sonst stünden zwei Beträge nebeneinander', async () => {
    const teile = (await alleTeile()).teile.filter((t) => ['kosten', 'wirtschaft'].includes(t.name))
    for (const y of ['app_state#state:conf', 'app_state#state:conf2', 'app_state#state:wa', 'bestaetigung_kv_eintraege', 'schicht_bestaetigungen']) expect([y, ...betroffen(teile, [y])].sort()).toEqual([y, 'kosten', 'wirtschaft'].sort())
  })
})
