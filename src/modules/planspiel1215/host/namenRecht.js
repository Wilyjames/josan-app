// ============================================================
//  QUELLEN · 19.12.2026 — A39 (CORRECTIONS-AUDIT) : le droit aux NOMS dans le Planspiel vient de role_permissions (hatRecht),
//  plus d'une liste écrite à la main (schalter.js#PLANSPIEL_PROFILE). Clé fix:planspiel_namen_recht_1219, livrée AUS.
//  Le droit : `ansicht.plan` (Menü: Wochenplan) — le Wochenplan montre déjà le nom de chaque Mitarbeiter ; son standard est
//  exactement les 15 profils du bureau, pas le Mitarbeiter (règle de la Chefin, 18.12. 19:23 : « le bureau voit tous les
//  noms » ; le Mitarbeiter voit « Du »). Un profil à qui role_permissions retire ce droit — ou un rôle qui ne l'a pas —
//  ne voit aucun nom. Aucune migration : la ligne existe dans role_permissions et dans le catalogue du code.
//  AUS (ou clé illisible) : null → l'appelant garde son expression d'avant, à l'octet.
// ============================================================
import { hatRecht } from "../../../lib/rechte.js";

export const NAMEN_RECHT_SCHALTER = "fix:planspiel_namen_recht_1219";
export const NAMEN_RECHT = "ansicht.plan";

/** Le droit aux noms pour `profil`, ou null si la clé est AUS (→ l'expression d'avant). */
export function namenNachRecht(profil, { an, recht = hatRecht } = {}) {
  let ein = false; try { ein = typeof an === "function" && an(NAMEN_RECHT_SCHALTER) === true; } catch { ein = false; }
  if (!ein) return null;
  const p = profil == null ? "" : String(profil).trim();
  if (!p) return false;
  try { return recht(NAMEN_RECHT, p) === true; } catch { return false; }
}
