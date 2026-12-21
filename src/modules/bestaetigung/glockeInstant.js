// ============================================================
//  NUIT 21.11.2026 (M8) — LA CLOCHE DE RETOUR PORTE L'INSTANT DE LA RÉPONSE.
//  La cloche « <Name>: abgelehnt / bestätigt » à l'Einsatzplanung (`zuweisungStatusNotif`) a un id
//  fixe et un texte sans heure : une réponse identique redonnée plus tard était une réémission
//  « à l'identique », gardée LUE (notifications/repository.js `meldungUnveraendert`, serveur
//  `glocke_senden`). Avec `seit`, elle repart NON LUE. Toujours UNE ligne par (personne, Schicht,
//  réponse) : l'id ne change pas. Fichier à part : repository.js est cité par numéro de ligne.
//  Pur.
// ============================================================
export const mitInstant = (n, seit) => (n && seit ? { ...n, seit } : n);
