// PLANSPIEL-FASSUNG · HÔTE — la dernière lecture, gardée dans la base (direkt/ablage.js, table planspiel_fassung, C2-VITESSE-SERVEUR) : la prochaine
//  ouverture montre la ville tout de suite, avec l'heure de cette lecture. Chaque compte du bureau a la sienne : ce que SA page a reçu, donc sans les montants que son profil ne voit pas.
import { letzteLesung, ablageNeu } from '../direkt/ablage.js'
import { BLOECKE } from './protokoll.js'
import { KEIN_RECHT } from '../direkt/nichtGelesen.js'

/** LA FORME de ce qui est rangé : à changer (form-3, …) SEULEMENT quand un champ de D1, D2 ou D3 change de sens, de nom ou de type, ou quand la page exige un champ neuf. Une copie
 *  d'une autre forme n'est jamais montrée ; la première ouverture d'après lit tout de neuf, une fois. Une page repeinte garde la forme, et l'ouverture reste rapide.
 *  form-2 (23.12.2026) : Teile de h97 (lignes sans type de paie, `wer`, `anschluss`, délais) ; avant, le code de la page servait de forme et n'avait plus bougé depuis h95c. */
export const FORM = 'form-2'
/** La forme, si la page est dans ce build (public/planspiel-fassung/version.json) ; null sinon (le serveur rend l'app). */
export async function codeHolen(hole = (u, o) => fetch(u, o)) {
  const r = await hole('/planspiel-fassung/version.json', { cache: 'no-store' }); if (!r.ok || !/json/i.test(r.headers.get('content-type') || '')) return null
  const j = await r.json(); return j && typeof j.code === 'string' && /^[0-9a-f]{8}$/.test(j.code) ? FORM : null
}
/** Un texte → base64(deflate-raw) : la forme de la table, que la page déballe elle-même. */
export async function packen(text) {
  const b = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())
  let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768))
  return btoa(t)
}
/** Zurück: base64(deflate-raw) → Text. */
export async function entpacken(t) { return new Response(new Blob([Uint8Array.from(atob(t), (z) => z.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() }
// Une source fermée à CE compte n'est pas un trou : la lecture se range, et dit en revenant ce qu'elle ne voyait pas (en tête de d3 ; la place est au compte et à ses droits)
const ZU = '{"nichtSichtbar":'
const mitZu = (d3, l) => (l.length && d3[0] === '{' ? `${ZU}${JSON.stringify(l)},${d3.slice(1)}` : d3)
const ohneZu = (t) => { if (!t.startsWith(ZU)) return { d3: t }; const { nichtSichtbar, ...rest } = JSON.parse(t); return { d3: JSON.stringify(rest), nichtGelesen: nichtSichtbar } }
// Rien de la paie n'est rangé : le mois du Lohn (d2.lohn) se relit à chaque ouverture
export const ohneLohn = (d2) => { if (typeof d2 !== 'string' || !d2.includes('"lohn":{')) return d2; const { lohn, ...rest } = JSON.parse(d2); return lohn ? JSON.stringify(rest) : d2 }
/** → { holen, ablegen } pour une page ouverte. Rien ici ne gêne la page : un échec rend null, ou n'est pas rangé. */
export function letzteNeu(sb, { code = codeHolen, abstandMs = 300000, jetzt = () => Date.now() } = {}) {
  let c = null, ab = null, am = -Infinity; const fassung = () => (c = c || code().catch(() => null))
  return {
    // d3 kommt offen zurück: die Bühne setzt ein, wer jetzt davor sitzt
    async holen() { const f = await fassung(); if (!f) return null; const l = await letzteLesung(sb, f, [...BLOECKE]); return l && l.teile ? { ...l.teile, ...ohneZu(await entpacken(l.teile.d3)), gelesen: l.gelesen } : null },
    /** `x` : { gelesen, d1, d2, d3 (textes), nichtGelesen }. Un passage troué (une panne) n'est jamais rangé ; au plus un toutes les 5 minutes. */
    async ablegen(x) {
      if (x.nichtGelesen.some((e) => e.grund !== KEIN_RECHT) || jetzt() - am < abstandMs) return null
      am = jetzt(); const f = await fassung(); if (!f) return null; ab = ab || ablageNeu(sb, f)
      const teile = Object.fromEntries(await Promise.all(BLOECKE.map(async (k) => [k, await packen(k === 'd3' ? mitZu(x.d3, x.nichtGelesen) : k === 'd2' ? ohneLohn(x.d2) : x[k])]))); return ab({ gelesen: x.gelesen, teile })
    },
  }
}
