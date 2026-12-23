// PLANSPIEL 1222 · VILLE-PROGNOSE (compte 4) — montieren(app), rappelé à chaque lecture de la ville : le même branchement reçoit la nouvelle
// lecture ; une ville refaite (son en-tête a disparu) est rebranchée. Clé planspiel:ville_prognose_1222 (AUS : ce fichier n'est pas chargé).
let DA = null, WARTET = null;
export function montieren(app, { fenster = typeof window !== "undefined" ? window : null, laden = () => import("./stadt.jsx"), versuche = 240 } = {}) {
  if (!app || !fenster) return app;
  if (DA && DA.lebt()) { DA.app(app); return app; }
  if (DA) { DA.aufhoeren(); DA = null; }
  if (WARTET) { WARTET.app = app; return app; }
  const w = { app, n: 0 }; WARTET = w;
  laden().then((m) => {
    const los = () => { const g = m.inDieStadt(w.app, { fenster }); if (g) { DA = g; WARTET = null; return; } if ((w.n += 1) >= versuche) { WARTET = null; return; } fenster.setTimeout(los, 250); };
    los();
  }).catch((e) => { WARTET = null; console.error(e); });
  return app;
}
