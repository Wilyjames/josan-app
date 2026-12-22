// PLANSPIEL 1222 · ville-terrain (K8) — le pied d'un intérieur : la chaîne, puis la section d'hier (« Terrain und Telefon ») telle quelle.
import { VorOrt } from "./VorOrt.jsx";
import { ichSelbst } from "./stadt.jsx";
export const piedMit = (Gestern) => function PiedVorOrt({ rolle = "mitarbeiter" }) {
  return <><div style={{ margin: ".75rem 0 0" }}><VorOrt rolle={rolle} ich={ichSelbst()} /></div>{Gestern && rolle === "mitarbeiter" ? <Gestern /> : null}</>;
};
