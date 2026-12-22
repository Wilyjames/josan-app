// PLANSPIEL 1222 · design/ — la ligne du registre (contrat : ../register.js). Le registre n'est chargé que clé AN : la feuille
// est posée dès l'import (pas d'éclair d'ancien rendu), puis revue à chaque lecture (`stand`). Rien n'entre dans l'état commun.
import { designSetzen } from "./stil.js";
import { stadtAnpassen } from "./anpassen.js";
const los = () => { if (designSetzen()) stadtAnpassen(); };
los();
export default { id: "design", stand: () => { los(); return null; } };
