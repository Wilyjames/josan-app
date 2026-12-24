// ZWILLING NACH PLANSPIEL 1223 · Z3 — LE LOHN DANS UNE PAGE : lire une fois, montrer, relire quand la personne revient d'un écran ou quand un magasin de la paie change. Chargé à la demande (Anschluss.jsx),
// pour que la page n'attende jamais la paie. `onZiel` ouvre l'écran de l'app ({ view, tab, name, monat }) ; un écran fermé à ce profil n'a pas de bouton.
import { useEffect, useMemo, useState } from "react";
import { ansichtenVon } from "../../../../lib/roles.js";
import LohnEntscheidungen from "./LohnEntscheidungen.jsx";
import { lohnHoeren } from "../../ablaeufe/lohnSicht.js";
import { AUSZAHLUNG_STELLE, lohnBlattWuenschen } from "../../ablaeufe/lohnBlattWunsch.js";
import { zeigen } from "../../kern/zeigen.js";
import { zuSchirm } from "../../../suche/ziel.js";
import { lohnSicht } from "./faelle.js";
import { lohnLesen } from "./quelle.js";

/** « Entscheidungen & Abläufe » : l'onglet de ces deux profils. */
const LEITUNG = new Set(["master", "chefin"]);
/** L'Auszahlung se confirme dans la feuille du Lohn-Monat : déjà sur cette page, on y descend ; sinon « Abläufe » s'ouvre dessus. */
function zurAuszahlung() {
  if (!document.querySelector(`[data-anker="${AUSZAHLUNG_STELLE}"]`)) { lohnBlattWuenschen(); zuSchirm("tagesberichte_team", "ablauf"); }
  zeigen([], { stelle: AUSZAHLUNG_STELLE });
}
export default function LohnTeil({ profil, onZiel, lesen = lohnLesen }) {
  const [monate, setMonate] = useState(undefined), darf = lohnSicht(profil), offen = useMemo(() => { const a = new Set(ansichtenVon(profil)); return (z) => (z.anker === AUSZAHLUNG_STELLE ? LEITUNG.has(profil) : a.has(z.view)); }, [profil]);
  useEffect(() => {
    if (!darf) return undefined; let lebt = true, laeuft = false, nochmal = false, t = null;
    const los = async () => { if (laeuft) { nochmal = true; return; } laeuft = true; const m = await lesen({ profil }); laeuft = false; if (!lebt) return; setMonate(m === undefined ? null : m); if (nochmal) { nochmal = false; los(); } };
    const auf = () => { clearTimeout(t); t = setTimeout(los, 1500); }, ab = lohnHoeren(auf);   // plusieurs écritures de suite : une seule lecture
    const wieder = () => { if (document.visibilityState === "visible") los(); };
    los(); document.addEventListener("visibilitychange", wieder); return () => { lebt = false; clearTimeout(t); ab(); document.removeEventListener("visibilitychange", wieder); };
  }, [darf, lesen, profil]);
  return darf ? <LohnEntscheidungen profil={profil} monate={monate} onZiel={(z, f) => (z && z.anker === AUSZAHLUNG_STELLE ? zurAuszahlung() : onZiel(z, f))} offen={offen} /> : null;
}
