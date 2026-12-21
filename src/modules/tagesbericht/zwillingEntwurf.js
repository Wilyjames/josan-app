// ============================================================
//  ZWILLING · LE BROUILLON PROPOSÉ (M10, 03.12 ; contrat commun des lots L, R et QV-2/Entlastung).
//  Un lot qui PROPOSE un réglage (L « Apprendre » : délai depuis la médiane mesurée, paliers d'escalade, étape déplaçable ;
//  QV-2 « Entlastung Einsatzleitung » : porteur proposé) ne l'applique JAMAIS : il fabrique un brouillon `entwurfNeu(...)`
//  et le TEND au lot R (`entwurfOeffnen`). Le lot R (clé zwilling:rejeu_reglage_1203) l'écoute (`entwurfAbonnieren` /
//  `entwurfAktuell`), le rejoue sur les 4 dernières semaines réelles (lecture seule) et seule l'action « Übernehmen » de la
//  Leitung écrit (versionné, annulable, droit jugé au serveur).
//  Personne n'écoute (lot R éteint) : `entwurfOeffnen` rend false et rien ne se passe — l'appelant le dit (« nicht verfügbar »).
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Ids et nombres, aucun nom de personne, aucune donnée de paie.
// ============================================================
const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);

/** Ce qu'un brouillon peut changer. frist : jours ouvrés (entier 0…365) d'une étape ; traeger : funktion_id d'une étape ;
 *  stufe : niveau 0…3 d'un Ablauf / d'une étape / d'un signal ; eskalation : paliers (liste ordonnée de PALIER_NAMEN ; lot G2 : ou de { palier, nach_werktagen }) ;
 *  signal_schwelle : seuil d'un signal (entier ≥ 0). */
export const ENTWURF_ARTEN = Object.freeze(["frist", "traeger", "stufe", "eskalation", "signal_schwelle"]);
/** D'où vient le brouillon. */
export const ENTWURF_QUELLEN = Object.freeze(["lernen", "entlastung", "hand"]);

/** lot G2 (M10 04.12) : un palier d'une chaîne réelle { palier, nach_werktagen } (la forme fine est jugée au serveur). */
const stufeOk = (p) => istObj(p) && typeof p.palier === "string" && txt(p.palier).length > 0 && Number.isInteger(p.nach_werktagen) && p.nach_werktagen >= 1 && p.nach_werktagen <= 60;
function wertOk(art, wert) {
  if (art === "frist") return Number.isInteger(wert) && wert >= 0 && wert <= 365;
  if (art === "traeger") return typeof wert === "string" && txt(wert).length > 0 && txt(wert).length <= 120;
  if (art === "stufe") return Number.isInteger(wert) && wert >= 0 && wert <= 3;
  if (art === "eskalation") return Array.isArray(wert) && wert.length > 0 && wert.length <= 4 && (wert.every((p) => typeof p === "string" && txt(p).length > 0)
    || wert.every(stufeOk));   // lot G2 (M10 04.12) : ou des paliers avec jours { palier, nach_werktagen } (clé zwilling:eskalation_1204)
  if (art === "signal_schwelle") return Number.isInteger(wert) && wert >= 0 && wert <= 100000;
  return false;
}

/** → un brouillon GELÉ ou null (forme invalide). `ablaufId` obligatoire sauf pour un signal ; `nr` = n° de l'étape (entier) ou null
 *  (tout l'Ablauf) ; `beleg` = la preuve mesurée, des nombres seulement ({ median_wt, n, tage, … }), recopiée telle quelle. */
export function entwurfNeu({ art, ablaufId = null, nr = null, signal = null, wert, quelle = "hand", beleg = null, alt = null } = {}) {
  if (!ENTWURF_ARTEN.includes(art) || !ENTWURF_QUELLEN.includes(quelle) || !wertOk(art, wert)) return null;
  const a = txt(ablaufId) || null; const s = txt(signal) || null;
  if (!a && !s) return null;
  if (nr !== null && !Number.isInteger(nr)) return null;
  const b = istObj(beleg) ? Object.freeze(Object.fromEntries(Object.entries(beleg).filter(([, v]) => v === null || typeof v === "number" || typeof v === "string" || typeof v === "boolean"))) : null;
  return Object.freeze({ art, ablaufId: a, nr, signal: s, wert: Array.isArray(wert) ? Object.freeze(wert.map((p) => (istObj(p) ? Object.freeze({ palier: txt(p.palier), nach_werktagen: p.nach_werktagen }) : p))) : wert, quelle, beleg: b, alt: alt === undefined ? null : alt });
}

/** La clé d'un brouillon (même élément, même art). */
export const entwurfSchluesselVon = (e) => (e ? `${e.art}|${e.ablaufId || ""}|${e.nr == null ? "" : e.nr}|${e.signal || ""}` : "");

// ---- le canal (mémoire de la page, aucun stockage, aucun appel) ----
let aktuell = null;
const hoerer = new Set();

/** Tend un brouillon au lot R. → true si quelqu'un l'a reçu ; false sinon (lot R éteint / pas monté) : rien n'est gardé. */
export function entwurfOeffnen(entwurf) {
  if (!entwurf || !ENTWURF_ARTEN.includes(entwurf.art) || hoerer.size === 0) return false;
  aktuell = entwurf;
  for (const h of [...hoerer]) { try { h(); } catch { /* un écouteur en panne n'arrête pas les autres */ } }
  return true;
}
/** Le brouillon en attente (ou null). */
export const entwurfAktuell = () => aktuell;
/** Le lot R a pris (ou jeté) le brouillon. */
export function entwurfLeeren() { if (aktuell === null) return; aktuell = null; for (const h of [...hoerer]) { try { h(); } catch { /* idem */ } } }
/** S'abonner (forme de useSyncExternalStore) : rend la fonction de désabonnement. */
export function entwurfAbonnieren(h) { hoerer.add(h); return () => { hoerer.delete(h); }; }
/** Pour les bancs. */
export function _bancEntwurfZuruecksetzen() { aktuell = null; hoerer.clear(); }
