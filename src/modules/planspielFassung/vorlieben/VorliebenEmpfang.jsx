// ============================================================
//  PLANSPIEL-FASSUNG · VORLIEBEN — L'OREILLE (L12). « Der beste Plan » de la page lit, garde ou retire une préférence du bureau.
//  Clés : concept:v2_praeferenzen_1220 et fix:planspiel_l14_ecrans_v2_1221, celles de l'ancien écran. Ne montre rien.
//  N'écrit que sur un message « merken » ou « entfernen », donc sur le clic d'une personne ; une demande après l'autre.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { useEffect, useRef } from "react";
import { vonDerSeite } from "../geste/vertrag.js";
import { AN_MARKE, frageLesen } from "./vertrag.js";
import { vorliebenBeantworten } from "./tun.js";

export default function VorliebenEmpfang({ sd = null }) {
  const stand = useRef(sd);
  useEffect(() => { stand.current = sd; }, [sd]);
  useEffect(() => {
    let reihe = Promise.resolve();
    const hoeren = (e) => {
      const f = frageLesen(e.data); if (!f || !vonDerSeite(e)) return;
      const von = e.source;
      reihe = reihe.then(() => vorliebenBeantworten(f, { sd: stand.current })).then((a) => { try { von.postMessage(harmlos(a), window.location.origin); } catch { /* la page est partie */ } });
    };
    window.addEventListener("message", hoeren);
    try { window.sessionStorage.setItem(AN_MARKE, "1"); } catch { /* sans mémoire : la page garde les préférences dans la Probe seulement */ }
    return () => window.removeEventListener("message", hoeren);
  }, []);
  return null;
}
