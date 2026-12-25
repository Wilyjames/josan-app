// LOTS-VILLE · 25.12.2026 — LE DOSSIER, DE L'APP À LA VILLE ET RETOUR (clé zwilling:dossier_1225, livrée AUS ; ordre du Chef, 01:48).
//  Aller  : zielLegen({ dossier }) (post.js) ; la ville le reçoit comme tout autre but ({ art: 'josan-ziel', ziel: { dossier, spaet? } }) et l'accuse.
//  Retour : { kanal: 'josan-planspiel', art: 'dossier-zurueck', dossier } → la mémoire partagée (dossierSpeicher1225.js), puis l'événement « josan-dossier-zurueck » de la fenêtre. Qui rouvre l'écran (Smart, Wily) l'arrête par preventDefault ; sinon l'app va à zurueck.view.
//  Jamais d'expiration muette : après dix minutes le dossier part avec `spaet`, la ville ouvre la vue entière et propose « Fall wiederfinden ».
import { schalterAn } from "../../../lib/schalterKarte.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import { dossierRein as vertragRein } from "../../../lib/zwilling/dossier1225.js";
import { dossierMerken } from "../../../lib/zwilling/dossierSpeicher1225.js";
import { DOSSIER_SCHALTER } from "../direkt/dossierSchalter.js";

const ANTWORT_WORT = { bereit: "Bereit", bedingung: "Mit Bedingung", gesperrt: "Gesperrt", ungeprueft: "Nicht geprüft" };   // les mots de dossierMachbarkeit1225.js, sans charger son calcul
export const DOSSIER_FRIST_MS = 10 * 60000, DOSSIER_ZURUECK = "dossier-zurueck", DOSSIER_EREIGNIS = "josan-dossier-zurueck";
export function dossierAn() { try { return schalterAn(DOSSIER_SCHALTER) === true; } catch { return false; } }

const T = (x, n) => (typeof x === "string" && x.trim() ? x.trim().slice(0, n) : "");
/** La Machbarkeit calculée par l'écran qui envoie (dossierMachbarkeit1225.js), déjà en mots : { wort, satz, hilft, um }. Le contrat ne la garde pas : elle ne vaut que pour cette ouverture. */
const machbarRein = (m) => (m && typeof m === "object" && Object.values(ANTWORT_WORT).includes(m.wort) ? { wort: m.wort, satz: T(m.satz, 300), hilft: T(m.hilft, 300), um: T(m.um, 20) } : null);
/** Un dossier du contrat (dossier1225.js), avec sa Machbarkeit s'il en a une ; null si ce n'en est pas un. */
export function dossierRein(d) { const r = vertragRein(d), m = r && machbarRein(d.machbar); return r && r.titel ? { ...r, ...(m ? { machbar: m } : {}) } : null; }
/** Le retour de la ville : l'événement d'abord ; personne ne l'a pris : l'écran d'où l'on venait. */
export function dossierHeim(roh, fenster = window, wer = null) {
  const d = dossierRein(roh); if (!d) return false; if (wer) dossierMerken(d, wer);   // la mémoire partagée : Smart et Wily relisent les choix faits dans la ville
  const e = new fenster.CustomEvent(DOSSIER_EREIGNIS, { detail: d, cancelable: true }); if (!fenster.dispatchEvent(e)) return true;
  if (!d.zurueck) return false;
  try { fenster.history.pushState(fenster.history.state, "", adresseBauen({ view: d.zurueck.view })); fenster.dispatchEvent(new fenster.PopStateEvent("popstate", { state: null })); return true; } catch { return false; }
}
