// ============================================================
//  A4 (24.12.2026) — après « An Lexoffice senden », l'écran dit ce que le SERVEUR a retenu, jamais plus « Nicht gesendet »
//  à tort. Vu au banc, avec un Lexoffice simulé : la réponse se perd en route → la feuille disait « Nicht gesendet. Grund:
//  TypeError: Failed to fetch » alors que la Freigabe était enregistrée et partait cinq minutes plus tard ; une deuxième
//  personne lisait la même chose ; un serveur muet laissait « Wird gesendet … » sans fin, « Abbrechen » gris.
//  Remède : une échéance (celle de la vérification, 30 s), puis UNE relecture de la ligne ; c'est elle qui juge.
//  Le serveur n'admet qu'une Freigabe par ligne (55000) et cherche le numéro avant tout POST : renvoyer ne double jamais.
//  Aucune clé (erreur certaine), aucune migration. PAIE : aucun lien.
// ============================================================
import { STRENG_FRIST_MS } from "./lexofficeStatus.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const FREI = new Set(["wartet", "fehler", "gesendet"]);          // libérée : elle part, ou elle est partie
const NOCH = new Set(["wartet_freigabe", "trocken", "aufgegeben"]);   // pas libérée
export const LESE_FRIST_MS = 8_000;

/** Une promesse sous échéance ; le minuteur ne survit jamais à la réponse. */
export function mitAntwortFrist(p, ms = STRENG_FRIST_MS) {
  let uhr = null;
  const zeit = new Promise((_, nein) => { uhr = setTimeout(() => nein(new Error("zeit")), ms); });
  return Promise.race([p, zeit]).finally(() => clearTimeout(uhr));
}
/** L'erreur vient-elle de la route (aucune réponse), et non d'un refus du serveur ? */
export function ohneAntwort(e) {
  return /^zeit$|failed to fetch|load failed|networkerror|network request failed|fetch failed|aborted/i.test(String((e && e.message) || e || ""));
}

/** L'erreur et l'état relu (undefined = relecture impossible) → { frei, text, grund }. Pure. */
export function freigabeUrteil(e, status) {
  const weg = ohneAntwort(e);
  if (FREI.has(status)) {
    return { frei: true, grund: "", text: weg ? "An Lexoffice freigegeben" : "Schon an Lexoffice freigegeben — es gelten die zuerst gesendeten Angaben" };
  }
  if (status === "bereits_in_lexoffice") return { frei: false, text: "Dieser Tankbeleg ist bereits in Lexoffice — nicht gesendet", grund: "" };
  if (status === undefined && weg) {
    return { frei: false, text: "Keine Antwort vom Server.", grund: "Ob der Tankbeleg schon freigegeben ist, steht noch nicht fest. Bitte noch einmal senden — er wird nicht doppelt angelegt." };
  }
  if (weg && NOCH.has(status)) return { frei: false, text: "Nicht gesendet.", grund: "Der Server hat nicht geantwortet. Bitte noch einmal senden." };
  return { frei: false, text: "Nicht gesendet.", grund: fehlerKlartext(String((e && e.message) || "")) };
}

/** L'état de CETTE unité, lu au serveur (jamais le cache) ; undefined si illisible. */
async function statusLesen(belegId, teilId) {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await mitAntwortFrist(supabase.from("kraftstoff_lexoffice_belege").select("teil_id,status").eq("beleg_id", belegId), LESE_FRIST_MS);
    if (error || !Array.isArray(data)) return undefined;
    const z = data.find((x) => (x.teil_id || null) === (teilId || null));
    return z ? z.status : undefined;
  } catch { return undefined; }
}
/** Après un échec de la Freigabe : relire, puis dire. Ne jette jamais. */
export async function freigabeKlaeren(belegId, teilId, e, lesen = statusLesen) {
  return freigabeUrteil(e, await lesen(belegId, teilId).catch(() => undefined));
}
