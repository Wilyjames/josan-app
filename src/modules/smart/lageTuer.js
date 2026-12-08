// ============================================================
// M3 · 08.12.2026 · audit modC — une porte de la Lage ne s'offre que vers une vue que le menu VIVANT du profil
// ouvre (`ansichtenVon`, la même autorité que `go`, qui refusait : « nicht freigegeben »). Les dimensions le
// font déjà (lageFuer, `erlaubt`), « Heute im Einsatz » aussi (la coque : allow.includes("plan")) ;
// « Wartet auf dein Ja → Assistent » non. Un profil inconnu (banc, vue sans profil) garde la porte, comme avant.
// ============================================================
import { ansichtenVon, istProfil } from "../../lib/roles.js";

export function lageSichtErlaubt(drole, view) {
  try { return !istProfil(drole) || ansichtenVon(drole).includes(view); } catch { return true; }
}
