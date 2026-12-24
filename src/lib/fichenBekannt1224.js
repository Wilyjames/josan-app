// A6 (24.12.2026) — les fiches du personnel que cette page connaît, posées par `normSd` comme la règle de pause. Une liste vide
// (lecture tombée, premier rendu) ne remplace jamais une liste lue. `fichenStand` bouge quand la liste change (clé de cache).
let FICHEN = null, STAND = 0;
export function fichenBekanntSetzen(sd) {
  const mitarbeiter = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [], austritte = (sd && sd.austritte) || null;
  if (!mitarbeiter.length || (FICHEN && FICHEN.mitarbeiter === mitarbeiter && FICHEN.austritte === austritte)) return;
  FICHEN = { mitarbeiter, austritte }; STAND += 1;
}
export const fichenBekannt = () => FICHEN;
export const fichenStand = () => STAND;
