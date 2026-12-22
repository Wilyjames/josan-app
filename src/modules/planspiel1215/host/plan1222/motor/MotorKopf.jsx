// PLANSPIEL 1222 · MOTOR — le canal d'alarme au-dessus de la ville (posé par kopf.js). Rien à signaler : rien ne s'affiche.
import { useEffect, useSyncExternalStore } from "react";
import { AlarmKanal } from "./MotorTafel.jsx";
import { MOTOR_SPEICHER } from "./speicher.js";
import { MOTOR_CSS } from "./stil.js";

export function MotorKopf({ app, profil, speicher = MOTOR_SPEICHER }) {
  useEffect(() => speicher.halten({ profil, namen: false, app }), [speicher, profil, app]);
  const m = useSyncExternalStore(speicher.abonnieren, speicher.stand, speicher.stand), a = m && m.alarm;
  return a && a.darf && a.zustand !== "ruhig" ? <div className="ps-motor" data-motor-kopf={a.zustand}><style>{MOTOR_CSS}</style><AlarmKanal a={a} /></div> : null;
}
