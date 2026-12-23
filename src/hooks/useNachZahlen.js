// C2-VITESSE · 23.12.2026 — perf:app_tempo_1223 (src/lib/appTempo1223.js) : vrai dès que c'est à notre tour, après les chiffres de la Lage.
// `an` faux, clé AUS, ou chiffres déjà montrés dans cette session : vrai tout de suite.
import { useEffect, useState } from "react";
import { appTempoAn, istOffen, nachZahlen } from "../lib/appTempo1223.js";

export function useNachZahlen(an = true) {
  const [da, setDa] = useState(() => !an || !appTempoAn() || istOffen());
  useEffect(() => (da ? undefined : nachZahlen(() => setDa(true))), [da]);
  return da;
}
