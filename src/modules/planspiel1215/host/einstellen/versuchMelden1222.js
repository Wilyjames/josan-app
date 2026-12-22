// ============================================================
//  PLANSPIEL · T5 « Deine Proben aus Einstellen » (compte 2, 22.12.2026, fenêtre C2-PS-KONZEPT-T5) — le point d'écoute.
//  La Probe du tiroir « Einstellen » (probeMachen, steuerung.js) annonce ici son résultat. Personne n'écoute tant que la clé
//  planspiel:konzept_versuche_wenn_1222 est AUS (host/versucheWenn1222.js ne s'abonne que clé AN) : versuchMelden rend alors
//  la Probe telle quelle, sans rien appeler — la Probe d'hier, à l'octet. Ce fichier n'importe rien.
// ============================================================
let hoerer = null;

/** S'abonne (un seul auditeur : le dernier) ; → la fonction qui désabonne. */
export function versuchHoeren(f) {
  hoerer = typeof f === "function" ? f : null;
  return () => { if (hoerer === f) hoerer = null; };
}

/** La Probe `r` de la ligne `zeile` vient d'être faite ; → `r`, inchangée. L'auditeur ne gêne jamais la Probe. */
export function versuchMelden(zeile, r) {
  if (hoerer) { try { hoerer(zeile, r); } catch { /* l'écoute tombe : la Probe reste */ } }
  return r;
}
