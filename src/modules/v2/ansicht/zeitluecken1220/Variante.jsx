// ============================================================
//  V2 · ANSICHT · zeitluecken1220/Variante.jsx (compte 3, lot 5 n°105) — la carte « Variante · ursprünglich und neu berechnet »
//  (concept §13.6) de l'écran Zeit. Données : variante.js (l'état déposé par le relais, lecture seule). Aucun bouton qui agit,
//  aucun id, aucun nom, aucun montant. Montée par dazu.js seulement sous concept:v2_variante_neu_1220 ET concept:v2_echte_daten_1217.
// ============================================================
import { useEffect, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { appStand, appStandZeiten } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { tagVon } from "../../kern/zeit.js";
import { varianteModell, varianteMerken } from "./variante.js";

const minuteJetzt = () => Math.floor(Date.now() / 60000);

export function VarianteAnsicht({ m }) {
  if (!m) return null;
  const titel = "Variante · ursprünglich und neu berechnet";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-variante="" data-neu-berechnet={m.neuBerechnet ? "ja" : "nein"}>
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        {m.zeilen.map((z, i) => <p key={i} className={i === 0 ? "v2e-satz" : "v2e-leise"} data-v2-variante-zeile={i}>{tt(z)}</p>)}
      </div>
    </section>
  );
}

export function VarianteHost() {
  const stand = useSyncExternalStore(appStandLesend, appStand, appStand);
  const L = useLeser();
  const [jetzt] = useState(minuteJetzt);
  const m = varianteModell({ stand, L, zeiten: appStandZeiten(), heute: tagVon(jetzt) });
  // la variante d'origine : notée par un effet, jamais pendant le rendu
  useEffect(() => { if (m && m.merken && m.von && m.aktuell) varianteMerken(m.von, m.aktuell); });
  return <VarianteAnsicht m={m} />;
}
