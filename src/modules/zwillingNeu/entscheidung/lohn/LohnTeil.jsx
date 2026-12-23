// ZWILLING NACH PLANSPIEL 1223 · Z3 — LE LOHN DANS UNE PAGE : lire une fois, montrer, relire quand la personne revient d'un écran. Chargé à la demande (Anschluss.jsx),
// pour que la page n'attende jamais la paie. `onZiel` ouvre l'écran de l'app ({ view, tab, name, monat }) ; un écran fermé à ce profil n'a pas de bouton.
import { useEffect, useMemo, useState } from "react";
import { ansichtenVon } from "../../../../lib/roles.js";
import LohnEntscheidungen from "./LohnEntscheidungen.jsx";
import { lohnSicht } from "./faelle.js";
import { lohnLesen } from "./quelle.js";

export default function LohnTeil({ profil, onZiel, lesen = lohnLesen }) {
  const [monate, setMonate] = useState(undefined), darf = lohnSicht(profil), auf = useMemo(() => { const a = new Set(ansichtenVon(profil)); return (z) => a.has(z.view); }, [profil]);
  useEffect(() => {
    if (!darf) return undefined; let lebt = true, laeuft = false;
    const los = async () => { if (laeuft) return; laeuft = true; const m = await lesen({ profil }); laeuft = false; if (lebt) setMonate(m === undefined ? null : m); };
    const wieder = () => { if (document.visibilityState === "visible") los(); };
    los(); document.addEventListener("visibilitychange", wieder); return () => { lebt = false; document.removeEventListener("visibilitychange", wieder); };
  }, [darf, lesen, profil]);
  return darf ? <LohnEntscheidungen profil={profil} monate={monate} onZiel={onZiel} offen={auf} /> : null;
}
