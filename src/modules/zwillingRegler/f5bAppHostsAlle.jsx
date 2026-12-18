// VITESSE 1218 — le morceau à la demande des hôtes f5b (f5bAppHosts.js) : un seul export par défaut, qui pose l'hôte
// demandé. Un export par défaut (et non `m.X`) : le rechargement de secours de `faul` (cache-bust) réimporte ce fichier tel quel.
import * as H from "./f5bAppHosts.js";
export default function F5bHost({ was, ...props }) { const C = H[was]; return C ? <C {...props} /> : null; }
