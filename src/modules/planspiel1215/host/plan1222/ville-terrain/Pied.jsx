// PLANSPIEL 1222 · ville-terrain (K8) — le pied d'un intérieur : la chaîne d'une personne. Les autres pieds du même lieu suivent (innenPied1221.js).
import { VorOrt } from "./VorOrt.jsx";
import { ichSelbst } from "./stadt.jsx";
export function PiedVorOrt({ rolle = "mitarbeiter" }) { return <div style={{ margin: ".75rem 0 0" }}><VorOrt rolle={rolle} ich={ichSelbst()} /></div>; }
export default PiedVorOrt;
