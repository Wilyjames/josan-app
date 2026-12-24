// 24.12.2026, point 11 du Chef : l'état « sans fonction » dit « Heute keine Funktion » et renvoie à « Bei dir ». Les empreintes prises avant
// restent la mesure : on remet les DEUX phrases d'avant, mot pour mot, et rien d'autre ; tout autre écart rougit toujours.
export const leerWorteVorher = (h) => h.replaceAll("Heute keine Funktion", "Heute nichts für dich")
  .replaceAll("stehen hier ihre Schritte. Deine übrigen Aufgaben zeigt die Lage unter „Bei dir“.", "erscheint hier, was bei dir liegt.");
