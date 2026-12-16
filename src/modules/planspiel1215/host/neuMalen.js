// PLANSPIEL 1215 — la ville a démarré : on repeint ce qui est ouvert (fiche, question) avec les données lues. Sans import.
export function neuMalen() {
  try { if (window.PL && window.PL.motor) window.PL.motor.liveSetzen(window.PL_APP && window.PL_APP.werte); } catch { /* ville pas prête */ }
  // HOTFIX 16.12 (Chefin : « Ist nicht gelesen » sur toutes les gares) : la carte était peinte AVANT les lectures et jamais repeinte —
  // gares, voie, étiquettes et lumière du Kreislauf disent maintenant ce que les lecteurs ont lu, dès qu'ils l'ont lu
  try { if (window.PL && window.PL.karte && window.PL.karte.neuZeichnen) window.PL.karte.neuZeichnen(); } catch { /* ville pas prête */ }
  try { const st = window.PL_SEITE && window.PL_SEITE.stand(); if (st && st.frage) window.PL_SEITE.frage(st.frage, true); } catch { /* ville pas prête */ }
}
