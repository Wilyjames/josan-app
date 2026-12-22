// PLANSPIEL 1215 — la ville a démarré : on repeint ce qui est ouvert (fiche, question) avec les données lues. Sans import.
export function neuMalen() {
  try { if (window.PL && window.PL.motor) window.PL.motor.liveSetzen(window.PL_APP && window.PL_APP.werte); } catch { /* ville pas prête */ }
  // HOTFIX 16.12 (Chefin : « Ist nicht gelesen » sur toutes les gares) : la carte était peinte AVANT les lectures et jamais repeinte —
  // gares, voie, étiquettes et lumière du Kreislauf disent maintenant ce que les lecteurs ont lu, dès qu'ils l'ont lu
  try { if (window.PL && window.PL.karte && window.PL.karte.neuZeichnen) window.PL.karte.neuZeichnen(); } catch { /* ville pas prête */ }
  // les dossiers lus (« Was läuft? ») : leurs pastilles, puis la ville se remet à vivre
  try { const L = window.PL && window.PL.appLeben && window.PL.appLeben(); if (L && window.PL.karte.zuege) window.PL.karte.zuege(L.zuege); if (window.PL.karte.wecken) window.PL.karte.wecken(); } catch { /* ville pas prête */ }
  // FIDÉLITÉ 16.12 : les faits observés depuis la lecture d'avant (un dossier passe au pas suivant, démarre, se termine), un par un
  try { const F = window.PL && window.PL.appFakten ? window.PL.appFakten() : []; F.slice(0, 8).forEach((f, i) => setTimeout(() => { try { window.PL.karte.fakt(f); } catch { /* ville quittée */ } }, i * 900)); } catch { /* ville pas prête */ }
  // PLAN 22.12 (planspiel:plan_konzept_1222 : PL_APP.plan1222) : une fiche ouverte par-dessus la question reste ouverte ; AUS : la question la referme, comme hier
  try { const st = window.PL_SEITE && window.PL_SEITE.stand(); const fiche = !!st && !!window.PL_APP && window.PL_APP.plan1222 === true && (!!st.karte || st.zeile != null); if (st && st.frage && !fiche) window.PL_SEITE.frage(st.frage, true); } catch { /* ville pas prête */ }
}
