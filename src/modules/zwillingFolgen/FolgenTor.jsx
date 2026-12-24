// ============================================================
//  24.12.2026 · T2 — DIE FOLGEN VOR JEDER GESTE · LA PORTE POUR UN ÉCRAN : une ligne d'import et un élément à côté du bouton du geste.
//  Clé zwilling:folgen_vor_geste_1224 éteinte : null, rien n'est chargé (ni la pièce, ni le moteur). Allumée : la pièce, chargée à la demande.
//    <FolgenTor geste="fahrzeug_aus" daten={{ fahrzeugId, kennzeichen }} />
// ============================================================
import { lazy, Suspense } from "react";
import "./reihen1224.css";
import { folgenVorGesteAn } from "./schalter.js";

const FolgenVorGeste = lazy(() => import("./FolgenVorGeste.jsx"));
export default function FolgenTor(props) {
  if (!folgenVorGesteAn()) return null;
  return <Suspense fallback={props.mehr || null}><FolgenVorGeste {...props} /></Suspense>;
}
