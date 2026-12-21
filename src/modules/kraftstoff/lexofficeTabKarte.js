// ============================================================
//  M3 (12.12.2026) — kraftstoff:lexoffice_tab_1212 : la carte de suivi Lexoffice pour l'onglet, le renvoi des cartes Belege
//  et le badge de l'onglet. La lecture est la file partagée de lexofficeStatus.js (une par minute au plus, relue après
//  chaque geste) ; aucun appel neuf. `an` faux : rien n'est lu (AUS).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { lexofficeKarte, lexofficeZeilenLaden, lexofficeAbonnieren, lexofficeVersandAn, lexofficeVersandAuffrischen } from "./lexofficeStatus.js";
import { lexofficeTabDaten } from "./lexofficeTab1212.js";

/** La carte partagée, lue au montage et à chaque relecture (abonnement) ; `an` faux : rien n'est lu. */
export function useLexofficeKarte(an = true) {
  const [karte, setKarte] = useState(() => (an ? lexofficeKarte() : null));
  const [stand, setStand] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const nimm = (k) => { if (lebt && k) { setKarte(k); setStand(Date.now()); } };
    (lexofficeVersandAn() ? lexofficeVersandAuffrischen() : lexofficeZeilenLaden()).then(nimm).catch(() => {});
    const ab = lexofficeAbonnieren(nimm);
    return () => { lebt = false; ab(); };
  }, [an]);
  return { karte, stand, setKarte: (k) => { setKarte(k); setStand(Date.now()); } };
}

/** Le chiffre du badge de l'onglet : ce qui demande un geste (prêt, en erreur, déjà là à décider). */
export function useLexofficeTabZahl(an, anfragen) {
  const { karte } = useLexofficeKarte(an);
  return useMemo(() => (an && karte ? lexofficeTabDaten(karte, anfragen).handlung : 0), [an, karte, anfragen]);
}
