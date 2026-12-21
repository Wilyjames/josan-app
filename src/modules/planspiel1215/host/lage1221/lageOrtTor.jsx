// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL — la porte (clé planspiel:v2_lage_1221, livrée AUS). Montée sous la ville par le Steuerpult
//  (host/pupitre/Pupitre.jsx, lignes du retour complétées) : PlanspielTor.jsx (épinglé) n'est pas touché, la V2 non plus.
//  AUS : null, et LageOrt.jsx n'est jamais chargé (import à la demande, comme le Steuerpult). AN : la section « Lage »,
//  profils de la Lage seulement (le profil vient du Steuerpult, qui le tient de la connexion).
// ============================================================
import { useEffect, useState } from "react";
import { v2LageOrtAn, LAGE_ORT_PROFILE } from "./schalter.js";

let ORT = null;
const ortLaden = () => (ORT = ORT || import("./LageOrt.jsx").catch((e) => { ORT = null; throw e; }));

function LageOrtPlatz({ profil }) {
  const [C, setC] = useState(null);
  useEffect(() => { let lebt = true; ortLaden().then((M) => { if (lebt && M.default) setC(() => M.default); }, () => {}); return () => { lebt = false; }; }, []);
  return C ? <C profil={profil} /> : null;
}

/** `profil` : drole de la connexion ; `an` : la porte des bancs. Clé AUS ou profil hors Lage : null (rien chargé). */
export function lageOrtDazu({ profil = "", an = v2LageOrtAn } = {}) {
  if (!an() || !LAGE_ORT_PROFILE.includes(profil)) return null;
  return <LageOrtPlatz key="planspiel-lage-1221" profil={profil} />;
}
