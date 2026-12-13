// ============================================================
//  SMART · 12.11.2026 (train 36) — « Assistent KI : an / aus ».
//  Monté dans l'écran du Josan-Assistent (AssistentFrage, taille `gross`).
//  Rien n'est rendu sans `read_from["smart.ki_knopf"] = "ein"` ET le droit
//  `sonder.josan_ki` : AUS, le DOM est celui d'aujourd'hui.
//  Le clic passe par la RPC `smart_ki_setzen` (kiSchalter.js) ; l'état
//  affiché est celui que le serveur rend. Les autres navigateurs relisent
//  read_from avec leur cache (5 minutes au plus).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { kiSchalterSichtbar, kiIstAn, kiSetzen } from "../kiSchalter.js";
// Z1 · AP-A (13.12.2026) : le point de montage du Josan-Assistent premium (josan:assistent_premium_1213). Ce bouton est rendu sur
// tous les onglets du grand écran ; AUS, AssistentPremiumStil rend null et ne pose rien : le DOM reste celui d'hier.
import AssistentPremiumStil from "../../assistent/premium/Stil.jsx";

export default function KiSchalter({ drole = null, karte = null, rpc = undefined }) {
  const [an, setAn] = useState(() => kiIstAn(karte));
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(false);
  if (!kiSchalterSichtbar(drole, karte)) return <AssistentPremiumStil />;
  const umlegen = async () => {
    if (laeuft) return;
    setLaeuft(true); setFehler(false);
    const neu = await kiSetzen(!an, rpc ? { rpc } : undefined);
    if (neu) setAn(kiIstAn(neu)); else setFehler(true);
    setLaeuft(false);
  };
  return (<><AssistentPremiumStil />
    <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }} data-anker="assistent.ki-schalter">
      <button type="button" className="btn" aria-pressed={an} disabled={laeuft} onClick={umlegen}
        data-anker="assistent.ki-schalter-knopf">
        {tt("Assistent KI")}: {an ? tt("an") : tt("aus")}
      </button>
      {fehler ? <span className="muted" role="status">{tt("Nicht gespeichert")}</span> : null}
    </div></>
  );
}
