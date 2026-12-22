// PLANSPIEL 1222 · hand/ (C2-UEBERNEHMEN) — « Übernehmen » : les gestes de l'objet choisi (fiche) et le journal des décisions (unten).
import { lazy } from "react";

export default { id: "hand", plaetze: { fiche: lazy(() => import("./HandFiche.jsx")), unten: lazy(() => import("./HandTagebuch.jsx")) } };
