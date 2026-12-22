// PLANSPIEL 1222 · simkern/ (C2-SIM-KERN) — le moteur unique. Sous la ville : « Geht die ganze Woche auf? » et « Heute noch rot ».
import { lazy } from "react";
export default { id: "simkern", plaetze: { unter_kette: lazy(() => import("./GanzeWoche.jsx")) } };
