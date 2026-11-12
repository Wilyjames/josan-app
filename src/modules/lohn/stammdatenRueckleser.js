// ============================================================
//  12.11.2026 · M1.ba-03b · L21 (audit M2 docs/AUDIT-1111/lohn.md, BLOQUANTE, volet écran) —
//  LE RÉGLAGE DE PAIE EST RELU AVANT DE DIRE « GESPEICHERT ».
//  La Lohnbuchhaltung pose un réglage rangé dans `app:stammdaten` (azkModus, …) : le serveur peut répondre
//  « ok », monter la version et ne RIEN écrire (projection du groupe lohn, porteur chef-serveur-2).
//  `setStammdaten` ne rejette jamais (K4-PLUS). L'écran relit donc la clé APRÈS l'écriture et compare :
//  « gespeichert » seulement si la valeur relue est la valeur posée ; sinon il le dit. Lecture tombée :
//  « nicht prüfbar », jamais un succès affirmé.
// ============================================================
import { mindestStammdatenLesen } from "./mindestGrund.js";

/** Attend l'écriture, relit `app:stammdaten`, rend "ok" | "verloren" | "unpruefbar".
 *  `pruefe(sdFrisch)` → true si la valeur voulue est bien là. `lesen` : injection de banc. */
export async function stammdatenRueckpruefen(schreiben, pruefe, { lesen = mindestStammdatenLesen } = {}) {
  try { await schreiben; } catch { return "verloren"; }
  let frisch = null;
  try { frisch = await lesen(); } catch { frisch = null; }
  if (!frisch || typeof frisch !== "object") return "unpruefbar";
  let ok = false;
  try { ok = !!pruefe(frisch); } catch { ok = false; }
  return ok ? "ok" : "verloren";
}
