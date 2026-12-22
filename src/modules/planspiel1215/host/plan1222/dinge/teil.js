// PLANSPIEL 1222 · dinge/ — plan C « Die Dinge » : les objets réels de la semaine, DANS la ville d'aujourd'hui (contrat : ../register.js).
// `stadt` est appelée par ../tor.js quand la ville a démarré ; les vues sont un morceau à part, chargé là seulement.
import { dingeJetzt } from "./halten.js";
import { dingePunkte } from "./punkte.js";

export default {
  id: "dinge",
  stadt: (app) => import("./stadt.jsx").then((m) => m.dingeInDieStadt(app)),
  modell: (k) => dingePunkte(dingeJetzt(k.app), k.wahl),
};
