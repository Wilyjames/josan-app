// ============================================================
//  V2 · PROPAGATION · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-B, lot 23, 18.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 12.1 (événements), 12.3 (escalade à l'échéance). Le moteur (ereignisse.js, dossier.js, benachrichtigung.js) laisse
//  la `frist` d'un événement « à l'appelant » : un événement sans frist n'est JAMAIS escaladé. Ce fichier AJOUTE seulement le
//  délai par défaut de chaque événement, tiré du type de signal V2 qui porte le même fait (signale1216/signalPlan.js, données
//  pures, sans import). Aucun fichier existant n'est modifié : moteur aktiviert, sortie identique clé AUS (personne n'importe
//  ce fichier) ; une frist donnée par l'appelant n'est jamais remplacée.
//  Frist en Std. → minutes exactes depuis `zeit` de l'événement. Frist en Werktage (RP) → laissée au système des signaux :
//  le calendrier des jours fériés passe par la paie (lib/feiertagListe → lib/lohn), la V2 ne le lit pas ; le texte le dit.
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — anfrage, auftrag_geaendert, lv_knapp, rechnung, baustellenende : aucun délai
//  posé, aucune escalade automatique.
//  PUR : importe ./ereignisse.js et ../../signale1216/signalPlan.js (données).
// ============================================================
import { ereignisNormalisieren } from "./ereignisse.js";
import { signalVon } from "../../signale1216/signalPlan.js";

/** Événement V2 → type de signal V2 qui porte le même fait (source de la frist et du destinataire). null = pas de défaut. */
export const EREIGNIS_SIGNAL = Object.freeze({
  nicht_verfuegbar: "ma_absage",                 // signalPlan.js:132 « Absage eines Mitarbeiters » → einsatzleiter, 4 Std.
  schicht_verschoben: "fahrt_nach_planaenderung", // signalPlan.js:156 → fahrgemeinschaft, 8 Std.
  fahrer_fehlt: "fahrgemeinschaft_problem",       // signalPlan.js:158 → fahrgemeinschaft, 4 Std.
  panne: "fz_panne",                              // signalPlan.js:96 → fuhrpark, 4 Std.
  material_fehlt: "material_nicht_bereit",        // signalPlan.js:279 → material, 8 Std.
  unterkunft_weg: "unterkunft_problem",           // signalPlan.js:114 → unterkunft, 8 Std.
  terrain_alarm: "ma_notfall",                    // signalPlan.js:168 → einsatzleiter, 1 Std.
  nachweis_ablauf: "nachweis_blockiert_einsatz",  // signalPlan.js:242 → verwaltung, 1 Werktag
  schicht_ende: "ln_fehlt",                       // signalPlan.js:189 → lnb, 2 Werktage
  ln_abgelehnt: "ln_klaerung",                    // signalPlan.js:193 → lnb, 2 Werktage
  aufnahme: null,                                 // aucun type de signal avec frist pour l'aufnahme
  verantwortlich_fehlt: null,                     // traeger_ohne_recht : décision propre de l'Admin (eigene), sans frist
});

/** Projekte et Geld : manuel (ordre du Chef). Jamais de délai par défaut. */
export const MANUELL = Object.freeze(["anfrage", "auftrag_geaendert", "lv_knapp", "rechnung", "baustellenende"]);

/** Le délai par défaut d'un événement V2 (id de EREIGNISSE) : { typ, an, std|wt, minuten|null, text, quelle } ou null. */
export function standardFrist(defId) {
  if (MANUELL.includes(defId)) return { typ: null, minuten: null, text: "Lohn/Projekte: manuell, auf Wunsch des Chefs", quelle: "PROMPT-COMPTE-2 §2bis" };
  const typ = EREIGNIS_SIGNAL[defId];
  const s = typ ? signalVon(typ) : null;
  if (!s || !s.frist) return null;
  const std = Number.isFinite(s.frist.std) ? s.frist.std : null;
  const wt = Number.isInteger(s.frist.wt) ? s.frist.wt : null;
  return Object.freeze({
    typ, an: [...s.an], std, wt, minuten: std != null ? Math.round(std * 60) : null,
    text: std != null ? `Frist ${String(std).replace(".", ",")} Std.` : `Frist ${wt} ${wt === 1 ? "Werktag" : "Werktage"} (RP), gezählt vom Signalsystem`,
    quelle: `signale1216/signalPlan.js « ${typ} »`,
  });
}

/**
 * Les événements reçus, normalisés, avec la frist par défaut quand l'appelant n'en donne pas :
 * frist = zeit + délai (Std.) ; sans `zeit` lisible ou délai en Werktage → frist reste null (jamais inventée).
 * Chaque événement porte `voreingestellt` (["frist"] ou []) et `fristQuelle`.
 */
export function ereignisseEingestellt(roh = []) {
  const out = [];
  for (const x of Array.isArray(roh) ? roh : []) {
    const e = x && x.def ? x : ereignisNormalisieren(x);
    if (!e) continue;
    if (Number.isInteger(e.frist)) { out.push({ ...e, voreingestellt: [], fristQuelle: "Aufrufer" }); continue; }
    const f = standardFrist(e.def);
    if (f && f.minuten != null && Number.isInteger(e.zeit)) out.push({ ...e, frist: e.zeit + f.minuten, voreingestellt: ["frist"], fristQuelle: f.quelle });
    else out.push({ ...e, voreingestellt: [], fristQuelle: f ? f.text : "keine Standardfrist" });
  }
  return out;
}
