// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — DES PASSAGES À LA PAGE. Le moteur est celui du direct (direkt/dauerlauf.js) : jamais deux passages à la fois,
//  seulement les Teile touchés, relecture de ce qui a échoué, nouveau jour = tout. Ici, ce qui sort d'un passage :
//   · deux vagues (direkt/wellen.js) : d'abord ce que la page montre tout de suite, le reste nommé « wird nachgerechnet » avec son heure ; puis le passage entier ;
//   · la dernière bonne valeur de ce qui n'est plus lu reste, nommée et AVEC son heure (sagen.js) ;
//   · deux exceptions : une passation (Teil « dran ») et le chemin d'un changement (Teil « wege ») partent dès qu'ils sont lus ;
//   · une lecture qui ne donne plus que la copie de l'appareil (direkt/frisch.js) est dite TOUT DE SUITE, sans attendre la fin : un passage dans un serveur
//     tombé dure une demi-minute. `weg` : une lecture est tombée ; la bühne demande au serveur s'il répond avant de dire que la liaison est coupée ;
// ============================================================
import { dauerlaufNeu } from '../direkt/dauerlauf.js'
import { mitEilweg } from '../direkt/eilweg.js'
import { ersteWelle, eiligAlles, nachgerechnet } from '../direkt/wellen.js'
import { autopilotLesungNeu, AUTOPILOT_BRAUCHT } from '../direkt/autopilotLesung.js'
import { spaeter } from '../direkt/ressourcen.js'
import { nochOffen, nochSpaet } from '../direkt/oeffnen.js'
import { sagen } from './sagen.js'
import { ALLES } from './horchen.js'
import { nachfragen } from '../direkt/nachfrage.js'
import { iso } from './protokoll.js'

/**
 * @param o.teile      () => Promise<{ teile, fehler }>      (lauf.js alleTeile)
 * @param o.kontext    (alt) => K                             (kontext.js, avec le client et le profil)
 * @param o.gib        ({ gelesen, werte, nichtGelesen, lesung }) => void      à la fin de chaque passage
 * @param o.gibAusfall ({ nichtGelesen, weg }) => void         pendant un passage, à chaque Teil qui n'a eu que la copie
 * @param o.gibDran    ({ dran, faelle }) => void
 * @param o.gibWege   (wege) => void
 * @param o.leseFehler { liste, auf }                         (lib/leseFehler.js)
 * @param o.arbeitet   (bool) => void
 * @param o.inZweiZeiten () => bool | 'wieder' (ou promesse)  rien à l'écran : la ville d'abord, le reste ensuite ; 'wieder' : la dernière lecture y est, les maisons d'abord (direkt/oeffnen.js)
 * @param o.fortschritt (fertig, von) => void                 pendant le premier passage
 */
/**
 * Tant de lectures tombées dans un passage : la bühne DEMANDE au serveur s'il répond (serverFragen) ; elle ne dit « unterbrochen » que s'il se tait.
 * C'était cinq : une coupure à la fin d'un passage n'en fait tomber que deux, et la page disait « Live » pendant toute la panne.
 */
