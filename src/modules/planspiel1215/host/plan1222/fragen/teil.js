// PLANSPIEL 1222 · fragen/ (C2-PLANSPIEL-KONZEPT-ABDECKUNG) — cinq questions, six gestes, « Warum? » (contrat : ../register.js).
import { lazy } from "react";
import { punktFragen, linienAus } from "./modell.js";
import { lesen } from "./merker.js";

export default {
  id: "fragen",
  /** La chaîne des causes du point choisi, seulement si « Warum? » est ouvert. */
  modell(k) {
    if (!k || !k.wahl || !lesen(k.wahl).warum) return { punkte: [], linien: [] };
    const f = punktFragen(k.wahl, k.stand);
    return { punkte: [], linien: f ? linienAus(f.kette) : [] };
  },
  plaetze: { fiche: lazy(() => import("./Fiche.jsx")) },
};
