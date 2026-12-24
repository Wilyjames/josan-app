// JUMEAU-3 (24.12.2026, COORD 18:39) — la cloche « N Punkte gehen nicht weiter … Die Gründe stehen in der Zwilling-Steuerung » ouvre DIRECTEMENT
// « Warum geht es nicht weiter? ». Le clic de la cloche (notifications/glockeWeg.js) note l'intention ; la page (Host.jsx) la prend une fois,
// ouvre « Alle weiteren Einstellungen » et descend sur la carte. Sans stockage : la page s'ouvre comme avant, la ligne du haut reste (un clic).
const KEY = "zwilling:stau_absicht";
export const STAU_GLOCKE_TYP = "zwilling_stau";
/** La cloche parle-t-elle des points qui ne vont pas plus loin ? */
export const istStauGlocke = (n) => !!n && (n.typ === STAU_GLOCKE_TYP || n.quelle_id === STAU_GLOCKE_TYP);
export function stauAbsichtSetzen() { try { sessionStorage.setItem(KEY, String(Date.now())); } catch { /* sans stockage : rien de plus */ } }
/** Une fois, et seulement si le clic date de moins d'une minute (un vieux reste ne fait pas bouger la page). */
export function stauAbsichtNehmen(jetzt = Date.now()) {
  try { const t = Number(sessionStorage.getItem(KEY)); if (!t) return false; sessionStorage.removeItem(KEY); return jetzt - t >= 0 && jetzt - t < 60000; } catch { return false; }
}
