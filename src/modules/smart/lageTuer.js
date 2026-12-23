// ============================================================
// M3 · 08.12.2026 · audit modC — une porte de la Lage ne s'offre que vers une vue que le menu VIVANT du profil
// ouvre (`ansichtenVon`, la même autorité que `go`, qui refusait : « nicht freigegeben »). Les dimensions le
// font déjà (lageFuer, `erlaubt`), « Heute im Einsatz » aussi (la coque : allow.includes("plan")) ;
// « Wartet auf dein Ja → Assistent » non. Un profil inconnu (banc, vue sans profil) garde la porte, comme avant.
// ============================================================
import { ansichtenVon, istProfil } from "../../lib/roles.js";
import { schalterAn } from "../../lib/schalterKarte.js";

// A2 · 23.12.2026 — « Heute im Einsatz » : la ligne d'une Baustelle ouvre SA carte dans le plan, pas le haut de la semaine.
//  Clé `lage:baustelle_oeffnet_karte_1223`, livrée AUS (fiche docs/schalter/lage-baustelle-oeffnet-karte-1223.md). Une Nacht de la
//  veille (id « gestern:n ») peut vivre dans la semaine d'avant : elle garde la porte d'hier.
export const LAGE_KARTE = "lage:baustelle_oeffnet_karte_1223";
export function baustelleZiel(h, b) {
  try { if (schalterAn(LAGE_KARTE) !== true) return null; } catch { return null; }
  return h && h.wocheTag && b && /^\d+$/.test(String(b.id)) ? { view: "plan", weekTag: h.wocheTag, bi: Number(b.id) } : null;
}

export function lageSichtErlaubt(drole, view) {
  try { return !istProfil(drole) || ansichtenVon(drole).includes(view); } catch { return true; }
}
