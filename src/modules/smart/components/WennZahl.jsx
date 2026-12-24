// S5 · 24.12.2026 — « Was wäre, wenn … » DEPUIS un nombre, sur place. Le simulateur commun (zwillingRegler/etape5/WasWaerePanel.jsx) existait déjà sur ces
// écrans, mais dans la bande, tout en bas (Zahlen-Cockpit : à 13 700 px). Ici le même panneau, sous le nombre, au clic seulement. Il joue sur une COPIE : rien n'est écrit.
// Clés : josan:zwilling_eins_1223 et zwilling:was_waere_ueberall_1213 ; l'une éteinte, ou un écran sans simulation (la paie) : rien.
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { faul } from "../../../components/FaulerBildschirm.jsx";
import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
import { wasWaereUeberallAn } from "../../zwillingRegler/etape5/schalter.js";
import { wasWaereFuer } from "../../zwillingRegler/etape5/wasWaereJeAnsicht.js";
import { useZwillingStand } from "../../zwillingRegler/etape5/zwillingStand.js";
const Panel = faul(() => import("../../zwillingRegler/etape5/WasWaerePanel.jsx"), { still: true });

/** `view` : la page dont les sortes valent ; `zahl` : le nom du nombre, pour la lecture d'écran ; `woche` : « diese » quand le nombre est d'aujourd'hui. */
export default function WennZahl({ view, zahl = "", woche = null }) {
  const [auf, setAuf] = useState(false), id = useId(), stand = useZwillingStand();
  const e = zwillingEinsAn() && wasWaereUeberallAn() ? wasWaereFuer(view) : null;
  if (!e || !e.arten.length) return null;
  return (
    <div className="hk-zeile no-print" data-anker="wenn.zahl" data-view={view} style={{ gridColumn: "1 / -1", flex: "0 0 auto", width: "100%", minWidth: 0 }}>
      <button type="button" className="hk-knopf" style={{ fontSize: "var(--fs-sm)" }} data-anker="wenn.knopf" aria-expanded={auf} aria-controls={auf ? id : undefined} aria-label={zahl ? `${tt("Was wäre, wenn …")} ${tt(zahl)}` : undefined} onClick={() => setAuf(!auf)}>{tt("Was wäre, wenn …")}</button>
      {auf ? <div id={id} style={{ containerType: "inline-size", padding: "0 var(--sp-2) var(--sp-2)" }}><Panel view={view} drole={(stand && stand.profil) || ""} s={(stand && stand.band) || null} quellen={woche ? { start: { woche } } : null} /></div> : null}
    </div>
  );
}
