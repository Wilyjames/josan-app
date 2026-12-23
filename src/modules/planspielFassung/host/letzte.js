// PLANSPIEL-FASSUNG · HÔTE — la dernière lecture gardée dans la base (table de h95, écrite par planspiel_fassung_ablegen).
//  Rend { code, d1, d2, d3, gelesen (ms) } ou null. Tant que h95 n'est pas dans la base : null, la page démarre avec le premier passage direct.
export async function letzteHolen() { return null }
/** Le code de la page servie (public/planspiel-fassung/version.json) ; null : la page n'est pas dans ce build. */
export async function codeHolen(hole = (u, o) => fetch(u, o)) {
  const r = await hole('/planspiel-fassung/version.json', { cache: 'no-store' }); if (!r.ok || !/json/i.test(r.headers.get('content-type') || '')) return null
  const j = await r.json(); return j && typeof j.code === 'string' && /^[0-9a-f]{8}$/.test(j.code) ? j.code : null
}
