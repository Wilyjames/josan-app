// K2 · 23.12.2026 — la mémoire de lecture ne passe jamais d'un passage à l'autre : deux passages qui se chevauchent, une lecture qui tombe. Données inventées.
import { describe, it, expect, vi } from 'vitest'
import { kontextNeu } from '../kontext.js'
import { laufen } from '../lauf.js'
import { merkVon } from '../hilfe/innenLauf.js'
import '../../../planspiel1215/host/leseMerk1223.js'   // déjà chargé : le premier appel ne doit pas attendre le module

const jetzt = Date.parse('2026-12-23T11:00:00Z'), tor = () => { let auf; const p = new Promise((r) => { auf = r }); return { p, auf } }
/** Deux Teile qui demandent la même lecture par la mémoire du passage. */
const teile = (lesen) => ['a', 'b'].map((n) => ({ name: n, braucht: [], liefert: [n.toUpperCase()], tabellen: ['app_state#state:x'], async rechne(K) { const w = await (await merkVon(K)).einmal('x', lesen); if (w == null) throw new Error('nicht gelesen'); return { [n.toUpperCase()]: w } } }))
const werte = (K) => [K.werte.get('A'), K.werte.get('B')]

describe('leseMerk über zwei Durchgänge', () => {
  it('der zweite startet, während der erste noch liest: jeder behält seine eigene Lesung', async () => {
    const t1 = tor(), t2 = tor(), lesen = vi.fn(); lesen.mockImplementationOnce(() => t1.p).mockImplementationOnce(() => t2.p)
    const K1 = await kontextNeu({ jetzt }), eins = laufen(K1, teile(lesen), { gleichzeitig: 2 }); await vi.waitFor(() => expect(lesen).toHaveBeenCalledTimes(1))
    const K2 = await kontextNeu({ jetzt, alt: K1 }), zwei = laufen(K2, teile(lesen), { gleichzeitig: 2 }); await vi.waitFor(() => expect(lesen).toHaveBeenCalledTimes(2))
    t2.auf('neu'); await zwei; t1.auf('alt'); await eins   // l'ancienne réponse arrive APRÈS la nouvelle
    expect(werte(K2)).toEqual(['neu', 'neu']); expect(werte(K1)).toEqual(['alt', 'alt']); expect(lesen).toHaveBeenCalledTimes(2)
  })
  it('eine gefallene Lesung im ersten Durchgang: der zweite liest selbst; im zweiten gefallen: nie der alte Wert', async () => {
    const lesen = vi.fn(async () => { throw new Error('Netz') }), K1 = await kontextNeu({ jetzt }); await laufen(K1, teile(lesen), { gleichzeitig: 2 }); expect(werte(K1)).toEqual([undefined, undefined])
    lesen.mockImplementation(async () => 'da'); const K2 = await kontextNeu({ jetzt, alt: K1 }); await laufen(K2, teile(lesen), { gleichzeitig: 2 }); expect(werte(K2)).toEqual(['da', 'da'])
    lesen.mockImplementation(async () => null); const K3 = await kontextNeu({ jetzt, alt: K2 }), r = await laufen(K3, teile(lesen), { gleichzeitig: 2 })
    expect(werte(K3)).toEqual([undefined, undefined]); expect(r.bericht.every((x) => x.zustand === 'fehler')).toBe(true)
  })
  it('ein Durchgang nach dem anderen: der neue Wert, auch wenn der Kontext übernommen wird', async () => {
    let w = 1; const lesen = vi.fn(async () => w), K1 = await kontextNeu({ jetzt }); await laufen(K1, teile(lesen)); w = 2; const K2 = await kontextNeu({ jetzt, alt: K1 }); await laufen(K2, teile(lesen))
    expect(werte(K2)).toEqual([2, 2]); expect(lesen).toHaveBeenCalledTimes(2)
  })
})
