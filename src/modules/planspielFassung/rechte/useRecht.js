// PLANSPIEL-FASSUNG · RECHTE — une feuille ouverte suit le droit : retiré entre-temps, elle se ferme avec une phrase (sauf pendant une écriture, dont le résultat serait perdu).
import { useEffect, useRef, useSyncExternalStore } from "react";
import { rechteAbonnieren, rechteStand } from "../../../lib/rechteSpeicher.js";
import { darfPlanspiel, ENTZOGEN } from "./planspielRechte.js";

/** @param beschaeftigt () => bool : une écriture court, ou son résultat est à l'écran */
export function useRecht(was, onWeg, beschaeftigt) {
  useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand);
  const da = darfPlanspiel(was), ref = useRef({});
  useEffect(() => { ref.current = { onWeg, beschaeftigt }; });
  useEffect(() => { const r = ref.current; if (!da && r.onWeg && !(r.beschaeftigt && r.beschaeftigt())) r.onWeg(ENTZOGEN); });   // à chaque dessin : le droit a pu tomber pendant une écriture
  return da;
}
