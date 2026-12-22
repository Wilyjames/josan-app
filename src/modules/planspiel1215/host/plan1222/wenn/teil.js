// PLANSPIEL 1222 · wenn/ — l'entrée « Was wäre, wenn? » dans la fiche de chaque lieu (contrat : ../register.js). La simulation est host/WennEins1222.jsx, la session sitzung.js.
import { lazy } from "react";
export default { id: "wenn", plaetze: { fiche: lazy(() => import("./Tuer.jsx")) } };
