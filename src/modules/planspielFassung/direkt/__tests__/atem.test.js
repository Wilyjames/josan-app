// Un calcul long découpé rend le même résultat, et rend la main.
import { it, expect } from 'vitest'
import { atem } from '../kern/atem.js'
import { faelleA, teil } from '../teile/faelle_a.js'
import { faelleWelt, faelleLauf } from './_faelleWelt.js'
it('luft: am Anfang immer, danach nur nach einem langen Stück', async () => {
  let t = 0, runden = 0; const l = atem({ jetzt: () => t, morceau: 40 }), ohne = async () => { let da = false; setTimeout(() => { da = true }, 0); await l(); if (da) runden++ }
  await ohne(); expect(runden).toBe(1); t = 39; await ohne(); expect(runden).toBe(1); t = 40; await ohne(); expect(runden).toBe(2)
})
it('faelle_a in Stücken = in einem Zug', async () => {
  const w = faelleWelt('2026-12-23'), { K } = await faelleLauf(w), [ZT, LAGE] = await Promise.all([import('../../../v2/kern/zeit.js'), import('../../../planspiel1215/host/plan1222/simkern/lage.js')])
  const zug = faelleA({ ...Object.fromEntries(['FW', 'BAU', 'WO', 'SP', 'FUNKNAME', 'VERLAUF', 'VORSCHLAG', 'HEUTEROT', 'ABSAGEMSG'].map((k) => [k, K.werte.get(k) || null])), LAGE, ZT, heute: K.heute, jetzt: K.jetzt })
  expect(zug.faelle.length).toBeGreaterThan(3); expect(JSON.stringify((await teil.rechne(K)).FAELLE_A)).toBe(JSON.stringify(zug))
})
