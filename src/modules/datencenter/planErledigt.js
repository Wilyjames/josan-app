// ============================================================
//  14.11.2026 · TRAIN 42 · B5 — « PLAN ERLEDIGT » SURVIT À LA FERMETURE.
//
//  LE DÉFAUT (preuves-k3-fn:109) : les étapes confirmées d'un plan d'action
//  vivaient dans le seul `useState` de `DatencenterSituationen`. Faire la
//  première étape, fermer l'écran, revenir : le plan se présentait vierge, et
//  l'on refaisait un geste déjà fait. L'item était SANS EFFET.
//
//  CE QUI EST RANGÉ, ET CE QUI NE L'EST PAS. Ici, un REPÈRE D'ÉCRAN : par plan
//  (`plan.id` — « vorschlag:… », « deckung:… », « auffaelligkeit:… ») la liste
//  des étapes déjà confirmées. Ce n'est PAS une preuve : la preuve d'une
//  étape, c'est le Verlauf et la porte qu'elle a franchie. On ne décide rien
//  d'après ce repère, on évite seulement de refaire deux fois le même geste.
//
//  SUR L'APPAREIL, ET PAR PROFIL. `localStorage`, comme la mise de côté des
//  anomalies (`zurueckstellung.js`), et la clé porte le profil : sur un poste
//  partagé, le repère de l'un n'est pas celui de l'autre. Une marque PARTAGÉE
//  entre appareils demanderait une table, donc une migration — hors de ce
//  couloir ; c'est à demander à M4 si le propriétaire la veut.
//
//  UN STOCKAGE QUI REFUSE (navigation privée, données bloquées) NE FAIT RIEN
//  TOMBER : on lit une liste vide et l'écran se comporte comme avant.
//
//  L'INTERRUPTEUR `datencenter:plan_erledigt_bleibt` est ÉTEINT au 42 :
//  éteint, `planErledigtAnfang` rend toujours `[]` — l'écran d'aujourd'hui,
//  mot pour mot.
// ============================================================
import { verlaufAkteur } from "../../lib/verlauf.js";

/** L'interrupteur de B5 (carte `read_from`, valeur « an »). */
export const PLAN_ERLEDIGT_SCHALTER = "datencenter:plan_erledigt_bleibt";

const BASIS = "josan.datencenter.plan_erledigt";

/** La clé de cet appareil POUR CE PROFIL. */
export function planErledigtKey() {
  const a = verlaufAkteur();
  const p = a && a.drole ? String(a.drole).trim().replace(/[^\w-]/g, "_") : "";
  return `${BASIS}.${p || "ohne-profil"}`;
}

function alles() {
  try {
    const roh = JSON.parse(localStorage.getItem(planErledigtKey()) || "{}");
    return roh && typeof roh === "object" && !Array.isArray(roh) ? roh : {};
  } catch { return {}; }                       // stockage absent ou refusé : rien de rangé
}

function schreiben(o) {
  try { localStorage.setItem(planErledigtKey(), JSON.stringify(o)); return true; } catch { return false; }
}

/**
 *  Ce qui est DÉJÀ fait sur ce plan, à son ouverture. `an` vient de
 *  l'interrupteur : éteint, toujours `[]` (le comportement d'aujourd'hui).
 */
export function planErledigtAnfang(planId, an) {
  if (!an || !planId) return [];
  const l = alles()[String(planId)];
  return Array.isArray(l) ? l.filter((x) => typeof x === "string") : [];
}

/** Marquer une étape faite. Deux fois la même ne la compte qu'une fois. */
export function planErledigtMerken(planId, schrittId) {
  if (!planId || !schrittId) return false;
  const o = alles(), k = String(planId);
  const l = Array.isArray(o[k]) ? o[k] : [];
  if (l.includes(String(schrittId))) return true;
  return schreiben({ ...o, [k]: [...l, String(schrittId)] });
}

/** Oublier un plan (il est clos, ou l'on veut le refaire depuis le début). */
export function planErledigtVergessen(planId) {
  if (!planId) return false;
  const o = alles(); const k = String(planId);
  if (!(k in o)) return true;
  const { [k]: _weg, ...rest } = o;            // eslint-disable-line no-unused-vars
  return schreiben(rest);
}
