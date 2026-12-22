// PLANSPIEL 1222 · dinge/ — plan C « Die Dinge » : les objets réels de la semaine (contrat : ../register.js).
// Les vues sont un morceau à part (lazy) : sans zoom ni bascule, seul ce fichier et ses modèles légers sont chargés.
import { lazy } from "react";
import { dingeJetzt } from "./halten.js";
import { dingePunkte } from "./punkte.js";

const vue = (name) => lazy(() => import("./DingeAnsicht.jsx").then((m) => ({ default: m[name] })));

export default {
  id: "dinge",
  modell: (k) => dingePunkte(dingeJetzt(k.app), k.wahl),
  plaetze: { unter_kette: vue("DingeKarte"), projekt: vue("ProjektZoom"), schicht: vue("SchichtZoom"), abhaengigkeiten: vue("Abhaengigkeiten"), fiche: vue("DingeLicht") },
};
