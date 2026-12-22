// PLANSPIEL 1222 · design/ — la ligne du registre (contrat : ../register.js). `stand` est appelé à chaque lecture, clé AN
// seulement : la feuille y est posée (une fois), et rien n'est ajouté à l'état commun.
import { designSetzen } from "./stil.js";
export default { id: "design", stand: () => { designSetzen(); return null; } };
