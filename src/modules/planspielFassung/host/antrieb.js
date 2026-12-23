// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — DES PASSAGES À LA PAGE. Le moteur est celui du direct (direkt/dauerlauf.js) : jamais deux passages à la fois,
//  seulement les Teile touchés, relecture de ce qui a échoué, nouveau jour = tout. Ici, ce que la page reçoit :
//   · chaque bloc dès qu'un Bauer le rend (jamais un écran qui attend le plus lent), et seulement ce qui a changé ;
//   · ce qui n'est pas lu, dans les mots de la règle (direkt/nichtGelesen.js) ; la dernière bonne valeur reste, AVEC son heure.
// ============================================================
import { dauerlaufNeu } from '../direkt/dauerlauf.js'
import { nichtGelesenListe } from '../direkt/nichtGelesen.js'
import { bloeckeAus, blockVon } from './protokoll.js'
import { ALLES } from './horchen.js'

/**
 * @param o.teile      () => Promise<{ teile, fehler }>      (lauf.js alleTeile)
 * @param o.kontext    (alt) => K                             (kontext.js, avec le client et le profil)
 * @param o.gib        (paquet { nr, gelesen, bloecke, nichtGelesen, ganz }) => void
 * @param o.arbeitet   (bool) => void
 */
export function antriebNeu({ teile, kontext, gib, arbeitet = () => {}, ...dauer }) {
  let lebt = true, D = null, holt = null, T = [], jetzt = null, nr = 0, zuletztAm = 0, sagen = []
  const gut = new Map(), gezeigt = new Map(), stand = new Map(), wann = new Map()   // gut : nom → valeur ; gezeigt : ce que la page a déjà ; stand : Teil → dernier état ; wann : Teil → dernière vraie lecture
  const geben = (am) => {
    const { bloecke, namen } = bloeckeAus(gut, gezeigt); for (const n of namen) gezeigt.set(n, gut.get(n))
    nr += 1; zuletztAm = am; try { gib({ nr, gelesen: am, bloecke, nichtGelesen: sagen, ganz: false }) } catch (e) { console.error(e) }
  }
  // un refus du serveur (« gesperrt ») passe dans la règle comme un échec de droit : « für dein Profil nicht sichtbar », jamais tu
  const neuSagen = () => { sagen = nichtGelesenListe([...stand.values()].map((e) => (e.zustand === 'gesperrt' ? { ...e, zustand: 'fehler', grund: 'permission denied: ' + (e.grund || '') } : e)), T, wann) }
  const melde = (e, t) => {
    if (!lebt || e.zustand === 'abgebrochen' || (e.zustand === 'behalten' && stand.has(e.name))) return
    stand.set(e.name, e); if (e.zustand !== 'fertig') return
    wann.set(e.name, jetzt.jetzt); for (const w of t.liefert) gut.set(w, jetzt.werte.get(w))
    if (t.liefert.some(blockVon)) { neuSagen(); geben(jetzt.jetzt) }   // un bloc de la page est prêt : tout de suite
  }
  const fertig = (s) => {
    if (!lebt) return; neuSagen()
    if (s.gescheitert) sagen = [{ teil: 'lauf', was: 'Neue Daten', wo: 'ganze Stadt', kurz: 'nicht gelesen', satz: 'Neue Daten: nicht gelesen.', weil: [], zuletzt: null }, ...sagen]
    geben(s.gelesen ?? (zuletztAm || Date.now())); arbeitet(false)   // la fin du passage : l'heure et la liste du non-lu, même si aucun bloc n'a changé
  }
  const da = () => (holt = holt || (async () => {
    const a = await teile(); T = a.teile; for (const f of a.fehler || []) console.error('[planspiel-fassung] ' + f)
    if (lebt) D = dauerlaufNeu({ ruheMs: 0, ...dauer, teile: T, melde, fertig, kontext: async (alt) => { arbeitet(true); jetzt = await kontext(alt); return jetzt } })
  })().catch((e) => { holt = null; throw e }))
  return {
    /** Tout relire (défaut), ou seulement ce que ces tables touchent. */
    async wecken(tabellen = new Set([ALLES])) {
      try { await da() } catch (e) { console.error(e); if (lebt) { fertig({ gescheitert: true }) } return }
      if (!lebt) return; if (tabellen.has(ALLES)) await D.start(); else D.geaendert(tabellen)
    },
    tabellen: async () => { await da(); return [...new Set(T.flatMap((t) => t.tabellen))] },
    werte: () => new Map(gut),
    /** Tout ce qui est connu, pour une page qui vient de démarrer. null : rien encore. */
    ganz: () => (nr ? { nr, gelesen: zuletztAm, bloecke: bloeckeAus(gut).bloecke, nichtGelesen: sagen, ganz: true } : null),
    stop() { lebt = false; if (D) D.halt() },
  }
}
