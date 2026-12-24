// ============================================================
//  PLANSPIEL-FASSUNG · FAHRT — L'OREILLE (L15). La maison Fahrgemeinschaft de la page demande si les trajets proposés tiennent encore ;
//  l'app relit le droit, lit (fahrtLesen, LECTURE SEULE), calcule et répond. Clé : planspiel:fahrt_analyse_1222, celle de l'ancienne ville.
//  La lecture est gardée une minute et relue dès que le plan change ou sur « Neu rechnen ». Ne montre rien, n'écrit rien.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { useEffect, useRef } from "react";
import { vonDerSeite } from "../geste/vertrag.js";
import { AN_MARKE, frageLesen } from "./vertrag.js";
import { fahrtBeantworten } from "./tun.js";

export default function FahrtEmpfang({ weeks = null, sd = null }) {
  const stand = useRef({ weeks, sd }), halter = useRef({ lauf: null });
  useEffect(() => { stand.current = { weeks, sd }; }, [weeks, sd]);
  useEffect(() => {
    const hoeren = (e) => {
      const f = frageLesen(e.data); if (!f || !vonDerSeite(e)) return;
      const von = e.source;
      fahrtBeantworten(f, halter.current, stand.current).then((a) => { try { von.postMessage(harmlos(a), window.location.origin); } catch { /* la page est partie */ } });
    };
    window.addEventListener("message", hoeren);
    try { window.sessionStorage.setItem(AN_MARKE, "1"); } catch { /* sans mémoire : la page dit seulement où cela se trouve */ }
    return () => window.removeEventListener("message", hoeren);
  }, []);
  return null;
}
