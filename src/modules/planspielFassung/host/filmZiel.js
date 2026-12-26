// JUMEAU-1 · 25.12.2026 — « In der Stadt ansehen » (bande « Live ») : la minute où la ville doit s'ouvrir (« Letzte 5 Stunden », ordre du Chef vers 22:30).
//  Celui qui ouvre la ville pose la minute juste avant ; la ville la prend une seule fois, dès qu'elle est à l'écran. Rien n'est écrit, rien n'est gardé après.
import { filmAn } from '../direkt/filmSchalter.js'

let ziel = null; const hoerer = new Set()
/** am : l'instant de la ligne (ms). → false quand le film est éteint ou l'instant illisible : alors rien ne se passe. */
export function filmZielSetzen(am, an = filmAn) { const t = Number(am); if (!an() || !Number.isFinite(t) || t <= 0) return false; ziel = t; for (const f of [...hoerer]) f(); return true }
/** La ville la prend, une fois. */
export function filmZielNehmen() { const t = ziel; ziel = null; return t }
export function filmZielHoeren(f) { hoerer.add(f); return () => { hoerer.delete(f) } }
