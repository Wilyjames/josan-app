// L'effet de quelques valeurs voisines pour chaque réglage montré (script d'origine : ausfuhr/f/e3.js). EWIRK : { id: [{ wert, berechenbar, … }] }.
// Le calcul est celui de l'app (reglerWirkung, lecture seule). Plusieurs à la fois, avec deux limites : par valeur et pour l'ensemble ;
// ce qui n'a pas tenu dans le temps le dit (« dauert zu lange »), jamais un zéro.
import { GEFRAGT, OFFEN } from '../nachfrage.js'
export const GLEICHZEITIG = 6, JE_WERT_MS = 8000, GESAMT_MS = 42000
const LANG = { berechenbar: false, grund: 'dauert zu lange' }

/** Les valeurs à essayer : le conseil de l'app, sinon un pas de chaque côté, sinon les deux premiers autres choix. */
export function probeWerte(r) {
  const h = r.heute.wert, g = r.grenzen || {}
  if (r.empfohlen) return [r.empfohlen.wert]
  if (r.form === 'zahl' && typeof h === 'number') {
    const s = g.schritt || 1, sp = r.art === 'soll' && g.einheit === 'prozent' ? 2 : Math.max(s, Math.round((h * 0.5) / s) * s || s)
    return [...new Set([h - sp, h + sp].map((w) => Math.min(g.max ?? w, Math.max(g.min ?? w, w))).filter((w) => w !== h))]
  }
  if (r.form === 'stufe' && typeof h === 'number') return [h - 1, h + 1].filter((w) => w >= (g.min ?? 0) && w <= (g.max ?? 5))
  if (r.form === 'wahl' && g.optionen) return g.optionen.filter((o) => o.wert !== h && !o.gesperrt).slice(0, 2).map((o) => o.wert)
  return []
}

export async function wirkungenRechnen(liste, wirkung, { gleichzeitig = GLEICHZEITIG, jeWert = JE_WERT_MS, gesamt = GESAMT_MS } = {}) {
  const ids = liste.map((r) => [r, probeWerte(r)]), aus = Object.fromEntries(ids.map(([r, w]) => [r.id, w.map((wert) => ({ wert, ...LANG }))])), auf = ids.flatMap(([r, w]) => w.map((wert, i) => ({ r, wert, i }))), ende = Date.now() + gesamt
  const eins = async () => {
    for (let a = auf.shift(); a && Date.now() < ende; a = auf.shift()) {
      let uhr, k
      try { k = await Promise.race([wirkung(a.r, a.wert), new Promise((ok) => { uhr = setTimeout(() => ok(LANG), Math.min(jeWert, Math.max(0, ende - Date.now()))) })]) } catch (e) { k = { berechenbar: false, grund: String((e && e.message) || e) } } finally { clearTimeout(uhr) }
      aus[a.r.id][a.i] = { wert: a.wert, ...k }
    }
  }
  await Promise.all(Array.from({ length: gleichzeitig }, eins))
  return aus
}

export const teil = {
  name: 'einst_wirkung', braucht: ['EAUS', 'RQ', 'STUNDE'], liefert: ['EWIRK'],
  tabellen: ['app_config', 'zwilling_fakten', 'zwilling_frist', 'zwilling_regler_soll', 'tagesbericht_ablaeufe'],
  async rechne(K) {
    if (!GEFRAGT.wirkung) return { EWIRK: OFFEN }
    const G = await import('../../../planspiel1215/host/plan1222/regler/index.js'), ids = new Map()
    for (const [b, l] of Object.entries(K.EAUS)) if (b !== 'lohn') for (const x of l.filter((y) => y.art !== 'traeger').slice(0, 12)) ids.set(x.id, x)
    return { EWIRK: await wirkungenRechnen([...ids.values()], (r, wert) => G.reglerWirkung(r, wert, { quellen: K.RQ, stand: K.STUNDE, jetzt: () => new Date(K.jetzt) })) }
  },
}
