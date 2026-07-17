// ============================================================
//  Estimation km CLIENT (indicative) — réutilise src/lib/geo.js
//  (geocode + OSRM avec cache), comme calcFuelWeek côté Dispo.
//  Le calcul serveur reste AUTORITAIRE (PLAN-V2 §2.3/§4.4) : sans
//  réseau on retourne null → « Berechnung folgt » à l'étape ⑤.
//
//  Modèle identique à la RPC : km totaux = trajet simple × 2 (si
//  aller-retour) + Σ Mehr-km des Umwege. Le Mehr-km d'un détour =
//  (start→umweg) + (umweg→ziel) − trajet direct (jamais négatif).
// ============================================================
import { distanceKm } from "../../lib/geo.js";
import { umwegMehrKm, umwegGueltig, gesamtKm } from "./logic.js";

/** { kmEinfach, umwege:[{...,km}], kmGesamt } — champs null si géocodage impossible. */
export async function schaetzeRoute({ startAdresse, zielAdresse, umwege, hinRueck }) {
  let kmEinfach = null;
  try { kmEinfach = await distanceKm(startAdresse, zielAdresse); } catch { /* offline */ }
  const mit = [];
  for (const u of umwege || []) {
    let km = null;
    if (kmEinfach != null && umwegGueltig(u)) {
      try {
        const hin = await distanceKm(startAdresse, u.adresse);
        const weiter = await distanceKm(u.adresse, zielAdresse);
        km = umwegMehrKm(hin, weiter, kmEinfach);
      } catch { /* offline : km reste null, le serveur recalcule */ }
    }
    mit.push({ ...u, km });
  }
  return {
    kmEinfach,
    umwege: mit,
    kmGesamt: kmEinfach == null ? null : gesamtKm({ kmEinfach, hinRueck, umwege: mit }),
  };
}
