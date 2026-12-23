// 23.12.2026 (C2, vitesse) — perf:app_tempo_1223, sous-vue « Lohn-Monat » de l'App (useLohnMonatQuellen) : l'AZK-Geld du mois se
//  calculait d'un bloc à l'ouverture, sans Anträge ni Kette, puis encore à leur arrivée (téléphone ×4 : 0,8 à 0,9 s, deux fois).
//  AN : tant que ces sources sont en lecture, le mois se montre sans AZK-Geld (comme sans la clé quand la Kette manque) ; puis un
//  Mitarbeiter par étape, et la vraie carte. Une seule fois par ouverture : ensuite tout se recalcule comme avant. AUS : `fuer`.
import { useEffect, useState } from "react";
import { appTempoAn } from "../../lib/appTempo1223.js";
import { inSchritten } from "../../lib/inSchritten1223.js";
import { monthKey } from "../../lib/dates.js";
import { monateVerfuegbar } from "./logic.js";

const LEER = new Map(), NOCH_NICHT = () => LEER;
/** Le mois que la sous-vue ouvre : celui d'aujourd'hui s'il porte des données, sinon le dernier. */
export const ersterMonat = (mitDaten, jetzt = monthKey(new Date())) => (mitDaten.includes(jetzt) ? jetzt : mitDaten[mitDaten.length - 1] || jetzt);

export function useMonatVorab(fuer, einsaetze, gelesen) {
  const [fertig, setFertig] = useState(() => !appTempoAn());
  useEffect(() => {
    if (fertig || !gelesen) return undefined;
    let lebt = true; const zeigen = () => { if (lebt) setFertig(true); };
    inSchritten(fuer.schritte(ersterMonat(monateVerfuegbar(einsaetze))), { lebt: () => lebt }).then(zeigen, zeigen);
    return () => { lebt = false; };
  }, [fertig, gelesen, fuer, einsaetze]);
  return fertig ? fuer : NOCH_NICHT;
}
