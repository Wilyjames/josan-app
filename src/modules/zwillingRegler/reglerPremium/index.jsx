// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LE BRANCHEMENT DES HUIT ONGLETS PREMIUM DU REGLER (clé zwilling:regler_premium_1213).
//  `Wahl` choisit au rendu : clé AN → l'onglet premium ; AUS → l'onglet d'aujourd'hui, avec exactement les mêmes props
//  (même HTML qu'avant, à l'octet). Une seule ligne par onglet dans etape7/ReglerSeite.jsx.
// ============================================================
import { tt } from "../../../i18n.js";
import { refusText } from "../etape7/stand.js";
import { PremiumStil, Leer, Skelett } from "../premium/leitstandBausteine.jsx";
import { Zp } from "../premium/Teile.jsx";
import { reglerPremiumAn } from "./schalter.js";

export { default as ZielePremium } from "./ZielePremium.jsx";
export { default as SzenarienPremium } from "./SzenarienPremium.jsx";
export { default as AutonomiePremium } from "./AutonomiePremium.jsx";
export { UebersichtPremium, VerlaufPremium } from "./UebersichtVerlaufPremium.jsx";
export { default as GliederPremium } from "./GliederPremium.jsx";
export { default as FristenPremium } from "./FristenPremium.jsx";
export { default as VergleichPremium } from "./VergleichPremium.jsx";

/** `p` : l'onglet premium ; `a` : l'onglet d'aujourd'hui ; le reste : leurs props. */
export function Wahl({ p: Premium, a: Alt, ...props }) {
  return reglerPremiumAn() ? <Premium {...props} /> : <Alt {...props} />;
}

// ------------------------------------------------------------
//  Les états du panneau entier : lecture en cours, échec. `…Heute` : le rendu d'aujourd'hui, à l'octet.
// ------------------------------------------------------------
export const LadenHeute = () => <p className="zrg-leer" role="status">{tt("Wird geladen …")}</p>;
export const LadenPremium = () => <Zp data-regler=""><div className="zpl"><PremiumStil /><Skelett zeilen={4} /></div></Zp>;
export function FehlerHeute({ daten, laden }) {
  return (
    <div className="zrg-leer"><p className="zrg-meldung" data-ton="fehler" role="alert">{tt((daten.code === "55000" || daten.code === "FREIGABE") ? refusText(daten) : "Der Regler konnte nicht gelesen werden.")}</p>
      <p><button type="button" className="zrg-knopf" onClick={laden}>{tt("Erneut laden")}</button></p></div>
  );
}
export function FehlerPremium({ daten, laden }) {
  return (
    <Zp data-regler=""><div className="zpl"><PremiumStil />
      <Leer ton="fehler" ikon="fehler" role="alert" titel={tt((daten.code === "55000" || daten.code === "FREIGABE") ? refusText(daten) : "Der Regler konnte nicht gelesen werden.")}
        text={tt(daten.code === "55000" ? "Sobald die Leitung ihn einschaltet, stehen hier Ziele, Szenarien und Selbstständigkeit." : daten.code === "FREIGABE" ? "Die Leitung stellt ein, wer den Regler sieht." : "Die Verbindung ist gerade gestört. Nichts wurde verändert.")}
        aktion={(daten.code === "55000" || daten.code === "FREIGABE") ? null : <button type="button" className="zpl-knopf" data-haupt="" onClick={laden}>{tt("Erneut laden")}</button>} />
    </div></Zp>
  );
}
