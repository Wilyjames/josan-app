// ============================================================
//  V2-MZ · Lot C2 · warum/adresse.js — le lien planning ↔ dossier (concept 10.1) : « un lien depuis le planning doit
//  rouvrir le dossier avec la date, le chantier et la vacation sélectionnés ».
//  Le lien est un paramètre de requête `?v2fall=<lien du cas>` (jamais le # : la bibliothèque d'auth le consomme, cf.
//  lib/ankunft.js). L'écran qui porte ce verdict (Wochenplan copie ou réel, Lage) ouvre la ligne du cas, « Warum? » ouvert,
//  avec « aktuell » ou « veraltet » + le résumé des changements ; un cas invisible : une phrase, aucun libellé.
//  Au retour, le paramètre est retiré (history.replaceState : aucun rechargement, rien n'est écrit ailleurs).
//  Clé concept:v2_warum_1218 : AUS → aucune lecture de l'adresse, tout rend null / l'état d'hier.
// ============================================================
import { warumAn } from "./schalter.js";
import { fallLink, fallLinkLesen } from "./modell.js";
import { linkAdresse } from "../../../../lib/navigation/adresse.js";

export const FALL_PARAM = "v2fall";
const fensterStd = () => (typeof window !== "undefined" ? window : null);

/**
 * L'adresse complète du cas (même page, paramètre v2fall). Ouverte à froid, une page autre que l'accueil n'existe que par
 * la marque `?ort=` de la coque (lib/navigation/adresse.js#linkAdresse) : `/plan?v2fall=…` retombait sur l'accueil.
 */
export function fallUrl(v, fenster = fensterStd()) {
  const l = fallLink(v);
  if (!l) return "";
  const loc = fenster && fenster.location;
  const pfad = (loc && loc.pathname) || "/", fall = `${FALL_PARAM}=${encodeURIComponent(l)}`;
  if (!loc) return `?${fall}`;
  return pfad === "/" ? `${loc.origin || ""}/?${fall}` : `${loc.origin || ""}${linkAdresse(pfad)}&${fall}`;
}

/** Le lien porté par une chaîne de requête (« ?a=1&v2fall=… ») → l'objet lu, ou null. Pur. */
export function fallAusSuche(search = "") {
  try {
    const p = new URLSearchParams(String(search || "").replace(/^\?/, ""));
    const s = p.get(FALL_PARAM);
    return s ? fallLinkLesen(s) : null;
  } catch { return null; }
}

/** Le lien de l'adresse actuelle — clé AUS : null, l'adresse n'est même pas lue. */
export function fallAusAdresse(fenster = fensterStd(), an = warumAn) {
  if (!an() || !fenster || !fenster.location) return null;
  return fallAusSuche(fenster.location.search);
}

/** L'id du verdict visé par l'adresse (ou null). */
export const fallZielId = (fenster = fensterStd(), an = warumAn) => { const l = fallAusAdresse(fenster, an); return l ? l.id : null; };

/**
 * La ligne à ouvrir au départ : `paare` = [[clé de ligne, id du verdict]] ; → la clé dont le verdict est visé, sinon null.
 * Sert d'état initial (`useState(() => fallStart(…))`) : clé AUS → null, l'état d'hier.
 */
export function fallStart(paare = [], fenster = fensterStd(), an = warumAn) {
  const id = fallZielId(fenster, an);
  if (!id) return null;
  const p = (Array.isArray(paare) ? paare : []).find((x) => x && x[1] === id);
  return p ? p[0] : null;
}

/** Retire `v2fall` de l'adresse sans recharger (au retour). Ne lève jamais. */
export function fallAdresseVergessen(fenster = fensterStd()) {
  try {
    if (!fenster || !fenster.location || !fenster.history || typeof fenster.history.replaceState !== "function") return false;
    const u = new URL(fenster.location.href);
    if (!u.searchParams.has(FALL_PARAM)) return false;
    u.searchParams.delete(FALL_PARAM);
    fenster.history.replaceState(fenster.history.state, "", `${u.pathname}${u.search}${u.hash}`);
    return true;
  } catch { return false; }
}
