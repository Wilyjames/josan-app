// ============================================================
//  Z1 · AP-A (13.12.2026) — LE POINT DE MONTAGE DU « JOSAN-ASSISTENT » PREMIUM.
//  Clé : read_from["josan:assistent_premium_1213"] === "an" (lue par schalterAn, src/data/backendFlag.js).
//  Fiche : docs/schalter/josan-assistent-premium-1213.md.
//
//  AUS (clé absente, autre valeur, carte illisible) : ce composant ne rend rien, ne pose rien —
//  l'écran est celui d'hier, au caractère près.
//  AN : tant que l'écran Assistent est monté, body porte data-ap="1213" et UNE balise <style>
//  (id josan-assistent-premium-1213) est posée dans <head>. Chaque règle des fragments commence
//  par body[data-ap="1213"] : au démontage l'attribut part, la feuille ne touche plus rien.
//
//  Monté depuis KiSchalter.jsx, rendu sur TOUS les onglets du grand écran (AssistentFrage, gross),
//  sans ligne ajoutée à AssistentFrage.jsx.
//  Quatre fragments, chacun une chaîne : teil-schale (coque) et teil-heute (onglet Heute) — part A ;
//  teil-gespraech (part B) ; teil-verlauf (part C).
// ============================================================
import { useLayoutEffect } from "react";
import { schalterAn } from "../../../data/backendFlag.js";
import SCHALE from "./teil-schale.js";
import HEUTE from "./teil-heute.js";
import GESPRAECH from "./teil-gespraech.js";
import VERLAUF from "./teil-verlauf.js"; import RUHE from "./teil-ruhe1224.js";

export const AP_SCHALTER = "josan:assistent_premium_1213";
export const AP_STIL_ID = "josan-assistent-premium-1213";
export const AP_WERT = "1213";
export const AP_PRAEFIX = 'body[data-ap="1213"]';
export const AP_CSS = [SCHALE, HEUTE, GESPRAECH, VERLAUF, RUHE].filter((t) => typeof t === "string" && t.trim()).join("\n");

/** La clé est-elle « an » ? Toute erreur = AUS. */
export function assistentPremiumAn() {
  try { return schalterAn(AP_SCHALTER) === true; } catch { return false; }
}

/** Pose la feuille une fois. `false` : pas de document ou déjà posée. */
export function apStilEinsetzen(doc = typeof document !== "undefined" ? document : null) {
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById(AP_STIL_ID)) return false;
  const st = doc.createElement("style");
  st.id = AP_STIL_ID;
  st.textContent = AP_CSS;
  doc.head.appendChild(st);
  return true;
}

let montiert = 0;

/** Le point de montage commun : rien dans le DOM du composant (rend null). */
export default function AssistentPremiumStil() {
  const an = assistentPremiumAn();
  useLayoutEffect(() => {
    if (!an || typeof document === "undefined" || !document.body) return undefined;
    apStilEinsetzen(document);
    montiert += 1;
    document.body.dataset.ap = AP_WERT;
    return () => {
      montiert = Math.max(0, montiert - 1);
      if (!montiert && document.body && document.body.dataset.ap === AP_WERT) delete document.body.dataset.ap;
    };
  }, [an]);
  return null;
}