export const WEG_AB = 1
/** Ce que la page prend pour dessiner la première vague ; la deuxième commence après. */
export const BILD_MS = 900
export function antriebNeu({ teile, kontext, gib, gibAusfall = () => {}, gibDran = () => {}, gibWege = () => {}, leseFehler = { liste: () => [] }, arbeitet = () => {}, fortschritt = () => {}, inZweiZeiten = () => false, messung = (name, start, end, detail) => performance.measure(name, { start, end, detail }), ...dauer }) {
  let lebt = true, D = null, holt = null, T = [], jetzt = null, stand = null, gesagt = '', gefallen = [], lesung = null, langsam = false, namen = new Set(), kopie = new Set(), offen = []
  const gut = new Map(), zustand = new Map(), wann = new Map()   // gut : nom → dernière bonne valeur ; zustand : Teil → dernier état ; wann : Teil → dernière vraie lecture
  const ruf = (f, x) => { try { f(x) } catch (e) { console.error(e) } }
  // la durée de chaque Teil, dans les mesures du navigateur (Performance › « psf: », « psf1: » pour la première vague) : aucune donnée, seulement un nom et des ms
  const messen = (e, vor = 'psf:') => { if (e.ms > 0) try { const n = performance.now(); messung(vor + e.name, Math.max(0, n - e.ms), n, { stau: e.stau || 0 }) } catch { /* ancien navigateur */ } }
  const weg = () => kopie.has('*') || kopie.size >= WEG_AB, nennen = () => { const ng = sagen([...zustand.values()], T, wann, gut.get('RECHTE') || null, gut.get('QSTAND') || [], gefallen); return [...ng, ...offen.filter((x) => !ng.some((y) => y.was === x.was))] }
  // offen : entre les deux temps d'une ouverture, ce que la page n'a pas encore. Nommé jusqu'à la fin du second, aussi quand une lecture tombe entre-temps
  const melde = (e, t) => {
    messen(e)
    if (!lebt || e.zustand === 'abgebrochen' || (e.zustand === 'behalten' && zustand.has(e.name))) return
    const tot = [...(e.kopie || []), ...(e.quellen || [])]; for (const k of tot) kopie.add(k)
    zustand.set(e.name, e); if (tot.length) ruf(gibAusfall, { nichtGelesen: nennen(), weg: weg() }); if (!stand) fortschritt(zustand.size, T.length)
    if (e.zustand === 'fehler') console.warn(`[planspiel-fassung] Teil ${e.name}: ${String(e.grund || '').slice(0, 300)}`)   // la page dit « nicht gelesen » ; la cause exacte reste dans la console
    if (e.zustand !== 'fertig') return
    wann.set(e.name, jetzt.jetzt); for (const w of t.liefert) gut.set(w, jetzt.werte.get(w))
    if (t.liefert.includes('DRAN')) ruf(gibDran, { dran: gut.get('DRAN'), faelle: gut.get('FAELLE') || null })
    if (t.liefert.includes('WEGE')) ruf(gibWege, gut.get('WEGE'))   // buehne.js ne montre que les vrais changements
  }
  const fertig = (s) => {
    if (!lebt) return
    if (!s.eil) gefallen = s.gefallen || []   // la première vague ne sait rien du reste
    // premier temps d'une ouverture : la ville s'ouvre, le reste est nommé « wird gelesen ». Ce n'est ni un état à garder, ni une lecture pour l'autopilote (lesung: null, la page attend la vraie).
    if (s.erst) { offen = nochOffen(T, s.erst, s.wie); return ruf(gib, { erst: s.wie || true, gelesen: s.gelesen, werte: gut, nichtGelesen: nennen(), weg: weg(), lesung: null }) }
    // complet, sauf un long calcul qui suit (dauerlauf.js) : nommé, avec l'heure de sa valeur d'avant s'il y en a une
    if (!s.gescheitert && !s.eil) offen = s.spaet ? nochSpaet(T, s.spaet, s.K).map(({ gelesen, ...x }) => ({ ...x, ...(gelesen != null ? { stand: iso(gelesen) } : {}) })) : []
    if (s.eil) for (const t of T) for (const w of t.liefert) if (s.K.werte.has(w)) { gut.set(w, s.K.werte.get(w)); wann.set(t.name, s.K.zeiten.get(w) ?? wann.get(t.name)) }
    const ng = nennen(); if (s.gescheitert) ng.unshift({ was: 'Neue Daten' })
    if (s.offen) for (const x of nachgerechnet(s.offen, T, s.K)) if (!ng.some((y) => y.was === x.was)) ng.push({ was: x.was, grund: x.grund, ...(x.ausser ? { ausser: x.ausser } : {}), ...(x.gelesen != null ? { stand: iso(x.gelesen) } : {}) })   // la deuxième vague les apporte
    const L = lesung ? lesung(s.K || null) : null
    for (const w of (L && L.fehlt) || []) if (!Object.values(AUTOPILOT_BRAUCHT).includes(w) && !ng.some((x) => x.was === w || String(x.grund || '').includes(w))) ng.push({ was: w, grund: 'keine Antwort vom Server' })
    // pour qui cherche la cause (console) : chaque racine une fois, tant qu'elle ne change pas
    const w = [...zustand.values()].filter((e) => e.zustand === 'fehler' || e.zustand === 'gesperrt').map((e) => `${e.name}: ${e.grund}`).join(' | '); if (w !== gesagt) { gesagt = w; if (w) console.warn('[planspiel-fassung] nicht gelesen: ' + w) }
    // « Wer ist da? » (teile/appstand.js) : le signe ne vaut qu'avec un passage entier ; la première vague porte encore les réponses d'avant
    const da = s.eil || s.spaet || s.gescheitert || !s.K ? (stand || {}).da : (s.K.werte.get('APPSTAND') || {}).werDa
    // un passage qui n'a rien lu n'a pas d'heure à lui : celle d'avant reste
    stand = { gelesen: s.gescheitert ? (stand ? stand.gelesen : null) : s.gelesen, werte: gut, nichtGelesen: ng, weg: weg() || !!s.gescheitert, lesung: L, ...(s.spaet ? { halb: true } : {}), ...(da === undefined ? {} : { da }) }
    const n0 = performance.now(); ruf(gib, stand); messen({ name: 'senden', ms: performance.now() - n0 }, s.eil ? 'psf1:' : 'psf:'); arbeitet(false)
    if (langsam && namen.size) { const n = spaeter([...namen]); namen = new Set(); if (n.length) D.geaendert(n) }   // les Teile lents suivent, une fois
  }
  const da = () => (holt = holt || (async () => {
    const a = await teile(); T = a.teile; for (const f of a.fehler || []) console.error('[planspiel-fassung] ' + f)
    lesung = autopilotLesungNeu(T, leseFehler); langsam = T.some((t) => t.tabellen.some((x) => x.startsWith('spaeter:')))
    if (lebt) D = mitEilweg({ ruheMs: 0, bildMs: BILD_MS, eil: (o) => ersteWelle({ ...o, melde: (e) => messen(e, 'psf1:') }), istEilig: eiligAlles, ...dauer, inZweiZeiten, teile: T, melde, fertig, kontextEil: kontext, kontext: async (alt) => { kopie = new Set(); arbeitet(true); jetzt = await kontext(alt); return jetzt } }, dauerlaufNeu)
  })().catch((e) => { holt = null; throw e }))
  return {
    /** Tout relire (défaut), ou seulement ce que ces tables touchent. */
    async wecken(tabellen = new Set([ALLES])) {
      try { await da() } catch (e) { console.error(e); if (lebt) fertig({ gescheitert: true }); return }
      if (!lebt) return; tabellen = nachfragen(tabellen); if (tabellen.has(ALLES)) await D.start(); else { for (const t of tabellen) namen.add(t); D.geaendert(tabellen) }
    },
    tabellen: async () => { await da(); return [...new Set(T.flatMap((t) => t.tabellen))] },
    /** Le dernier passage, pour une page qui vient de démarrer. null : aucun encore. */
    stand: () => stand,
    stop() { lebt = false; if (D) D.halt() },
  }
}
