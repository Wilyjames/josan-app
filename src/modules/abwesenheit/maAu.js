// ============================================================
//  K3-FIX-MA-AU (Audit 30.10.2026, 02-H1 · 02-H3) — LA PIÈCE DU MITARBEITER.
//
//  02-H1 · Le formulaire promettait « Die AU kannst du auch später
//  nachreichen » ; la liste du Mitarbeiter n'avait aucun geste pour le faire —
//  seul le bureau (AbwesenheitenView, `AuFehlt`) le pouvait. La relance
//  (`AbwesenheitWaechter`) réclamait donc une pièce que l'homme ne pouvait pas
//  déposer. `maAuOffen` dit quelle demande porte le geste ; la porte est
//  `abwesenheitTor.auNachreichen` (relit l'état frais, même règle que le
//  bureau : `auNachreichenFehler` / `mitAuNachgereicht`).
//
//  02-H3 (la Krankmeldung qui part sans sa pièce dans un trou réseau) N'EST
//  PAS ici : le gel 39 le porte déjà dans App.jsx (K1-OFFLINE 02-H3,
//  `anhangOderOhneNetz`, lib/files.js). Seul `ohneNetz` reste, lu par le
//  bouton ci-dessous pour nommer le refus au moment du dépôt.
// ============================================================
import { krankMitAU } from "./regeln.js";

/** Une SIENNE Krankmeldung encore sans AU, sur laquelle déposer a un sens. */
export function maAuOffen(a) {
  return !!(a && a.typ === "krank" && !krankMitAU(a) && !a.deletedAt && a.status !== "abgelehnt" && a.status !== "storniert");   // MA-3 (23.12) : une Krankmeldung retirée n'attend plus d'AU
}

/** Le réseau manquait-il ? (le navigateur le sait, sinon le mot de l'erreur) */
export function ohneNetz(e, nav = typeof navigator !== "undefined" ? navigator : null) {
  if (nav && nav.onLine === false) return true;
  const m = String((e && (e.message || e.name)) || e || "");
  return /failed to fetch|networkerror|network request failed|load failed|offline|netz/i.test(m);
}
