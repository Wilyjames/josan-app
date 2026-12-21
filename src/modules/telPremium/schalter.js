// ============================================================
//  TEL-PREMIUM 1215 (T1, couche commune) — clé client `hotfix:telefon_premium_1215`, livrée AUS.
//  Fiche : docs/schalter/hotfix-telefon-premium-1215.md. Banc : src/modules/telPremium/__tests__/t1-*.
//  Clé AN (valeur exacte « an ») : pose `data-tel-premium` sur <html> ; la couche CSS (index.js) ne s'applique qu'à
//  html[data-tel-premium] et seulement au téléphone (@media (max-width: 40rem)).
//  AUS (absente, « aus », toute autre valeur, carte illisible, lecture qui jette) : l'attribut n'est jamais posé ;
//  s'il l'était (clé éteinte en cours de route), il est retiré. Aucune autre écriture dans le DOM.
//  Même motif que lib/iphone17Start.js : la carte des clés arrive APRÈS le démarrage, on regarde encore à la fin du
//  chargement, au retour de visibilité, à 4 s et à 15 s.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const TEL_PREMIUM_SCHALTER = "hotfix:telefon_premium_1215";
export const TEL_PREMIUM_ATTR = "data-tel-premium";

/** Vrai seulement si la carte dit « an ». Une lecture qui jette = AUS. */
export function telPremiumAn(lesen = schalterAn) {
  try { return lesen(TEL_PREMIUM_SCHALTER) === true; } catch { return false; }
}

/** Pose ou retire l'attribut selon la clé. Rend l'état posé (true/false). Ne jette jamais. */
export function telPremiumAnwenden(doc = typeof document !== "undefined" ? document : null, lesen = schalterAn) {
  try {
    const html = doc && doc.documentElement;
    if (!html) return false;
    const an = telPremiumAn(lesen);
    if (an) { if (html.getAttribute(TEL_PREMIUM_ATTR) !== "an") html.setAttribute(TEL_PREMIUM_ATTR, "an"); }
    else if (html.hasAttribute(TEL_PREMIUM_ATTR)) html.removeAttribute(TEL_PREMIUM_ATTR);
    return an;
  } catch { return false; }
}

/** Le départ : un regard tout de suite, puis aux moments de la maison. Idempotent. */
export function telPremiumStarten(doc = typeof document !== "undefined" ? document : null, win = typeof window !== "undefined" ? window : null) {
  if (!doc || !win || doc.__telPremiumStart) return;
  doc.__telPremiumStart = true;
  const regarder = () => { telPremiumAnwenden(doc); };
  regarder();
  const bei = (cible, nom) => { if (cible && typeof cible.addEventListener === "function") cible.addEventListener(nom, regarder); };
  bei(doc, "DOMContentLoaded");
  bei(win, "load");
  bei(doc, "visibilitychange");
  if (typeof win.setTimeout === "function") { win.setTimeout(regarder, 4000); win.setTimeout(regarder, 15000); }
}
