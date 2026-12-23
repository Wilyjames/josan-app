// PLANSPIEL-FASSUNG · HÔTE — la dernière lecture, gardée dans la base (direkt/ablage.js, table planspiel_fassung, C2-VITESSE-SERVEUR) : la prochaine
//  ouverture montre la ville tout de suite, avec l'heure de cette lecture. Seulement pour qui voit les montants : elle les contient.
import { letzteLesung, ablageNeu } from '../direkt/ablage.js'
import { BLOECKE } from './protokoll.js'

/** Le code de la page servie (public/planspiel-fassung/version.json) ; null : la page n'est pas dans ce build (le serveur rend l'app). */
export async function codeHolen(hole = (u, o) => fetch(u, o)) {
  const r = await hole('/planspiel-fassung/version.json', { cache: 'no-store' }); if (!r.ok || !/json/i.test(r.headers.get('content-type') || '')) return null
  const j = await r.json(); return j && typeof j.code === 'string' && /^[0-9a-f]{8}$/.test(j.code) ? j.code : null
}
/** Un texte → base64(deflate-raw) : la forme de la table, que la page déballe elle-même. */
export async function packen(text) {
  const b = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())
  let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode.apply(null, b.subarray(i, i + 32768))
  return btoa(t)
}
/** L'inverse : le texte JSON. */
export async function auspacken(b64) { return new Response(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() }
/** → { holen, ablegen } pour une page ouverte. Rien ici ne gêne la page : un échec rend null, ou n'est pas rangé. */
export function letzteNeu(sb, { code = codeHolen, abstandMs = 300000, jetzt = () => Date.now() } = {}) {
  let c = null, ab = null, am = -Infinity; const fassung = () => (c = c || code().catch(() => null))
  return {
    /** `ich` : le profil connecté. La lecture rangée porte celui de la personne qui l'a rangée ; il est remplacé avant que la page la voie. */
    async holen(ich) { const f = await fassung(); if (!f) return null; const l = await letzteLesung(sb, f, [...BLOECKE]); if (!l || !l.teile) return null; const d3 = JSON.parse(await auspacken(l.teile.d3)); return { ...l.teile, d3: JSON.stringify({ ...d3, profil: { ...d3.profil, ich } }), gelesen: l.gelesen } },
    /** `x` : { gelesen, d1, d2, d3 (textes), nichtGelesen }. Un passage troué n'est jamais rangé ; au plus un toutes les 5 minutes. */
    async ablegen(x) {
      if (x.nichtGelesen.length || jetzt() - am < abstandMs) return null
      am = jetzt(); const f = await fassung(); if (!f) return null; ab = ab || ablageNeu(sb, f)
      const teile = Object.fromEntries(await Promise.all(BLOECKE.map(async (k) => [k, await packen(x[k])]))); return ab({ gelesen: x.gelesen, teile })
    },
  }
}
