// ============================================================
//  NUIT 1121 (M8.lnw) — LE BROUILLON REFUSÉ REVIENT AU FORMULAIRE.
//
//  Le Sakra écrit sa journée sans réseau ; au rejeu le serveur la refuse. Le
//  magasin local « abgelehnt » garde l'entrée ENTIÈRE (repository.js), mais la
//  feuille rouverte ne la lisait pas : « Vom Server abgelehnt: … » au-dessus
//  d'un formulaire VIDE, et « Verstanden » effaçait le seul exemplaire du texte.
//
//  Sous la clé (AUS par défaut — AUS = aujourd'hui, octet pour octet) : la
//  feuille rouverte reprend le texte refusé ; il se corrige et se renvoie ;
//  l'envoi réussi (ou remis en file) solde le refus.
//  Fichier à part : la feuille et le repository gardent leurs lignes.
//  Fiche : docs/schalter/bautagebuch-abgelehnt-entwurf-1121.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const BAUTAGEBUCH_ABGELEHNT_ENTWURF_SCHALTER = "bautagebuch:abgelehnt_entwurf_1121";

/** L'entrée refusée de CE lieu, si elle porte encore son texte — sinon null. Pur, hors la clé. */
export function abgelehnterEntwurf(liste, schluessel) {
  if (!schalterAn(BAUTAGEBUCH_ABGELEHNT_ENTWURF_SCHALTER)) return null;
  const x = (Array.isArray(liste) ? liste : []).find((y) => y && y.schluessel === schluessel) || null;
  return x && x.eintrag && typeof x.eintrag === "object" ? x : null;
}
