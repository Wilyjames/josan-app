// LOTS-VILLE · 25.12.2026 — LE DOSSIER, DE L'APP À LA VILLE ET RETOUR (clé zwilling:dossier_1225, livrée AUS ; ordre du Chef, 01:48).
//  Aller  : zielLegen({ dossier }) (post.js) ; la ville le reçoit comme tout autre but ({ art: 'josan-ziel', ziel: { dossier, spaet? } }) et l'accuse.
//  Retour : { kanal: 'josan-planspiel', art: 'dossier-zurueck', dossier } → l'événement « josan-dossier-zurueck » de la fenêtre. Qui rouvre l'écran (Smart, Wily) l'arrête par preventDefault ; sinon l'app va à zurueck.view.
//  Jamais d'expiration muette : après dix minutes le dossier part avec `spaet`, la ville ouvre la vue entière et propose « Fall wiederfinden ».
import { schalterAn } from "../../../lib/schalterKarte.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";

export const DOSSIER_SCHALTER = "zwilling:dossier_1225", DOSSIER_FRIST_MS = 10 * 60000, DOSSIER_ZURUECK = "dossier-zurueck", DOSSIER_EREIGNIS = "josan-dossier-zurueck";
export function dossierAn() { try { return schalterAn(DOSSIER_SCHALTER) === true; } catch { return false; } }

const T = (x, n) => (typeof x === "string" && x.trim() ? x.trim().slice(0, n) : ""), L = (x) => (Array.isArray(x) ? x : []);
const MODI = new Set(["jetzt", "verlauf", "simulation", "vorschau"]), TAG = /^\d{4}-\d\d-\d\d$/, UHR = /^\d\d:\d\d$/;
const ding = (x) => { const id = T(x && x.id, 200); return id ? { id, ...(TAG.test(x.tag || "") ? { tag: x.tag } : {}), ...(UHR.test(x.von || "") ? { von: x.von } : {}), ...(UHR.test(x.bis || "") ? { bis: x.bis } : {}), ...(T(x.funktion, 60) ? { funktion: T(x.funktion, 60) } : {}), gewaehlt: x.gewaehlt !== false } : null; };
/** Un dossier de la forme convenue (dossier1225.js), rien d'autre ; null si ce n'en est pas un. */
export function dossierRein(d) {
  if (!d || typeof d !== "object" || !T(d.id, 200) || !T(d.titel, 200)) return null;
  const z = d.zurueck && typeof d.zurueck === "object" && /^[a-z0-9_]{1,40}$/i.test(d.zurueck.view || "") ? { view: d.zurueck.view, ...(T(d.zurueck.reiter, 60) ? { reiter: T(d.zurueck.reiter, 60) } : {}), ...(d.zurueck.filter != null && JSON.stringify(d.zurueck.filter).length < 2000 ? { filter: JSON.parse(JSON.stringify(d.zurueck.filter)) } : {}), ...(Number.isFinite(d.zurueck.scroll) ? { scroll: d.zurueck.scroll } : {}) } : null;
  const m = d.machbar && typeof d.machbar === "object" && T(d.machbar.wort, 30) ? { wort: T(d.machbar.wort, 30), satz: T(d.machbar.satz, 300), hilft: T(d.machbar.hilft, 300), um: T(d.machbar.um, 20) } : null;
  return { id: T(d.id, 200), art: T(d.art, 40), titel: T(d.titel, 200), ort: T(d.ort, 120), dinge: L(d.dinge).slice(0, 200).map(ding).filter(Boolean), schritteAus: L(d.schritteAus).map((x) => T(x, 80)).filter(Boolean).slice(0, 40), variante: ["A", "B", "C"].includes(d.variante) ? d.variante : null, planFassung: ["string", "number"].includes(typeof d.planFassung) ? d.planFassung : null, gelesenAm: T(d.gelesenAm, 40) || null, modus: MODI.has(d.modus) ? d.modus : "jetzt", zurueck: z, ...(m ? { machbar: m } : {}) };
}
/** Le retour de la ville : l'événement d'abord ; personne ne l'a pris : l'écran d'où l'on venait. */
export function dossierHeim(roh, fenster = window) {
  const d = dossierRein(roh); if (!d) return false;
  const e = new fenster.CustomEvent(DOSSIER_EREIGNIS, { detail: d, cancelable: true }); if (!fenster.dispatchEvent(e)) return true;
  if (!d.zurueck) return false;
  try { fenster.history.pushState(fenster.history.state, "", adresseBauen({ view: d.zurueck.view })); fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null })); return true; } catch { return false; }
}
