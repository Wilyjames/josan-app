// ============================================================
//  LOTS-RESTES 24.12.2026 — « ZUERST: … » MÈNE QUELQUE PART. Relevé des liens à 390 : sur « Finanzen », « Zuerst: Rechnung überfällig — Zahlung
//  nachfassen » ouvrait… Finanzen, l'écran où l'on est déjà : le clic ne faisait rien. Quand l'écran de la règle est celui qu'on regarde et qu'aucun
//  endroit n'est nommé, on demande l'endroit exact au Zwilling (zwillingNeu/kern/liste.js, zielVon) : ici le LN-Management, onglet « Rechnungen ».
//  Seulement un écran ouvert à ce profil ; aucun endroit connu : comme hier.
// ============================================================
import { zielVon } from "../../zwillingNeu/kern/liste.js";

/** Pur : un fait de la bande → les deux arguments de `go(view, options)`. */
export function genauHin(e, view, profil) {
  const v = (e && e.sicht) || view, anker = (e && e.anker) || null;
  if (!anker && v === view && e && e.regel) {
    const z = zielVon({ regel: e.regel, ziel: v }, profil);
    if (z.view && z.view !== "lage" && (z.view !== view || z.anker)) return [z.view, { ...(z.anker ? { anker: z.anker } : {}), ...(z.unteransicht ? { unteransicht: z.unteransicht } : {}) }];
  }
  return [v, anker ? { anker } : undefined];
}
