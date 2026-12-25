// MA-3 · 24.12.2026 — donne à jaWarten1224.js les portes de l'app du Mitarbeiter, sur tous ses onglets, et dit un refus arrivé plus tard.
// 25.12.2026 (K7, poids au téléphone) : l'écran était monté sur chaque onglet et tirait l'assistant entier (3,6 Mo) pour, le plus souvent, rien. Les portes
// (../jaWartenHost.js) viennent maintenant quand elles servent : un « Ja » attend sur le téléphone, ou l'assistant est chargé (../jaWartenTor.js).
import { useEffect, useRef } from "react";
import { jaGebraucht } from "../jaWartenTor.js";

export default function JaWarten({ name, tueren, toast }) {
  const jetzt = useRef(null);
  useEffect(() => { jetzt.current = { tueren, toast }; });
  useEffect(() => {
    if (!name) return undefined;
    let weg = false, zu = null;
    const ab = jaGebraucht(() => import("../jaWartenHost.js").then((m) => { if (!weg) zu = m.jaWartenAn(name, jetzt); }));
    return () => { weg = true; ab(); if (zu) zu(); };
  }, [name]);
  return null;
}
