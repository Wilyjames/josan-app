// ============================================================
//  PLANSPIEL 1222 · L'ÉTAT D'AUJOURD'HUI (clé fix:planspiel_stand_heute_1222) — les signaux et les Abläufe de la ville viennent du
//  code du jour (host/plan1222/heute/), plus du relevé du 16.12. Exécuté avant PL.start() : la ville naît déjà à jour.
//  Clé AUS ou hors app : PL_APP.heute absent, rien ne se passe.
// ============================================================
(() => {
  const H = window.PL_APP && window.PL_APP.heute;
  if (H && typeof H.einbauen === "function") { try { H.einbauen({ adapter: window.PlanspielAdapter, gen: window.PL.GEN, zs: window.ZS }); } catch (e) { console.error(e); } }
})();
