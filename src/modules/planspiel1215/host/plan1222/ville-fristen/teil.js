// ============================================================
//  VILLE-FRISTEN (compte 4, K11) — montieren(app) : les options qui expirent, dans la ville d'aujourd'hui (concept V2 8.4, 12.3, 14.3, 16.8).
//  Clé planspiel:ville_fristen_1222 (AUS : ce fichier n'est pas chargé). La ville peut démarrer après nous : on l'attend.
// ============================================================
let DA = null, WARTET = null;
/** Rend toujours `app`. Rappelé à chaque lecture de la ville : la même enveloppe reçoit la nouvelle lecture. */
export function montieren(app, { fenster = typeof window !== "undefined" ? window : null, laden = () => import("./stadt.jsx"), versuche = 240 } = {}) {
  if (!app || !fenster) return app;
  if (DA && DA.wurzel.isConnected && DA.PL === fenster.PL) { DA.griff.app(app); return app; }
  if (WARTET) { WARTET.app = app; return app; }
  const w = { app, n: 0 }; WARTET = w;
  laden().then((m) => {
    const los = () => {
      const griff = m.inDieStadt(w.app, { fenster });
      if (griff) { DA = { griff, PL: fenster.PL, wurzel: fenster.PL_WURZEL || fenster.document.querySelector(".ps1215") }; WARTET = null; return; }
      if ((w.n += 1) >= versuche) { WARTET = null; return; }
      fenster.setTimeout(los, 250);
    };
    los();
  }).catch((e) => { WARTET = null; console.error(e); });
  return app;
}
