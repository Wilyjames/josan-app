// ============================================================
//  L12 P-RUNDGANG-RECETTE (planspiel:rundgang_recette_1221) — la place du « Rundgang der Prüfungen » dans le Steuerpult.
//  Lit SA clé elle-même : clé AUS (absente, illisible, ≠ "an") → null, rien n'est téléchargé (le morceau rundgang/Rundgang.jsx
//  n'est chargé par import() que clé AN). Le Steuerpult d'avant reste à l'octet.
// ============================================================
import { useEffect, useState } from "react";
import { rundgangRecetteAn } from "../schalter.js";

let TEIL = null;
const laden = () => (TEIL = TEIL || import("./rundgang/Rundgang.jsx").catch((e) => { TEIL = null; throw e; }));

export default function RundgangPlatz({ profil = null, an = rundgangRecetteAn, Teil = null }) {
  const [ja] = useState(() => { try { return an() === true; } catch { return false; } });
  const [C, setC] = useState(() => Teil);
  useEffect(() => { if (!ja || C) return undefined; let lebt = true; laden().then((M) => { if (lebt && M.default) setC(() => M.default); }, () => {}); return () => { lebt = false; }; }, [ja, C]);
  return ja && C ? <C profil={profil} /> : null;
}
