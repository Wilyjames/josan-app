// TEMPS RÉEL POUR TOUS LES PROFILS (Z4, 26.12.2026) — le crochet des écrans qui lisent eux-mêmes (useEffect) : un compteur qui monte quand une de leurs tables a changé ailleurs.
// On le met dans les dépendances de la lecture. Clé echtzeit:tabellen_1226 AUS : personne ne sonne, il reste à 0.
import { useEffect, useRef, useState } from "react";
import { aufTabellen } from "../data/tabellenKlingel1226.js";

export function useTabellenRunde(muster) {
  const [runde, setRunde] = useState(0), q = muster.source;
  useEffect(() => aufTabellen(new RegExp(q), () => setRunde((n) => n + 1)), [q]);
  return runde;
}
/** La même chose pour une fonction : appelée à chaque changement, toujours la dernière version. */
export function useTabellenRuf(muster, f, aktiv = true) {
  const ref = useRef(f), q = muster.source; useEffect(() => { ref.current = f; });
  useEffect(() => (aktiv ? aufTabellen(new RegExp(q), (namen) => { if (ref.current) ref.current(namen); }) : undefined), [q, aktiv]);
}
