// PLANSPIEL 1222 · ablaeufe/ — l'inscription au registre (contrat : ../register.js). Les vues arrivent par import(), clé AN seulement.
import { lazy } from "react";
import { ablaeufeAus, szenenModell } from "./daten.js";

export default {
  id: "ablaeufe",
  modell: (k) => szenenModell(ablaeufeAus(k)),
  plaetze: {
    kopf: lazy(() => import("./ansicht/Kopf.jsx")),
    unter_kette: lazy(() => import("./ansicht/Strecken.jsx")),
    abhaengigkeiten: lazy(() => import("./ansicht/Fahrplan.jsx")),
    fiche: lazy(() => import("./ansicht/Fiche.jsx")),
  },
};
