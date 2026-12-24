// ============================================================
//  REVUE bestaetigung · 11.11.2026 · D1 — TRANCHÉ (délégation du 10.11).
//
//  La clef d'ENVOI d'une transcription (UnbestaetigtBoard `erfasse`, D-IDEM
//  et BUGS-947 S096-2) était gardée par (semaine · nom · étendue · Schicht).
//  Quand la validation d'un « ✓ » échouait (mois clos, réseau), la clef
//  restait vivante ; le « ✕ » suivant, pour la même Schicht, repartait avec
//  la MÊME clef — la porte `erfassen` rendait le premier retour (« bestätigt »)
//  et la validation écrivait « bestätigt » à la place du refus dit.
//  La RÉPONSE fait partie de l'envoi : un second essai du même geste garde
//  sa clef (rien n'est posé deux fois), une réponse différente en a une autre.
// ============================================================
import { namensSchluessel } from "../../lib/format.js";

export const rufSchluesselFuer = ({ tag, name, maId, umfang, schichtKey, antwort }) =>
  `${tag}|${namensSchluessel(name)}|${umfang}|${schichtKey || ""}|${antwort === "abgelehnt" ? "abgelehnt" : "bestaetigt"}${maId ? `|${maId}` : ""}`;

//  M10-B1 (04.12.2026) — ET LA RÉPONSE OPPOSÉE PERD SA CLEF. ✓ dont la
//  validation échoue (clef ✓ vivante), puis ✕ validé, puis ✓ quand l'homme se
//  ravise : le troisième geste reprenait la clef du premier, `erfassen` rendait
//  le PREMIER retour (horodaté avant le ✕) et la validation le sautait — la
//  Schicht restait rouge. Une réponse différente invalide la clef de l'autre ;
//  le même geste rejoué garde la sienne (D-IDEM inchangé).
export const rufGegenSchluesselFuer = ({ antwort, ...rest }) =>
  rufSchluesselFuer({ ...rest, antwort: antwort === "abgelehnt" ? "bestaetigt" : "abgelehnt" });
