// 06.11.2026 · notif-bout-en-bout A7 (audit C.aud-notif) — l'id STABLE de la
// cloche « Neue Aufgabe zugewiesen » : « aufgabe-zugewiesen:<aufgabe>:<service> ».
// Il permet de la retirer chez l'ancien porteur quand la tâche change
// d'Abteilung. Hors de ereignisse.js, dont la longueur est tenue au 1:1 par
// les bancs SIM5 Schulung.
export const aufgabeZugewiesenId = (aufgabeId, besitzerRolle) =>
  (aufgabeId && besitzerRolle ? `aufgabe-zugewiesen:${aufgabeId}:${besitzerRolle}` : null);
