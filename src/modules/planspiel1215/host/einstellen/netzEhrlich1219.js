// ============================================================
//  ROUGES · 19.12.2026 — HOTFIX fix:planspiel_netzverlauf_ehrlich_1219 (AUS) : la Probe d'une ligne du Netz
//  (netz.signal.*, geste « netz ») dans l'onglet « Einstellen » du Planspiel, quand AUCUN Verlauf n'a été lu.
//  Le seul Verlauf accepté est le VRAI : la réponse de netz_zwilling_verlauf (steuerungRepository.verlauf(28)), lue par
//  quellenLeser.js. Rien n'est inventé ici, même marqué « Demo » (ordre du Chef ; le lot demo-netzverlauf baaa381171 est REFUSÉ).
//  AUS : null → la Probe d'avant, à l'octet.
//  AN  : sans Verlauf lu (null, réponse d'erreur { fehler }, liste, ou objet marqué demo) → « Kein Verlauf gelesen · Probe
//        nicht möglich. », ok: false, rien d'écrit, « Ja » fermé. Avant : « Die Steuerung konnte nicht geladen werden. » (13 lignes).
//        Avec un vrai Verlauf : null → la Probe du geste, inchangée.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { istFehler } from "../../../tagesbericht/repository.js";

export const FIX_PLANSPIEL_NETZVERLAUF_EHRLICH_SCHALTER = "fix:planspiel_netzverlauf_ehrlich_1219";
export const EHRLICH_TEXT = "Kein Verlauf gelesen · Probe nicht möglich.";

export const ehrlichAn = (f = schalterAn) => { try { return f(FIX_PLANSPIEL_NETZVERLAUF_EHRLICH_SCHALTER) === true; } catch { return false; } };

/** Le Verlauf est-il un vrai Verlauf lu ? Un objet, pas une liste, pas une réponse d'erreur, pas marqué demo. */
export function verlaufGelesen(v) {
  return !!v && typeof v === "object" && !Array.isArray(v) && !istFehler(v) && v.demo !== true;
}

/**
 * `zeile` : la ligne de l'onglet (gesteId) ; `quellen` : la porte « netz » ({ verlauf }) ; `wert` : la valeur essayée.
 * → null (AUS, autre geste, ou vrai Verlauf lu) ; sinon le refus honnête de la Probe.
 */
export function ehrlichProbe(zeile, quellen, wert, { schalter = schalterAn } = {}) {
  if (!ehrlichAn(schalter) || !zeile || zeile.gesteId !== "netz") return null;
  if (verlaufGelesen(quellen && quellen.verlauf)) return null;
  return { ok: false, geschrieben: false, satz: EHRLICH_TEXT, nein: EHRLICH_TEXT, id: "netz", wert };
}
