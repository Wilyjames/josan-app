// PLANSPIEL 1222 · K12 ville-modi — le point d'entrée du paquet : montieren(app), appelé à chaque lecture de la ville, idempotent.
import { stadtMontieren } from "./stadt.jsx";

export const montieren = (app) => stadtMontieren(app);
export default { id: "ville-modi", stadt: montieren };
