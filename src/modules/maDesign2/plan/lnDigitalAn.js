// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (revue ln, décision n° 5) — le Plan n'offre « digital ✓ » / « digital erfasst ✓ » que si
//  la porte serveur l'admet (ln/maDigital.js lnMaDigitalErlaubt : migrations 20261111322000 + 20261111322100 posées et
//  frein `read_from["ln_ma_digital"]` pas « aus »). Avant : le bouton était offert et échouait (42501) à chaque tap.
//  Une seule question pour tout l'écran (toutes les cartes et le panneau partagent la réponse, gardée 60 s, « non »
//  compris) ; tant qu'elle n'a pas répondu, le bouton n'est pas offert. Banc : mod-rev-ma-design-1111/ln-digital-an.test.jsx.
// ============================================================
import { useEffect, useState } from "react";
import { lnMaDigitalErlaubt } from "../../ln/maDigital.js";

const DAUER = 60 * 1000;
let stand = null; // { p: Promise<boolean>, wert: boolean | null, bis }

function fragen(frage, jetzt) {
  if (stand && stand.bis > jetzt) return stand.p;
  const s = { wert: null, bis: jetzt + DAUER };
  s.p = Promise.resolve().then(() => frage()).then((w) => w === true, () => false).then((w) => { s.wert = w; return w; });
  stand = s;
  return s.p;
}

/** Le bouton LN « digital » est-il offert ? false tant que la porte n'a pas dit oui. */
export function useLnDigitalAn(frage = lnMaDigitalErlaubt) {
  const [an, setAn] = useState(() => !!(stand && stand.bis > Date.now() && stand.wert === true));
  useEffect(() => {
    let lebt = true;
    fragen(frage, Date.now()).then((w) => { if (lebt) setAn(w); });
    return () => { lebt = false; };
  }, [frage]);
  return an;
}

/** Pour les bancs : poser (ou effacer, null) la réponse partagée. */
export function lnDigitalAnSetzen(wert) {
  stand = wert == null ? null : { p: Promise.resolve(!!wert), wert: !!wert, bis: Date.now() + DAUER };
}
