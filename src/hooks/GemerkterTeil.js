// ============================================================
//  PERF 03.11 · UN MORCEAU D'ÉCRAN QUI NE SE REFAIT QUE SI SES DONNÉES CHANGENT.
//
//  La barre latérale (`NAVS.map`, legacy/App.jsx) se reconstruisait à CHAQUE
//  rendu de la Disposition — frappe, tic de minute, lecture d'un magasin —
//  soit 26 à 111 ms par navigation (audit). Les groupes ne dépendent que de
//  quelques valeurs : leur ordre, leurs compteurs, leur état ouvert/fermé et
//  l'entrée active.
//
//  `<GemerkterTeil deps={[…]} render={() => …}/>` est un `React.memo` qui
//  compare SEULEMENT `deps` (élément par élément, `Object.is`). `render` est
//  une fermeture neuve à chaque rendu du parent et n'entre pas dans la
//  comparaison : tout ce qu'elle lit et qui peut changer doit donc figurer
//  dans `deps` — ou passer par une ref (les gestes : `menueGo.current`).
// ============================================================
import { memo } from "react";

export function gleicheDeps(a, b) {
  if (a === b) return true;
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
  return true;
}

function Teil({ render }) { return render(); }

export const GemerkterTeil = memo(Teil, (vorher, nachher) => gleicheDeps(vorher.deps, nachher.deps));
