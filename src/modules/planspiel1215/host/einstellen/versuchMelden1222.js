// ============================================================
//  PLANSPIEL · T5 « Deine Proben aus Einstellen » (compte 2, 22.12.2026, fenêtre C2-PS-KONZEPT-T5) — le point d'écoute.
//  La Probe du tiroir « Einstellen » (probeMachen, steuerung.js) annonce ici le résultat du geste (`r`) et sa saisie (`e` :
//  { id, eingabe }), juste avant de le rendre. Personne n'écoute tant que la clé planspiel:konzept_versuche_wenn_1222 est AUS
//  (host/versucheWenn1222.js ne s'abonne que clé AN) : versuchMelden ne fait rien — la Probe d'hier, à l'octet.
//  steuerung.js est épinglé à l'octet par ses bancs (lignes complétées seulement) : l'appel est un fragment ajouté en fin de
//  ligne, ` versuchMelden(zeile, r, e);`, retiré par einstellen-lesbar-1219, probe-fest-1219 et netzverlauf-ehrlich-1219.
//  Ce fichier n'importe rien.
// ============================================================
let hoerer = null;

/** S'abonne (un seul auditeur : le dernier) ; → la fonction qui désabonne. */
export function versuchHoeren(f) {
  hoerer = typeof f === "function" ? f : null;
  return () => { if (hoerer === f) hoerer = null; };
}

/** La Probe de la ligne `zeile` vient de rendre `r` pour la saisie `e`. L'auditeur ne gêne jamais la Probe. */
export function versuchMelden(zeile, r, e) {
  if (hoerer) { try { hoerer(zeile, r, e); } catch { /* l'écoute tombe : la Probe reste */ } }
}
