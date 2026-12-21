// ============================================================
//  V2 · ÉCRANS · stadtEcht/DatumDe.jsx (K-PS-STADT, compte 3, 21.12.2026, lot L15, point 4 de COORD3) — dans la couche
//  réelle sous la ville SEULEMENT (clé planspiel:v2_stadt_echt_1221 ; AUS : jamais chargé) : les dates ISO écrites par les
//  écrans réels repris tels quels (EchtKrise, EchtDossier… non modifiés) sont montrées en TT.MM.JJJJ par zeit/anzeigeDatum.js,
//  comme L2. Après chaque rendu, chaque nœud de texte du sous-arbre qui porte une date ISO est réécrit ; un observateur refait
//  le passage quand React change un texte. Rien d'autre n'est touché (aucun attribut, aucun bouton, aucune donnée).
// ============================================================
import { useLayoutEffect, useRef } from "react";
import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";

const HAT_ISO = /\b\d{4}-\d{2}-\d{2}\b/;

/** Réécrit les dates ISO des nœuds de texte sous `wurzel`. → nombre de nœuds changés. Exporté pour le banc. */
export function datenUmschreiben(wurzel) {
  if (!wurzel || typeof document === "undefined") return 0;
  let n = 0;
  const gang = document.createTreeWalker(wurzel, 4 /* NodeFilter.SHOW_TEXT */);
  for (let k = gang.nextNode(); k; k = gang.nextNode()) {
    const alt = k.nodeValue;
    if (!alt || !HAT_ISO.test(alt)) continue;
    const neu = anzeigeDatum(alt);
    if (neu !== alt) { k.nodeValue = neu; n += 1; }
  }
  return n;
}

export function DatumDe({ children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const w = ref.current;
    if (!w) return undefined;
    datenUmschreiben(w);
    if (typeof MutationObserver !== "function") return undefined;
    const beob = new MutationObserver(() => datenUmschreiben(w));   // un texte déjà réécrit ne porte plus d'ISO : pas de boucle
    beob.observe(w, { subtree: true, childList: true, characterData: true });
    return () => beob.disconnect();
  });
  return <div ref={ref} data-v2-datum-de="">{children}</div>;
}
