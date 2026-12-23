// ============================================================
//  Z5 · 23.12.2026 — APRÈS LA SCHICHT, « HEUTE » MÈNE À « ZEITEN ERFASSEN ».
//  Joué avec une personne toute neuve : à 15:04, la Schicht finie, Heute proposait l'Unterweisung et la Verfügbarkeit,
//  jamais ses heures ; il fallait trouver Plan › sa Schicht › « Nach der Schicht », ou la tuile rouge de Stunden.
//  Clé `ma:zeiten_nach_schicht_1223` (fiche docs/schalter/ma-zeiten-nach-schicht-1223.md). AUS : la liste d'hier.
//  Rien n'est écrit ici : la ligne ouvre la saisie qui existe (Plan, abschnitt « ist »). Aucun calcul de paie.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { schichtPhase } from "./logic.js";

export const ZEITEN_NACH_SCHICHT = "ma:zeiten_nach_schicht_1223";
export const zeitenNachSchichtAn = () => { try { return schalterAn(ZEITEN_NACH_SCHICHT) === true; } catch { return false; } };

/** Les Schichten d'aujourd'hui déjà finies. `ist` : state:ist tel que l'app l'a lu (null = pas lu → rien à dire).
 *  Rend { zeilen, erledigt } : une ligne par Schicht sans heure saisie (ou refusée), le compte de celles déjà saisies. */
export function zeitenAufgaben({ heute = [], ist = null, zeit = new Date(), onSchicht = null, tt = (x) => x } = {}) {
  const zeilen = []; let erledigt = 0;
  if (!ist || typeof ist !== "object") return { zeilen, erledigt };
  for (const s of Array.isArray(heute) ? heute : []) {
    if (!s || !s.id || schichtPhase(s, zeit).phase !== "nach") continue;
    const rec = ist[s.id];
    if (rec && rec.st !== "abgelehnt") { erledigt += 1; continue; }
    zeilen.push({ id: "ist-" + s.id, g: 1, ic: "uhr", ton: "gelb", verb: rec ? "Zeiten neu erfassen" : "Zeiten erfassen",
      sub: [s.von && s.bis ? `${s.von} – ${s.bis}` : null, s.baustelle || null, rec ? tt("Ist abgelehnt") : null].filter(Boolean).join(" · "),
      due: "nach der Schicht", tuer: onSchicht ? () => onSchicht({ ...s, abschnitt: "ist" }) : null });
  }
  return { zeilen, erledigt };
}
