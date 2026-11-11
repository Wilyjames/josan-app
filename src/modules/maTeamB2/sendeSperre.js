// t-mateam · revue (11.11, collisions) — un envoi à la fois, verrou SYNCHRONE (une ref) : l'état React (« laeuft ») ne
// ferme le bouton qu'au rendu suivant, deux Entrée rapides partaient deux fois (canal SAKRA : aucune clé d'idempotence).
// Rend false sans rien appeler si un envoi est en cours ; le verrou lâche après la réponse ou l'erreur (qui remonte).
export async function einmalSenden(sperre, fn) {
  if (sperre.current) return false;
  sperre.current = true;
  try { await fn(); return true; } finally { sperre.current = false; }
}
