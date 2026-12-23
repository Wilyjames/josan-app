// PLANSPIEL-FASSUNG · HÔTE — le paquet que la page lit à son démarrage : trois blocs, deflate-raw puis base64 (l'inverse de `holen`, seite/bauen.py),
//  posés dans sessionStorage (même origine, même onglet : l'iframe le lit et l'efface aussitôt). Rien sur le disque.
import { PAKET_SCHLUESSEL } from './protokoll.js'

/** Un objet → base64(deflate-raw(JSON)). */
export async function packen(wert) {
  const b = new Uint8Array(await new Response(new Blob([JSON.stringify(wert)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())
  let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768))
  return btoa(t)
}
/** Les livraisons du direct (Map 'D1' → …) → { code, d1, d2, d3 }. */
export async function paketAus(werte, code) {
  const d3 = {}; for (const [n, w] of werte) if (/^Z_[a-z]+$/.test(n)) d3[n.slice(2)] = w
  const [d1, d2, z] = await Promise.all([packen(werte.get('D1')), packen(werte.get('D2')), packen(d3)])
  return { code, d1, d2, d3: z }
}
export const paketGut = (p, code) => !!p && p.code === code && ['d1', 'd2', 'd3'].every((k) => typeof p[k] === 'string' && p[k].length > 0)
/** Pose le paquet ; false : la place manque ou le stockage est fermé (la page le dirait, l'hôte le dit avant). */
export function paketLegen(p, ablage) { try { ablage.setItem(PAKET_SCHLUESSEL, JSON.stringify({ code: p.code, d1: p.d1, d2: p.d2, d3: p.d3 })); return true } catch { return false } }
export function paketWeg(ablage) { try { ablage.removeItem(PAKET_SCHLUESSEL) } catch { /* fermé */ } }
