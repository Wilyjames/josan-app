// ============================================================
//  M10-C5 (04.12.2026, équipe C Offenbach) — décision M10 pt 53 : « le numéro F/K/L/M apparaît dans l'en-tête du document LN
//  (même numéro qu'objet, fichier, journal) ». Le numéro est dans `dok.lnNummer` (tiré par le serveur) ; l'en-tête du gabarit
//  lit le champ `lnNr` (« Bleibt leer: die Nummer vergibt das Büro »), jamais rempli → en-tête vide à l'écran et au PDF.
//  Clé CLIENT `ln:nummer_kopf_1204`, AUS = hier. AN : un champ `lnNr` VIDE se lit comme `lnNummer` (une valeur saisie gagne).
//  Lecteur pur de la carte (lib/schalterKarte.js) : aucun import lourd dans lib/dokument/objekt.js.
//  Fiche : docs/schalter/ln-nummer-kopf-1204.md.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const LN_NUMMER_KOPF_SCHALTER = "ln:nummer_kopf_1204";
const NUMMER_RE = /^[A-Z]-\d{4}-\d{4,}$/;

/** Le numéro à montrer dans le champ d'en-tête `name` d'un document, ou null (= rien ne change). */
export function lnNummerFuerKopf(dok, name) {
  if (name !== "lnNr" || !dok || typeof dok !== "object") return null;
  const n = typeof dok.lnNummer === "string" ? dok.lnNummer.trim() : "";
  if (!NUMMER_RE.test(n)) return null;
  try { return schalterAn(LN_NUMMER_KOPF_SCHALTER) ? n : null; } catch { return null; }
}
