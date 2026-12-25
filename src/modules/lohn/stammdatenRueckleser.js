// ============================================================
//  12.11.2026 · M1.ba-03b · L21 (audit M2 docs/AUDIT-1111/lohn.md, BLOQUANTE, volet écran) —
//  LE RÉGLAGE DE PAIE EST RELU AVANT DE DIRE « GESPEICHERT ».
//  La Lohnbuchhaltung pose un réglage rangé dans `app:stammdaten` (azkModus, …) : le serveur peut répondre
//  « ok », monter la version et ne RIEN écrire (projection du groupe lohn, porteur chef-serveur-2).
//  `setStammdaten` ne rejette jamais (K4-PLUS). L'écran relit donc la clé APRÈS l'écriture et compare :
//  « gespeichert » seulement si la valeur relue est la valeur posée ; sinon il le dit. Lecture tombée :
//  « nicht prüfbar », jamais un succès affirmé.
// ============================================================
import { mindestStammdatenLesen } from "./mindestGrund.js"; import { sGet } from "../../lib/storage.js"; import { LOHNSAETZE_KEY, lohnTeil } from "../../lib/lohnsaetze.js";

/** 25.12 (A6) : Zuschläge, Sätze und VMA liegen in `state:lohnsaetze`, nicht im Blatt der Stammdaten. Nur dort gelesen, hieß es nach einer gespeicherten Regel « NICHT gespeichert ». */
async function mitLohnsaetzen() { const sd = await mindestStammdatenLesen(); if (!sd || typeof sd !== "object") return sd; let ls; try { ls = await sGet(LOHNSAETZE_KEY, null); } catch { return null; } return { ...sd, ...lohnTeil(ls) }; }


/** Attend l'écriture, relit `app:stammdaten`, rend "ok" | "verloren" | "unpruefbar".
 *  `pruefe(sdFrisch)` → true si la valeur voulue est bien là. `lesen` : injection de banc. */
export async function stammdatenRueckpruefen(schreiben, pruefe, { lesen = mitLohnsaetzen } = {}) {
  try { if ((await schreiben) === ABGELEHNT) return "abgelehnt"; } catch { return "verloren"; }   // 25.12 : die Rückfrage hat « Abbrechen » gehört, nichts ging hinaus
  let frisch;
  try { frisch = await lesen(); } catch { frisch = null; }
  if (!frisch || typeof frisch !== "object") return "unpruefbar";
  let ok;
  try { ok = !!pruefe(frisch); } catch { ok = false; }
  return ok ? "ok" : "verloren";
}

/** 24.12 : ce que rend un écran qui a refusé lui-même (et l'a dit) : rien n'est parti, donc ni relecture, ni trace. */
export const ABGELEHNT = Object.freeze({ abgelehnt: true });

export const NICHT_GESPEICHERT_TEXT = "NICHT gespeichert — der Server hat die Änderung nicht übernommen. Bitte Admin informieren.";
/** L21 (M2 …m3pz, les 5 autres sites) : écrire, relire, puis SEULEMENT si la valeur est là (ou la relecture
 *  impossible) — `ok()` (journal, toast de succès). Sinon le toast rouge, et AUCUNE trace « geändert » au journal.
 *  Rend la promesse du statut. */
export function geprueftSchreiben(schreiben, pruefe, { ok = null, toast = null, was = "", lesen = undefined } = {}) {
  if (schreiben === ABGELEHNT) return Promise.resolve("abgelehnt");
  if (!schreiben || typeof schreiben.then !== "function") { if (typeof ok === "function") { try { ok("ohneZusage"); } catch { /* journal */ } } return Promise.resolve("ohneZusage"); }   // un écrivain sans promesse (banc, hors app) : rien à attendre, rien à relire — le geste d'avant
  return stammdatenRueckpruefen(schreiben, pruefe, lesen ? { lesen } : undefined).then((st) => {
    if (st === "verloren") { if (typeof toast === "function") toast(`${was ? was + " · " : ""}${NICHT_GESPEICHERT_TEXT}`, "err"); }
    else if (st !== "abgelehnt" && typeof ok === "function") { try { ok(st); } catch { /* le journal ne bloque jamais */ } }
    return st;
  });
}
