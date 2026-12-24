// ============================================================
//  Z4 · 23.12.2026 — LA PORTE DES COMPOSANTS DU BUREAU (interrupteur de BUILD `perf:ma_leicht_1223`, scripts/lib/ma-leicht.mjs).
//  Ce fichier n'entre dans l'app que sous AN : sous AUS, personne ne l'importe.
//   · `teil(key)` rend le vrai composant s'il est déjà là (le bureau : toujours), sinon il le charge sous le filet de `faul`.
//     Le choix se fait UNE fois, au montage de chaque instance : un écran ouvert n'est jamais remonté, aucune saisie perdue.
//   · `mitBuero(app)` : le bureau attend App ET ses composants (demandés au même instant) ; le Mitarbeiter, App seule.
// ============================================================
import { createElement, useState } from "react";
import { faul } from "../components/FaulerBildschirm.jsx";
import { vorladenZiel } from "../lib/maSchlank.js";
import { appDa, schirmDa } from "./nachApp.js";

let teile = null, unterwegs = null;
/** Les vrais composants, une seule fois ; un échec se réessaie au prochain appel. */
export const bueroLaden = () => unterwegs || (unterwegs = import("./bueroTeile.gebaut.js").then((m) => { teile = m.TEILE; return m; }).catch((e) => { unterwegs = null; throw e; }));

export function teil(key, gross = false) {
  const Spaet = faul(() => bueroLaden().then((m) => ({ default: m.TEILE[key] })), { still: !gross });
  return function BueroTeil(props) {
    const [Echt] = useState(() => (teile && teile[key]) || Spaet);
    return createElement(Echt, props);
  };
}

/** `app` = la promesse du module App. Même règle que le préchargement : dernier profil « Mitarbeiter » (ou téléphone sans profil connu) → App seule. */
export function mitBuero(app, ziel = vorladenZiel) {
  const ma = ziel() === "ma";
  Promise.resolve(app).then(ma ? () => schirmDa().then(appDa) : appDa, appDa);
  if (ma) return app;
  // un échec du bureau ne retient pas l'app : la porte réessaie, écran par écran, sous son filet
  return Promise.all([app, bueroLaden().catch(() => null)]).then(([m]) => m);
}
