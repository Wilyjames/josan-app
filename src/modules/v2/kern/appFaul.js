// ============================================================
//  V2 · KERN · appFaul.js (QUELLEN, A61, 19.12.2026) — `faul(lade, opts)` SANS importer components/FaulerBildschirm.jsx
//  (qui atteint la paie : fehlerKlartext → rechteKatalog → roles → lohnKontoProfile). Le vrai `faul` est déposé dans
//  kern/appTor.js par FaulerBildschirm.jsx lui-même ; il est résolu au PREMIER RENDU (jamais à l'évaluation du module),
//  une seule fois, puis rendu tel quel : même composant, mêmes props, même `vorladen` → même DOM.
//  Porte vide → rien (null), comme un écran non chargé.
// ============================================================
import { createElement } from "react";
import { appTorTeil } from "./appTor.js";

export function appFaul(lade, opts) {
  let K = null;
  const k = () => {
    if (!K) { const f = appTorTeil("faul"); K = typeof f === "function" ? f(lade, opts) : null; }
    return K;
  };
  const F = (props) => { const X = k(); return X ? createElement(X, props) : null; };
  F.vorladen = () => { const X = k(); return X && typeof X.vorladen === "function" ? X.vorladen() : Promise.resolve(null); };
  return F;
}
