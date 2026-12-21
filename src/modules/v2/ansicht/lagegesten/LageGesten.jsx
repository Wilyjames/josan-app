// ============================================================
//  V2 · GESTES DE L'EN-TÊTE DE LA LAGE (concept 10.2 ; audit QUELLEN, lot L2) — après « Schichten prüfen » / « Offene
//  Schichten » / « Überfällige » (ansicht/lage/V2LageVoll.jsx, ligne existante complétée) :
//   · « Ursache prüfen » : choisit le premier Einsatz non prêt et ouvre son « Warum? » dans le volet de décision ;
//   · « Optionen vergleichen » : choisit ce même Einsatz et ouvre les variantes (le Dossier 17.2, geste « Varianten
//     öffnen » existant) — inactif, avec la raison, si le Dossier est éteint.
//  Clé concept:v2_lage_gesten_1218 AUS → null (octet). Rien n'est écrit ni envoyé.
// ============================================================
import { tt } from "../../../../i18n.js";
import { gestenZiel } from "./modell.js";
import { lageGestenAn } from "./schalter.js";

/** Ouvre le « Warum? » du volet et l'amène à l'écran, une fois le cas choisi (rendu suivant). */
export function warumOeffnen(doc = typeof document !== "undefined" ? document : null) {
  const geh = () => {
    try {
      const d = doc && doc.querySelector('[data-anker="v2.lage.voll"] [data-v2l-volet] details');
      if (!d) return false;
      d.open = true;
      if (d.scrollIntoView) d.scrollIntoView({ behavior: "smooth", block: "center" });
      return true;
    } catch { return false; }
  };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => { geh(); }); else setTimeout(geh, 0);
  return true;
}

export function lageGestenDazu({ eintraege, setWahl, dossierAn = false, setDossier = null }, { an = lageGestenAn, oeffnen = warumOeffnen } = {}) {
  if (!an()) return null;
  const z = gestenZiel(eintraege);
  const ohne = z.id ? null : tt(z.grund);
  const vergleich = z.id && dossierAn && setDossier;
  return (
    <>
      <button type="button" className="v2e-knopf" data-geste="v2l-ursache" disabled={!z.id} title={ohne || undefined}
        onClick={() => { setWahl(z.id); oeffnen(); }}>{tt("Ursache prüfen")}</button>
      <button type="button" className="v2e-knopf" data-geste="v2l-optionen" disabled={!vergleich}
        title={ohne || (vergleich ? undefined : tt("Varianten sind in dieser Ansicht nicht eingeschaltet."))}
        onClick={() => { setWahl(z.id); setDossier(true); }}>{tt("Optionen vergleichen")}</button>
    </>
  );
}
