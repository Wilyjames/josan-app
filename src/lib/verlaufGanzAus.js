// ============================================================
//  HOTFIX 15.11.2026 · ordre du propriétaire : « Enlève la fonction de l'historique, enlève-la complètement ».
//  read_from["verlauf:ganz"] = "aus" → l'app n'ÉCRIT plus et ne LIT plus le journal (Verlauf) :
//  logEreignis rend son entrée sans l'envoyer ; les lectures (table, KV, archive, nutzung) rendent vide.
//  RIEN n'est effacé au serveur (jamais de DELETE) : rallumer = retirer la clé.
//  Clé absente ou autre valeur : comme avant, à l'octet.
// ============================================================
import { readFromKarte, konfigZuletzt } from "../data/backendFlag.js";

export const VERLAUF_GANZ_SCHALTER = "verlauf:ganz";

export function verlaufGanzAus() {
  try { if (readFromKarte()[VERLAUF_GANZ_SCHALTER] === "aus") return true; } catch { /* carte illisible */ }
  try { const k = konfigZuletzt(); return !!(k && typeof k === "object" && k[VERLAUF_GANZ_SCHALTER] === "aus"); } catch { return false; }
}
