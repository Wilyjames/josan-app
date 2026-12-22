// ============================================================
//  PLANSPIEL 1222 · compte 4 — le branchement commun des paquets K1 à K12 dans la ville ACTUELLE.
//  Chaque paquet pose UN fichier ici : compte4/lots/<paquet>.js (lu par import.meta.glob, aucune ligne partagée à modifier) :
//   · an()     → sa clé, exactement « an » (lecteur pur de la carte) ;
//   · laden()  → () => import("../../<paquet>/teil.js"), qui exporte montieren(app).
//  Clé AUS : teil.js n'est jamais chargé, `app` est rendu tel quel → la ville d'hier.
//  montieren(app) est rappelé avant CHAQUE lecture de la ville : il doit pouvoir passer deux fois sans rien doubler.
//  Un paquet en erreur n'arrête ni la ville ni les autres paquets.
// ============================================================
const MODULE = import.meta.glob("./lots/*.js", { eager: true });
export const LOTS = Object.freeze(Object.keys(MODULE).sort().map((k) => MODULE[k])
  .filter((m) => m && typeof m.an === "function" && typeof m.laden === "function"));

export function compte4Anlegen(app, { lots = LOTS } = {}) {
  if (!app) return app;
  for (const lot of lots) {
    try {
      if (lot.an() !== true) continue;
      lot.laden().then((m) => m.montieren(app)).catch((e) => { console.error(e); });
    } catch (e) { console.error(e); }
  }
  return app;
}
