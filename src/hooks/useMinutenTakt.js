// ============================================================
//  PERF 03.11 · LE TIC DE LA MINUTE NE RE-REND QUE S'IL A QUELQUE CHOSE À DIRE.
//
//  `Dispo` (legacy/App.jsx) avançait un `minuteTick` toutes les 60 s par
//  `setInterval` : un état de la RACINE, donc toute la Disposition re-rendue
//  chaque minute, alors qu'un seul lecteur en avait besoin — la file du menu
//  (`menueWelt`), dont les échéances dépendent de l'heure.
//
//  `useMinutenTakt(geaendert)` garde l'horloge, mais demande d'abord à
//  `geaendert()` si l'heure nouvelle change ce que l'écran montre. Le tic
//  n'avance (et ne re-rend) que si la réponse est oui. Une question qui
//  tombe, ou une réponse absente, vaut oui : on retombe sur l'ancien
//  comportement, jamais sur un écran figé.
// ============================================================
import { useEffect, useRef, useState } from "react";

export function minutenTaktPruefen(geaendert) {
  if (typeof geaendert !== "function") return true;
  try { const r = geaendert(); return r === undefined ? true : !!r; } catch { return true; }
}

export function useMinutenTakt(geaendert, intervall = 60000) {
  const [takt, setTakt] = useState(0);
  const frage = useRef(geaendert);
  useEffect(() => { frage.current = geaendert; });
  useEffect(() => {
    const t = setInterval(() => { if (minutenTaktPruefen(frage.current)) setTakt((x) => x + 1); }, intervall);
    return () => clearInterval(t);
  }, [intervall]);
  return takt;
}
