// ============================================================
//  PLANSPIEL 1222 · MOTOR — le bloc posé sous l'intérieur d'un lieu (pied : host/pied1221/motorOrt.js, chargé à la demande).
//  Une seule lecture pour tous les lieux (speicher.js), arrêtée quand l'intérieur se ferme. Aucune écriture.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { tt } from "../../../../../i18n.js";
import { hatRecht } from "../../../../../lib/rechte.js";
import { MotorTeile } from "./MotorTafel.jsx";
import { MOTOR_SPEICHER } from "./speicher.js";
import { MOTOR_CSS } from "./stil.js";

/** Le bureau qui voit les noms du Wochenplan les voit ici aussi (même droit, « ansicht.plan »). */
export const namenDarf = (profil) => { try { return hatRecht("ansicht.plan", profil) === true; } catch { return false; } };
export function MotorOrt({ ort, teile, app = null, profil = "", speicher = MOTOR_SPEICHER }) {
  useEffect(() => speicher.halten({ profil, namen: namenDarf(profil), app, schirme: true }), [speicher, profil, app]);
  const m = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand);
  return m ? <MotorTeile modell={m} ort={ort} teile={teile} onNeu={speicher.neu} />
    : <div className="ps-motor"><style>{MOTOR_CSS}</style><p role="status">{tt("Der Zwilling wird gelesen …")}</p></div>;
}
