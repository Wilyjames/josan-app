// PLANSPIEL-FASSUNG, DIRECT (K7, 23.12.2026) — une copie de l'appareil n'est pas une lecture.
//
// Quand une clé de `app_state` ne se lit pas (503, coupure, session finie), `sGet` rend en silence la dernière copie gardée sur l'appareil. Le Teil calcule alors
// sans erreur sur du vieux, et le passage lui donnait une heure fraîche. Seul le registre de l'app (lib/leseFehler.js) sait que la lecture est tombée.
// Ici on le demande, et lauf.js traite le Teil comme non lu : sa dernière valeur vraiment lue reste, avec SON heure, et il est relu de lui-même.
//
// L'erreur d'un autre écran ne marque pas la ville. Une clé tombée ne touche un Teil que si
//  · il la nomme (`tabellen: ['app_state#state:conf']`, ou `schluessel: ['state:conf', 'plan:week']` quand `tabellen` dit tout `app_state`), et
//  · elle est tombée PENDANT ce passage ; une panne d'avant, que personne n'a relue ici, ne dit rien de ce passage.
// `kopieSelbst: ['state:ketten']` : le Teil demande lui-même si cette clé est tombée et livre alors null avec le mot « nicht gelesen ». Lui seul perd ce champ.
// Un Teil qui dit tout `app_state` sans `schluessel` : on ne sait pas ce qu'il lit. Il est touché par ce qui tombe pendant qu'il calcule, lui.
import { leseFehlerListe, aufLeseFehler } from '../../../lib/leseFehler.js'
import { sitzungTotMeldungen } from '../../../lib/sitzung-tot.js'
const L = (x) => (Array.isArray(x) ? x : []), ALLE = 'app_state'

/** Les clés qu'un Teil dit lire ; `weit` : il dit tout `app_state` sans les nommer. */
export function schluesselVon(t) {
  const namen = [...L(t.tabellen).filter((x) => x.startsWith(ALLE + '#')).map((x) => x.slice(ALLE.length + 1)), ...L(t.schluessel).map((k) => (k === 'plan:week' ? 'plan:week:*' : k))]
  return { namen, weit: L(t.tabellen).includes(ALLE) && !Array.isArray(t.schluessel) }
}
const stamm = (k) => (k.endsWith('*') ? k.slice(0, -1) : null)
/** Deux clés se touchent-elles ? L'une ou l'autre peut être une famille (« plan:week:* »). */
export function deckt(a, b) { const x = stamm(a), y = stamm(b); return x !== null && y !== null ? x.startsWith(y) || y.startsWith(x) : x !== null ? b.startsWith(x) : y !== null ? a.startsWith(y) : a === b }

/** Le témoin d'un passage. `schau` : à appeler souvent, l'app relit et efface elle-même une erreur après quelques secondes. `halt` : ne plus écouter. */
export function zeugeNeu({ liste = leseFehlerListe, auf = aufLeseFehler, sitzung = sitzungTotMeldungen, uhr = Date.now } = {}) {
  const seit = uhr(), gefallen = new Map(); let sitzungN = sitzung(), sitzungAm = null
  const merken = (l) => { for (const f of l) if (f.am >= seit) gefallen.set(f.key, Math.max(f.am, gefallen.get(f.key) || 0)) }
  const schau = () => { merken(liste()); const n = sitzung(); if (n !== sitzungN) { sitzungN = n; sitzungAm = uhr() } }
  const ab = auf(merken)
  return {
    schau, halt: () => { if (typeof ab === 'function') ab() },
    /** Les clés tombées que ce Teil a dites lui-même (`kopieSelbst`) : il est lu, avec un trou ; dauerlauf.js le relit quand elles reviennent. */
    selbst(t) { if (!L(t.kopieSelbst).length) return []; schau(); return [...gefallen.keys()].filter((k) => L(t.kopieSelbst).some((n) => deckt(n, k))).sort() },
    /** Les clés tombées qui touchent ce Teil ; `von` : quand il a commencé. Une session finie touche tout ce qui lit `app_state`. */
    fuer(t, von) {
      schau(); const { namen, weit } = schluesselVon(t); if (!namen.length && !weit) return []
      if (sitzungAm !== null) return ['*']
      return [...gefallen].filter(([k, am]) => namen.some((n) => deckt(n, k)) || (weit && am >= von)).filter(([k]) => !L(t.kopieSelbst).some((n) => deckt(n, k))).map(([k]) => k).sort()
    },
  }
}
/**
 * Les clés de ces Teile dont une erreur d'AVANT `seit` reste au registre, bien qu'ils viennent d'être calculés : leur lecteur ne l'efface pas (state:dokumente se lit par sa
 * propre liste, pas par `sGet`). Les maisons, elles, demandent ce registre et diraient encore « nicht gelesen » longtemps après le retour. dauerlauf.js les fait relire.
 */
export const liegenGeblieben = (teile, seit, liste = leseFehlerListe) => liste().filter((f) => f.am < seit && teile.some((t) => schluesselVon(t).namen.some((n) => deckt(n, f.key)))).map((f) => f.key).sort()
/** Une lecture de l'app par clé : réussie, elle efface l'erreur ; tombée, l'erreur reste, et elle est redemandée au délai ordinaire. Au plus `ms`. */
export async function nachlesenLassen(keys, { lies = async (k) => (await import('../../../lib/storage.js')).sGet(k, null), ms = 8000 } = {}) {
  let uhr; await Promise.race([Promise.all(keys.filter((k) => !k.endsWith('*')).map((k) => Promise.resolve().then(() => lies(k)).catch(() => null))), new Promise((r) => { uhr = setTimeout(r, ms) })]); clearTimeout(uhr)
}
/** L'échec d'un Teil dont une lecture n'a rendu que la copie. Le texte commence comme une coupure : la page dit « keine Antwort vom Server ». */
export function kopieFehler(keys) {
  const e = new Error(keys[0] === '*' ? '401: die Anmeldung ist abgelaufen (jwt), nur die Kopie des Geräts' : `Failed to fetch: nur die Kopie des Geräts (${keys.slice(0, 4).join(', ')}${keys.length > 4 ? ` und ${keys.length - 4} weitere` : ''})`)
  e.kopie = keys; return e
}
/** Toutes ces clés se lisent-elles de nouveau ? */
export const wiederDa = (keys, liste = leseFehlerListe) => { const l = liste(); return !keys.some((k) => l.some((f) => deckt(k, f.key))) }
