// ============================================================
//  PLANSPIEL-FASSUNG · HÔTE — LA LECTURE GARDÉE, DEMANDÉE AVANT LE CLIC (C2-PLAN-BILD, 23.12.2026). « Mein Zwilling » est ouvert, l'app est au repos : la dernière lecture
//  de ce compte (letzte.js) et le code du cadre arrivent d'avance. Au clic, la ville est déjà là, ou sa demande est en route, seule.
//  En mémoire seulement, prise une fois, jamais plus vieille que FRISCH_MS, oubliée à la déconnexion. Même droit qu'à l'ouverture : qui ne voit pas les montants n'a pas de lecture gardée.
// ============================================================
import { letzteNeu } from './letzte.js'
import { ichVon } from '../direkt/ich.js'
import { siehtBetraege } from '../direkt/ohneBetraege.js'

export const FRISCH_MS = 300000
let V = null, wache = false
const marke = (wer, profil) => (wer ? `${wer}|${profil}` : null), darf = (profil) => { try { return siehtBetraege(ichVon(profil).k) } catch { return false } }, gilt = (k, jetzt) => !!V && V.k === k && jetzt - V.am < FRISCH_MS
export const vorabVergessen = () => { V = null }

/** Demande la lecture gardée. false : rien à demander (pas de compte, pas le droit, déjà en route). */
export function vorabHolen({ sb, wer, profil, neu = letzteNeu, jetzt = Date.now() }) {
  const k = marke(wer, profil); if (!k || !darf(profil) || gilt(k, jetzt)) return false
  if (!wache && sb && sb.auth) { wache = true; sb.auth.onAuthStateChange((e) => { if (e === 'SIGNED_OUT') vorabVergessen() }) }
  const L = neu(sb), v = { k, am: jetzt, L, p: null }; V = v; v.p = L.holen().catch(() => null).then((l) => { if (!l && V === v) V = null; return l }); return true
}
/** Ce que la bühne reçoit : { holen, ablegen } ; le premier `holen` prend ce qui est déjà en route. */
export function letzteMitVorab({ sb, wer, profil, neu = letzteNeu, jetzt = Date.now() }) {
  const k = marke(wer, profil); if (!k || !gilt(k, jetzt)) return neu(sb)
  const v = V; V = null; let erst = v.p; return { ...v.L, holen: () => { const p = erst || v.L.holen(); erst = null; return p } }
}
