// ============================================================
//  V2 · LOT C — les deux crochets qui montent « Warum? » et les liens dans les écrans existants SANS y ajouter de ligne
//  (garde V2-RACCORD ecrans-echt-1218 : V2Dossier.jsx et V2WochenplanBand.jsx, lignes existantes complétées seulement).
//  Clé concept:v2_ecran_warum_1218 AUS : les crochets ne rendent rien, ne lisent rien (ni adresse, ni onglet), ne changent
//  aucun état → les deux écrans d'avant, à l'octet (warum-aus-1218.test.jsx).
// ============================================================
import { useMemo, useState } from "react";
import { v2WarumAn } from "./schalter.js";
import { V2Warum } from "./V2Warum.jsx";
import { linkLesen, linkPruefen, rueckMerken, rueckLesen } from "./link.js";

const sitzung = () => { try { return window.sessionStorage; } catch { return null; } };

/**
 * Dans V2Dossier. `props` : les props du dossier (link, schicht, darf, onGehZu) ; l'état du dossier pour suivre un lien
 * (l'état qu'il nomme : Gegenprobe, Verstärkung — posé une fois, au premier rendu). → { panel } (null si AUS).
 */
export function useDossierWarum(props, { d, szenario, mitY, setSzenario, setMitY }) {
  const warum = v2WarumAn();
  const p = props || {};
  const link = warum && p.link ? p.link : null;
  const [gefolgt, setGefolgt] = useState(false);
  const [aktuell, setAktuell] = useState(false);
  const veraltet = useMemo(() => (link ? linkPruefen(link, sitzung()) : null), [link]);
  if (!warum) return { panel: null };
  if (link && !gefolgt) {   // mise à jour pendant le rendu du même composant (motif React « état dérivé ») : une seule fois
    setGefolgt(true);
    if (link.szenario !== szenario) setSzenario(link.szenario);
    if (!!link.mitY !== mitY) setMitY(!!link.mitY);
  }
  return {
    panel: <V2Warum d={d} szenario={szenario} mitY={mitY} start={link ? link.baustelle : p.schicht || null} darf={p.darf !== false} onGehZu={p.onGehZu || null}
      veraltet={aktuell ? null : veraltet} onAktuell={() => setAktuell(true)} />,
  };
}

/**
 * Dans le Wochenplan. Le lien profond de l'adresse (lu une fois) ouvre le dossier sur sa Schicht ; « Im Dossier ansehen »
 * garde la sélection et la position de lecture ; fermer le dossier les rend, avec le focus sur la Schicht.
 * → null si AUS ; sinon { hin, dossierProps }.
 */
export function useWochenplanWarum({ auf, setAuf, dossier, setDossier, dossierAn }) {
  const warum = v2WarumAn();
  const [gelesen, setGelesen] = useState(false);
  const [link, setLink] = useState(null);
  if (!warum) return null;
  if (!gelesen) {
    setGelesen(true);
    let l = null; try { l = dossierAn && typeof window !== "undefined" ? linkLesen(window.location.search) : null; } catch { l = null; }
    if (l) { setLink(l); setAuf(l.baustelle); setDossier(true); }
  }
  const zurueck = () => {
    setDossier(false); setLink(null);
    const r = rueckLesen(sitzung());
    if (!r) return;
    if (r.auswahl) setAuf(r.auswahl);
    setTimeout(() => {
      try {
        window.scrollTo(0, r.scrollY || 0);
        const el = document.querySelector(`[data-anker="v2.wochenplan.band"] tr[data-baustelle="${r.auswahl}"] .v2e-vd`);
        if (el) el.focus({ preventScroll: true });
      } catch { /* sans fenêtre */ }
    }, 0);
  };
  const hin = () => {
    if (dossier) { zurueck(); return; }
    rueckMerken(sitzung(), { von: "wochenplan", auswahl: auf, scrollY: typeof window !== "undefined" ? window.scrollY : 0 });
    setDossier(true);
  };
  return { hin, dossierProps: { zu: zurueck, link, schicht: auf } };
}
