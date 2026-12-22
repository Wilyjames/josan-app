// ============================================================
//  PLANSPIEL 1222 · MOTOR — le bloc posé sous l'intérieur d'un lieu (pied : host/pied1221/motorOrt.js, chargé à la demande).
//  Une seule lecture pour tous les lieux (speicher.js), arrêtée quand l'intérieur se ferme. Aucune écriture.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { tt } from "../../../../../i18n.js";
import { MotorTeile } from "./MotorTafel.jsx";
import { MOTOR_SPEICHER } from "./speicher.js";
import { MOTOR_CSS } from "./stil.js";
import { namenDarf } from "./namen.js";
// eslint-disable-next-line react-refresh/only-export-components -- K7 (ville-autopilot) le prend ici ; aucune logique dans ce fichier
export { namenDarf } from "./namen.js";

export function MotorOrt({ ort, teile, app = null, profil = "", speicher = MOTOR_SPEICHER }) {
  useEffect(() => speicher.halten({ profil, namen: namenDarf(profil), app, schirme: true }), [speicher, profil, app]);
  const m = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand);
  return m ? <MotorTeile modell={m} ort={ort} teile={teile} onNeu={speicher.neu} />
    : <div className="ps-motor"><style>{MOTOR_CSS}</style><p role="status">{tt("Der Zwilling wird gelesen …")}</p></div>;
}
