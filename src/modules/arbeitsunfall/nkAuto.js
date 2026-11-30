// ============================================================
//  AUDIT L6 · VAGUE 2 (30.11.2026) · C26 — UN ARBEITSUNFALL GRAVE OUVRE SA NICHTKONFORMITÄT.
//
//  Quand la Verwaltung (ou le Lohn) traite une déclaration du Verbandbuch et que l'accident a
//  entraîné une Arbeitsunfähigkeit ou une BG-Unfallanzeige erstattet, une Nichtkonformität
//  « ereignis » s'ouvre au registre (lib/audit/nichtkonformitaeten.js#erfassen) : la cause se
//  traite là où se traitent les écarts (évaluation QM, mesures, efficacité).
//
//  RIEN DE MÉDICAL NE SORT DU VERBANDBUCH : ni personne, ni Hergang, ni Körperteil, ni le mot AU ;
//  le dossier porte la Baustelle, le jour de l'accident et une référence (arbeitsunfall:<id>) que
//  seul un lecteur du Verbandbuch sait ouvrir. Un même accident n'ouvre qu'UN dossier (le refus
//  « schon_erfasst » du registre) ; tout refus est avalé : le traitement du Verbandbuch, lui,
//  est déjà écrit et ne dépend jamais de cette suite.
//
//  Interrupteur : read_from["arbeitsunfall:nk_auto_1130"] = "an". AUS (défaut, carte illisible) : rien.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const NK_AUTO_SCHALTER = "arbeitsunfall:nk_auto_1130";
export const NK_AUTO_TITEL = "Arbeitsunfall — Ursache klären";
export function nkAutoAn() { try { return schalterAn(NK_AUTO_SCHALTER) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v).trim());
const tagBerlin = (iso) => { const d = new Date(iso); return isNaN(d) ? null : d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }); };

/** Pure : la saisie à faire pour cette ligne du Verbandbuch, ou null. */
export function nkAusUnfall(z) {
  if (!z || !txt(z.id) || !txt(z.baustelle)) return null;
  if (!(z.arbeitsunfaehig === true || z.bg_anzeige === "erstattet")) return null;
  const tag = tagBerlin(z.unfall_am);
  return {
    herkunft: "ereignis",
    herkunftRef: "arbeitsunfall:" + txt(z.id),
    ziel: { art: "baustelle", id: txt(z.baustelle), bezeichnung: txt(z.baustelle) },
    titel: NK_AUTO_TITEL,
    beschreibung: `Aus dem Verbandbuch${tag ? " (Arbeitsunfall vom " + tag + ")" : ""}. Einzelheiten nur im Verbandbuch.`,
  };
}

/** Après un traitement réussi : ouvre la NK si la clé est AN et la ligne le demande. Ne lève jamais. */
export async function nkNachBearbeitung(z, { an = nkAutoAn, repo = null } = {}) {
  try {
    if (!an()) return null;
    const satz = nkAusUnfall(z);
    if (!satz) return null;
    const r = repo || (await import("../../lib/audit/nichtkonformitaeten.js")).nichtkonformitaetenRepository;
    return await r.erfassen(satz);
  } catch (e) { console.warn("[arbeitsunfall] NK", e); return null; }
}
