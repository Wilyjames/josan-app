// ============================================================
//  11.11.2026 · REV-AUDIT (F07) — le crochet de la marque de relance, sorti de
//  NachfassMarke.jsx : un fichier de composant n'exporte que des composants
//  (react-refresh/only-export-components). NachfassMarke.jsx le ré-exporte :
//  App.jsx et kraftstoff/LeitstandAnfragen.jsx l'importent toujours de là.
// ============================================================
import { useEffect, useState } from "react";
import { nachfassenRepository } from "./nachfassenRepository.js";
import { nachfassRegardeVon } from "./nachfassen.js";


/** `{ refId: { ts, autor, akteurRolle } }` pour une file, ou `null` tant
 *  que rien n'est lu. `neu` relit après un geste (un compteur). */
export function useNachfassRegarde(art, neu = 0) {
  const [regarde, setRegarde] = useState(null);
  useEffect(() => {
    let lebt = true;
    nachfassenRepository.liste()
      .then((l) => { if (lebt) setRegarde(nachfassRegardeVon(l, art)); })
      .catch(() => { if (lebt) setRegarde({}); });
    return () => { lebt = false; };
  }, [art, neu]);
  return regarde;
}
