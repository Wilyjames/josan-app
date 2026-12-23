// PLANSPIEL-FASSUNG · HÔTE — la barre de l'app (« Kein Netz », saisies pas encore envoyées : .off-leiste) passe devant le cadre. Elle dit parfois
//  ce que la page ne sait pas : elle reste, et la page commence dessous. Rien n'est caché, le bouton de retour reste libre.
/** Le bord bas de la barre visible, en px mesurés ; 0 : pas de barre, ou elle passe derrière le cadre. */
export function bandUnten(el, w = window) {
  const eigen = Number(w.getComputedStyle(el).zIndex) || 0; let u = 0
  for (const l of w.document.querySelectorAll('.off-leiste')) { const s = w.getComputedStyle(l), r = l.getBoundingClientRect(); if (s.display !== 'none' && r.height && r.top <= 0 && (Number(s.zIndex) || 0) > eigen) u = Math.max(u, r.bottom) }
  return u
}
/** Tient la place libre tant que le cadre `el` est ouvert ; rend l'arrêt. */
export function bandFolgen(el, w = window, alle = 1000) {
  let alt = null
  const messen = () => { const u = bandUnten(el, w), wurzel = parseFloat(w.getComputedStyle(w.document.documentElement).fontSize) || 16; if (u === alt) return; alt = u; if (u) { el.style.setProperty('--pfh-oben', `${u / wurzel}rem`); el.dataset.band = '1' } else { el.style.removeProperty('--pfh-oben'); delete el.dataset.band } }
  messen(); const t = w.setInterval(messen, alle); return () => w.clearInterval(t)
}
