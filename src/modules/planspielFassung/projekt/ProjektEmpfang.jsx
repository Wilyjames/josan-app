// ============================================================
//  PLANSPIEL-FASSUNG · PROJEKT — L'OREILLE (clé planspiel:fassung_projekt_1223). La page dit « Als Projekt vorbereiten » : ici le message est
//  vérifié, le droit relu, puis « Projekte » s'ouvre sur « Neues Projekt », prérempli. RIEN n'est écrit : le projet n'existe que si la personne
//  appuie sur « Anlegen ». Le chemin est celui de plan1222/projekt/neuesProjekt1222.js ; sans zwilling:q6_konzept_1213, pas de marque, pas de bouton.
//  Ne montre rien.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { useEffect } from "react";
import { neuesProjektOeffnen } from "../../planspiel1215/host/plan1222/projekt/neuesProjekt1222.js";
import { q6An } from "../../zwillingRegler/q6/schalter.js";
import { KANAL, vonDerSeite, antwort } from "../geste/vertrag.js";
import { projektLesen, ablageNehmen, AN_MARKE } from "./vertrag.js";

export const OFFEN = "„Neues Projekt“ ist in der App offen und vorausgefüllt. Angelegt wird erst mit „Anlegen“.";
/** message → { stand, satz } ; `oeffnen` est la seule porte. */
export function projektAnnehmen(r, oeffnen = (probe) => neuesProjektOeffnen(probe, { an: () => true })) {
  if (!r.ok) return { stand: "abgelehnt", satz: r.grund };
  const e = oeffnen(r.probe); return e.ok ? { stand: "offen", satz: OFFEN } : { stand: "abgelehnt", satz: e.grund };
}

export default function ProjektEmpfang() {
  useEffect(() => {
    let sp; try { sp = window.sessionStorage; } catch { sp = null; }
    if (!q6An()) { try { if (sp) sp.removeItem(AN_MARKE); } catch { /* sans mémoire : pas de bouton non plus */ } return undefined; }
    const hoeren = (e) => {
      if (!e.data || e.data.kanal !== KANAL || e.data.art !== "projekt" || !vonDerSeite(e)) return;
      const von = e.source, a = projektAnnehmen(projektLesen(e.data));
      try { von.postMessage(harmlos(antwort(e.data.ruf, a.stand, a.satz)), window.location.origin); } catch { /* la page est déjà partie : « Projekte » est ouvert */ }
    };
    window.addEventListener("message", hoeren);
    try { if (sp) sp.setItem(AN_MARKE, "1"); } catch { /* sans mémoire : la page garde son bouton caché */ }
    const r = sp && ablageNehmen(sp); if (r) projektAnnehmen(r);
    return () => window.removeEventListener("message", hoeren);
  }, []);
  return null;
}
