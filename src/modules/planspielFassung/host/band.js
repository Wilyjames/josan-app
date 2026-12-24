// PLANSPIEL-FASSUNG · HÔTE — la barre de l'app (« Kein Netz », saisies pas encore envoyées : .off-leiste) passe devant le cadre. Elle dit parfois
//  ce que la page ne sait pas : elle reste, et la page commence dessous. Rien n'est caché, le bouton de retour reste libre.
/** Le bord bas des barres visibles, en px mesurés ; 0 : pas de barre, ou elles passent derrière le cadre. L'app en empile plusieurs (une par motif) :
 *  celle qui commence là où la précédente finit compte aussi ; une barre plus bas dans l'app, non. */
export function bandUnten(el, w = window) {
  const da = w.document.querySelectorAll('.off-leiste'); if (!da.length) return 0   // presque toujours : ne pas faire recalculer toute l'app pour rien, à l'ouverture puis chaque seconde
  const eigen = Number(w.getComputedStyle(el).zIndex) || 0, l = []; let u = 0
  for (const b of da) { const s = w.getComputedStyle(b), r = b.getBoundingClientRect(); if (s.display !== 'none' && r.height && (Number(s.zIndex) || 0) > eigen) l.push(r) }
  for (const r of l.sort((a, b) => a.top - b.top)) if (r.top <= u + 1) u = Math.max(u, r.bottom)
  return u
}
/** Dans ces changements, une barre est-elle venue, partie, ou a-t-elle changé ? */
const barreDrin = (l) => l.some((m) => { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; return (e && e.closest('.off-leiste')) || [...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && (n.matches('.off-leiste') || n.querySelector('.off-leiste'))) })
/** Tient la place libre tant que le cadre `el` est ouvert ; rend l'arrêt. Une barre qui vient, part ou change de texte est mesurée avant la prochaine image :
 *  elle prend sa place et pousse la page, elle ne la couvre jamais. L'horloge reste pour ce qui bouge sans toucher au document (styles, fenêtre). */
/** La ligne aux trois onglets (nav:zwilling_modul_1224) reste au-dessus de la ville, sous une barre « Kein Netz » : c'est la ligne de l'app elle-même, posée en haut tant que la ville est ouverte (zentraleBand.css, data-oben). */
export const ZEILE = '.zentrale[data-anker="zentrale.zwilling"]'
export function bandFolgen(el, w = window, alle = 1000) {
  let alt = null, z = null, zAlt = null
  const zeile = (u) => { const da = w.document.querySelector(ZEILE); if (!da) { z = null; return u } if (da !== z || u !== zAlt) { z = da; zAlt = u; z.dataset.oben = ''; z.style.setProperty('--zwl-oben', `${u / (parseFloat(w.getComputedStyle(w.document.documentElement).fontSize) || 16)}rem`) } return u + z.getBoundingClientRect().height }
  const messen = () => { const u = zeile(bandUnten(el, w)); if (u === alt) return; alt = u; const wurzel = u ? parseFloat(w.getComputedStyle(w.document.documentElement).fontSize) || 16 : 16; if (u) { el.style.setProperty('--pfh-oben', `${u / wurzel}rem`); el.dataset.band = '1' } else { el.style.removeProperty('--pfh-oben'); delete el.dataset.band } }
  messen(); const t = w.setInterval(messen, alle), auge = w.MutationObserver ? new w.MutationObserver((l) => { if (barreDrin(l)) messen() }) : null
  if (auge) auge.observe(w.document.body, { childList: true, subtree: true, characterData: true })
  if (w.addEventListener) w.addEventListener('resize', messen)
  return () => { w.clearInterval(t); if (z) { delete z.dataset.oben; z.style.removeProperty('--zwl-oben') } if (auge) auge.disconnect(); if (w.removeEventListener) w.removeEventListener('resize', messen) }
}
