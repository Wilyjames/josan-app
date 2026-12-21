// ============================================================
//  21.11.2026 · n°70 RÉÉCRIRE réduit (M8, nuit ; DECISION-E2-a, F3) — LE KASTEN RESTE PRÈS DE LA CARTE TAPÉE.
//  Le Kasten du Wochenplan s'ouvre sous le Board ; `scrollDetail` (App.jsx) fait sauter la page dessus et la carte
//  tapée quitte l'écran. Sous la clé NEUVE AUS `planung:kasten_fluss_1121` :
//   · à l'ouverture, en fenêtre ≥ 621 px, <html> porte `data-kasten-fluss` (styles.js : le Kasten collé en bas dès
//     600 px de haut, feuille fixe en dessous ; hauteur-jeton, défile dedans, coin du J libre). Le `div.k2-detail`
//     d'App.jsx reste tel quel (épinglé par sim5-kasten-01 ③) ; clé éteinte, l'attribut est retiré ;
//   · la page ne saute plus : si le Kasten collé couvre la carte tapée, la page monte JUSTE ce qu'il faut.
//  Téléphone (≤ 620 px) : rien ne change. La poignée (mosaicH) n'est pas touchée. Fiche docs/schalter/planung-kasten-fluss-1121.md.
//  AUS = aujourd'hui, octet pour octet (aucun attribut, le même saut).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const KASTEN_FLUSS_SCHALTER = "planung:kasten_fluss_1121";
export function kastenFlussAn() { try { return schalterAn(KASTEN_FLUSS_SCHALTER) === true; } catch { return false; } }
const breit = () => { try { return typeof matchMedia === "function" && matchMedia("(min-width:621px)").matches; } catch { return false; } };

/** Remplace le saut de `scrollDetail` sous la clé, en fenêtre large. `true` = le saut d'aujourd'hui n'a pas lieu. */
const ATTR = "data-kasten-fluss";
export function kastenFlussStattSprung() {
  const an = kastenFlussAn() && breit();
  try { const h = document.documentElement; if (an) h.setAttribute(ATTR, ""); else if (h.hasAttribute(ATTR)) h.removeAttribute(ATTR); } catch { /* hors navigateur */ }
  if (!an) return false;
  try {
    const karte = document.querySelector(".wm-card.wm-gewaehlt"), kasten = document.getElementById("k2-detail");
    if (karte && kasten) {
      const zu = karte.getBoundingClientRect().bottom - kasten.getBoundingClientRect().top;
      if (zu > 0) window.scrollBy({ top: zu + 8, behavior: "auto" });
    }
  } catch { /* lecture seule : un échec laisse la page où elle est */ }
  return true;
}
