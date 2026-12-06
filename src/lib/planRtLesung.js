// ============================================================
//  06.12.2026 · M10-P (mission 21, point 1 ; défaut transmis par B1, audit des
//  circuits du 04.12, GRAND-CHANTIER/B/A-TRANSMETTRE.md) —
//  UNE RELECTURE TEMPS RÉEL QUI TOMBE NE RETIRE PLUS LA SEMAINE DE L'ÉCRAN.
//
//  App.jsx (cycle temps réel du plan, l.1700-1714 sur 4673161e5a) :
//    const w = await planungRepository.readWeek(tag, { basis: false })
//      .catch(e => { console.warn(…); return undefined; });
//    … setData(d => { … if (!w) { … retire la semaine … } … })
//  `undefined` (lecture TOMBÉE : timeout, réseau) était traité comme `null`
//  (semaine SUPPRIMÉE) : la semaine disparaissait de l'écran jusqu'au tick
//  suivant ou au rechargement. La base W2 est déjà protégée côté planung.js
//  (B1 @d91b0621c5 : planBasisUebernehmen ignore undefined).
//
//  AN : une lecture tombée n'applique RIEN (ni base, ni écran) ; `null`
//  (semaine supprimée) et une semaine lue s'appliquent comme hier.
//  AUS (défaut, carte illisible comprise) : toujours appliquée = l'app d'hier.
//  L'appelant est App.jsx : diff d'une ligne proposé à M3 (App.jsx intouchable
//  sans son accord) — `if (planRtLesungAnwendbar(w) && !inTipparbeit(tag) && …)`.
//  INTERRUPTEUR : `read_from["planung:rt_lesefehler_behalten_1206"] = "an"`.
//  Fiche : docs/schalter/planung-rt-lesefehler-behalten-1206.md
//  Banc : src/lib/__tests__/m10p-plan-rt-lesefehler-1206.test.js (vraies lignes d'App.jsx)
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const PLAN_RT_LESEFEHLER_SCHALTER = "planung:rt_lesefehler_behalten_1206";
export function planRtLesefehlerAn() { try { return schalterAn(PLAN_RT_LESEFEHLER_SCHALTER) === true; } catch { return false; } }

/** La réponse `w` d'une relecture temps réel s'applique-t-elle ?
 *  `undefined` = lecture tombée ; `null` = semaine supprimée ; objet = semaine lue.
 *  AN : non pour `undefined`, oui sinon. AUS : toujours oui (hier). */
export function planRtLesungAnwendbar(w) { return w !== undefined || !planRtLesefehlerAn(); }
