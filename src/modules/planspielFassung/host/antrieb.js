// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LE MOTEUR DES PASSAGES : lire, donner à la page ce qui a changé, attendre la sonnette, relire ce qui est touché.
//   · jamais deux passages à la fois ; une rafale pendant un passage = UN passage de plus, à la fin ;
//   · après une table : seulement les Teile touchés et ceux qui en dépendent (`betroffen`) ; un nouveau jour (Berlin) : tout ;
//   · ce qui échoue garde à l'écran sa dernière bonne valeur AVEC son heure (`zuletzt`), et il est relu au bout de NOCHMAL_MS ;
//   · la page reçoit dès le premier passage ce qui est prêt, bloc par bloc, quand un Bauer rend (jamais un écran qui attend le plus lent).
// ============================================================
import { bloeckeAus, blockVon } from './protokoll.js'
import { ALLES } from './horchen.js'

export const NOCHMAL_MS = 30000

/**
 * @param o.teile      () => Promise<{ teile, fehler }>      (lauf.js alleTeile)
 * @param o.lauf       { laufen, betroffen, ordnen }           (lauf.js)
 * @param o.kontext    ({ jetzt }) => K                        (kontext.js, avec le client et le profil)
 * @param o.gib        (paquet { nr, gelesen, bloecke, nichtGelesen, ganz }) => void
 * @param o.arbeitet   (bool) => void
 */
export function antriebNeu({ teile, lauf, kontext, gib, arbeitet = () => {}, atmen = null, jetzt = () => Date.now(), planen = (f, ms) => setTimeout(f, ms), abbrechen = (t) => clearTimeout(t) }) {
  let lebt = true, T = null, K = null, laeuft = null, wieder = null, nochmal = null, nr = 0, offenGelesen = 0
  const gut = new Map(), gezeigt = new Map(), fehlt = new Map()   // gut : nom → { w, am } ; gezeigt : ce que la page a déjà ; fehlt : Teil → { was, grund }
  const nichtGelesen = () => [...fehlt].map(([name, f]) => { const ams = f.was.filter((w) => blockVon(w)).map((w) => gut.get(w)).filter(Boolean).map((g) => g.am); return { name, was: f.was, grund: f.grund, zuletzt: ams.length ? Math.min(...ams) : null } })
  const geben = (am) => {
    const { bloecke, namen } = bloeckeAus(new Map([...gut].map(([n, g]) => [n, g.w])), gezeigt)
    for (const n of namen) gezeigt.set(n, gut.get(n).w)
    nr += 1; offenGelesen = am; try { gib({ nr, gelesen: am, bloecke, nichtGelesen: nichtGelesen(), ganz: false }) } catch (e) { console.error(e) }
  }
  async function einmal(tabellen) {
    if (!T) { const a = await teile(); T = a.teile; for (const f of a.fehler || []) console.error('[planspiel-fassung] ' + f); for (const f of lauf.ordnen(T).fehler) console.warn('[planspiel-fassung] ' + f) }
    const neu = kontext({ jetzt: jetzt() }), alles = !K || tabellen.has(ALLES) || neu.heute !== K.heute
    if (!alles) for (const [n, w] of K.werte) neu.werte.set(n, w)
    const nur = alles ? null : lauf.betroffen(T, [...tabellen]); if (nur) for (const n of fehlt.keys()) nur.add(n)
    if (nur && !nur.size) return
    const von = new Map(T.map((t) => [t.name, t.liefert])); let frisch = false
    const melde = (e) => {
      if (!lebt || e.zustand === 'behalten') return
      if (e.zustand === 'fertig') { fehlt.delete(e.name); for (const w of von.get(e.name) || []) { gut.set(w, { w: neu.werte.get(w), am: neu.jetzt }); if (blockVon(w)) frisch = true } }
      else fehlt.set(e.name, { was: von.get(e.name) || [], grund: e.grund || 'nicht gelesen' })
      if (frisch && e.zustand === 'fertig' && (von.get(e.name) || []).some(blockVon)) { frisch = false; geben(neu.jetzt) }   // un bloc de la page est prêt : tout de suite
    }
    await lauf.laufen(neu, T, { nur, melde, atmen }); if (!lebt) return
    K = neu; geben(neu.jetzt)   // la fin du passage : l'heure et la liste du non-lu, même si aucun bloc n'a changé
    if (nochmal !== null) { abbrechen(nochmal); nochmal = null }
    if (fehlt.size) nochmal = planen(() => { nochmal = null; wecken(new Set()) }, NOCHMAL_MS)
  }
  function wecken(tabellen = new Set([ALLES])) {
    if (!lebt) return Promise.resolve()
    if (laeuft) { wieder = wieder || new Set(); for (const t of tabellen) wieder.add(t); wieder.da = true; return laeuft }
    laeuft = (async () => {
      arbeitet(true); let t = tabellen
      try { while (t && lebt) { wieder = null; await einmal(t); t = wieder } }
      catch (e) { console.error(e); if (lebt) { fehlt.set('lauf', { was: [], grund: String((e && e.message) || e).slice(0, 200) }); geben(offenGelesen || jetzt()); fehlt.delete('lauf'); if (nochmal === null) nochmal = planen(() => { nochmal = null; wecken() }, NOCHMAL_MS) } }
      finally { laeuft = null; if (lebt) arbeitet(false) }
    })()
    return laeuft
  }
  return {
    wecken, tabellen: async () => { if (!T) { const a = await teile(); T = a.teile } return [...new Set(T.flatMap((t) => t.tabellen))] },
    werte: () => new Map([...gut].map(([n, g]) => [n, g.w])),
    /** Tout ce qui est connu, pour une page qui vient de démarrer. null : rien encore. */
    ganz: () => (nr ? { nr, gelesen: offenGelesen, bloecke: bloeckeAus(new Map([...gut].map(([n, g]) => [n, g.w]))).bloecke, nichtGelesen: nichtGelesen(), ganz: true } : null),
    stop() { lebt = false; if (nochmal !== null) abbrechen(nochmal); nochmal = null },
  }
}
