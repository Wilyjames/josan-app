// ============================================================
//  L11 P-V2-PILOT-PULT (planspiel:v2_pilot_pult_1221) — la place du plan du pilote en bas du Steuerpult. Rendue par Pupitre.jsx
//  SEULEMENT clé AN ; le morceau (PilotPult.jsx + l'écran « Pilot » de la Zwilling-Steuerung) est chargé par import() à ce
//  moment-là : clé AUS, rien n'est rendu ni téléchargé de plus.
// ============================================================
import { useEffect, useState } from "react";

let TEIL = null;
const laden = () => (TEIL = TEIL || import("./PilotPult.jsx").catch((e) => { TEIL = null; throw e; }));

export default function PilotPultPlatz({ profil = null, Teil = null }) {
  const [C, setC] = useState(() => Teil);
  useEffect(() => { if (C) return undefined; let lebt = true; laden().then((M) => { if (lebt && M.default) setC(() => M.default); }, () => {}); return () => { lebt = false; }; }, [C]);
  return C ? <C profil={profil} /> : null;
}
