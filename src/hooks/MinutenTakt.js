// ============================================================
//  PERF 03.11 (correction du coordinateur) · LE TIC DE LA MINUTE VIT DANS
//  L'ÉCRAN QUI LIT L'HEURE.
//
//  Le tic de la racine (`useMinutenTakt` dans Dispo) ne re-rend plus la
//  Disposition que si l'heure change la file du menu. Mais la Lage (la
//  Startseite, « Heute »), le Beifahrer (la bande Josan) et la pastille du
//  bouton Josan lisent `new Date()` AU RENDU : ils doivent suivre la minute.
//  Leur tic est donc LOCAL : seul leur sous-arbre se refait chaque minute, le
//  menu et le reste de la Disposition restent mémorisés.
//
//    · `<MinutenTakt render={() => …}/>` — le morceau est re-rendu chaque
//      minute ; sa fermeture relit `new Date()` et les valeurs du dernier
//      rendu du parent.
//    · `useImTakt(wert, frisch)` — la valeur du parent tant qu'elle est
//      neuve ; à chaque minute, `frisch()` la recalcule (dans le tic, jamais
//      au rendu), jusqu'au prochain rendu du parent.
//    · `JosanBandImTakt` — la bande Josan, même contrat que `JosanBand`, plus
//      `frisch` (le calcul du Beifahrer pour l'heure du tic).
// ============================================================
import { createElement, useEffect, useRef, useState } from "react";
import { useMinutenTakt } from "./useMinutenTakt.js";
import JosanBandRoh from "../modules/smart/components/JosanBand.jsx";

export function MinutenTakt({ render, intervall = 60000 }) {
  const takt = useMinutenTakt(null, intervall);
  return typeof render === "function" ? render(takt) : null;
}

export function useImTakt(wert, frisch, intervall = 60000) {
  const [neu, setNeu] = useState(null);
  const quelle = useRef({ wert, frisch });
  useEffect(() => { quelle.current = { wert, frisch }; });
  useEffect(() => {
    const t = setInterval(() => {
      const { wert: w, frisch: f } = quelle.current;
      if (typeof f !== "function") return;
      try { setNeu({ von: w, b: f() }); } catch { /* le parent garde sa valeur */ }
    }, intervall);
    return () => clearInterval(t);
  }, [intervall]);
  return neu && neu.von === wert ? neu.b : wert;
}

export function JosanBandImTakt({ beifahrer, frisch, ...rest }) {
  const b = useImTakt(beifahrer, frisch);
  return createElement(JosanBandRoh, { ...rest, beifahrer: b });
}
