// PLANSPIEL 1222 — « Auf der Karte zeigen » depuis le pied d'un lieu : ferme l'intérieur par le MÊME chemin que son bouton « Stadt ».
//  `app.innen.schliessen()` seul démonte le contenu sans prévenir la ville : la couche `.pl-innen` restait posée, vide, et plus aucun
//  clic ne passait (AU-6.5, vu dans l'app montée par K11 le 22.12.). `zu()` de la couche fait les deux.
export function innenZurStadt(app) {
  const s = app && app._innenSchicht;
  if (s && s.props && typeof s.props.zu === "function") { s.props.zu(); return; }
  if (app && app.innen && typeof app.innen.schliessen === "function") app.innen.schliessen();
}
