// ============================================================
//  23.12.2026 · Z4 — CE QUE L'ÉCRAN OUVERT NE MONTRE PAS ENCORE SE CALCULE APRÈS LUI, PAR PETITS MORCEAUX.
//  read_from["perf:app_start_spaeter_1223"] === "an" (AUS par défaut ; fiche docs/schalter/perf-app-start-spaeter-1223.md).
//
//  Mesuré (téléphone, processeur ×4) : au démarrage, les sources du menu (écarts du Lohn, C2, pièces avant l'Einsatz, radar)
//  sont calculées dans le même rendu que l'écran ; l'écran attend. `useSpaeter` a la forme de `useMemo` :
//   · AUS : `useMemo`, au même moment, la même valeur ;
//   · AN  : la valeur vient juste après, dans un temps mort, au plus TRANCHE_MS d'affilée. En attendant : la valeur d'avant,
//     ou `leer` (« nicht gemessen », ce que l'écran dit déjà tant que la lecture n'est pas là) la première fois.
//  `bereit` faux (une lecture manque) ou `wer` changé (autre profil) : `leer` tout de suite, jamais la valeur d'un autre.
//  `rechnen` peut être un générateur : chaque `yield` est un endroit où l'on peut s'arrêter pour laisser passer un geste.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { spaeterAn, zuEnde, einreihen } from "./schlange.js";

export function useSpaeter(rechnen, deps, { leer = undefined, bereit = true, wer = "" } = {}) {
  const an = spaeterAn(), warten = an && !!bereit;
  const sofort = useMemo(() => (warten ? leer : zuEnde(rechnen)), [warten, ...deps]);   // eslint-disable-line react-hooks/exhaustive-deps, react-hooks/use-memo -- la liste vient de l'appelant, comme pour useMemo
  const [spaet, setSpaet] = useState(null);   // { wer, wert, fehler }
  useEffect(() => {
    if (!warten) { setSpaet(null); return undefined; }   // eslint-disable-line react-hooks/set-state-in-effect -- oublier la valeur gardée ; déjà null (toujours, clé AUS) : aucun rendu de plus
    return einreihen(rechnen, (wert, fehler) => setSpaet({ wer, wert, fehler }));
  }, [warten, wer, ...deps]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!warten) return sofort;
  if (spaet && spaet.fehler) throw spaet.fehler;   // comme `useMemo` : une erreur du calcul se voit, elle ne se tait pas
  return spaet && spaet.wer === wer ? spaet.wert : leer;
}
