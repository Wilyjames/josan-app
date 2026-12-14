// ============================================================
//  AUTO-GELD (Z1, 14.12.2026) — « Heute automatisch erledigt » / « Wartet auf dich » pour le domaine Geld.
//  Monté seulement sous les deux clés (geldAutopilotAn) ; sinon rien. Feuille bornée sous [data-geld-auto="1214"].
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { geldAutopilotAn, geldAutopilotLaden } from "../geldAutopilot1214.js";
import "../geld-autopilot-1214.css";

export default function GeldAutopilotKarte({ laden = geldAutopilotLaden, an = geldAutopilotAn() }) {
  const [k, setK] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    laden().then((x) => { if (lebt) setK(x); }).catch(() => {});
    return () => { lebt = false; };
  }, [an, laden]);
  if (!an || !k) return null;
  return <GeldAutopilotAnsicht k={k} />;
}

/** La vue seule (nombres déjà prêts, geldAutopilotKarte) — sans lecture. */
export function GeldAutopilotAnsicht({ k }) {
  if (!k) return null;
  return (
    <section className="geld-auto" data-geld-auto="1214" data-anker="kraftstoff.geld-autopilot" aria-label={tt("Geld-Autopilot")}>
      <div className="geld-auto-zahlen">
        <div className="geld-auto-zahl" data-art="erledigt">
          <span className="geld-auto-wert">{k.erledigt}</span>
          <span className="geld-auto-label">{tt("Heute automatisch erledigt")}</span>
        </div>
        <div className="geld-auto-zahl" data-art="wartet" data-leer={k.wartet === 0 ? "ja" : undefined}>
          <span className="geld-auto-wert">{k.wartet}</span>
          <span className="geld-auto-label">{tt("Wartet auf dich")}</span>
        </div>
        <div className="geld-auto-zahl" data-art="demnaechst">
          <span className="geld-auto-wert">{k.demnaechst}</span>
          <span className="geld-auto-label">{tt("Läuft bald automatisch")}</span>
        </div>
      </div>
      <p className="geld-auto-satz">{tt(k.satz)}</p>
    </section>
  );
}
