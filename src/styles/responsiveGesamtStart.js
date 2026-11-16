// ============================================================
//  14.11.2026 · P3 P87 (A11Y-TUTO, train 41) — L'IMPORT À EFFET DE BORD
//  qui pose `data-r311` au démarrage, sous la clé `ui:responsive_gesamt`.
//  Décision M4 (15:41Z) : un import dans src/main.jsx, comme lib/maResponsiv.js.
//
//  POURQUOI CE N'EST PAS UN SEUL REGARD. `schalterAn` (data/backendFlag.js) lit
//  une carte REMPLIE APRÈS le démarrage : `ladeKonfig` part en tâche de fond et
//  le cache se rafraîchit toutes les 5 minutes. À l'instant de cet import, la
//  carte est donc nulle et TOUTE clé vaut AUS — y compris une clé que l'équipe
//  a allumée. Un poseur qui ne regarderait qu'une fois serait éteint sur chaque
//  démarrage à froid, et la feuille ne serait jamais vivante. Il regarde donc
//  encore, aux moments que la maison a déjà : la fin du chargement du document,
//  le retour de visibilité, et deux rendez-vous courts. Pas d'intervalle, pas de
//  boucle : au plus cinq regards, et tout est retiré dès que l'attribut est posé.
//
//  SOUS AUS, RIEN N'EST POSÉ, JAMAIS : les regards lisent un drapeau en cache et
//  s'effacent. Le rendu d'aujourd'hui ne bouge pas d'un pixel.
//
//  L'allumage de la clé reste un geste séparé, avec verrou, après le train 43.
// ============================================================
import { responsiveGesamtEinsetzen } from "./responsiveGesamtSchalter.js";

const doc = typeof document !== "undefined" ? document : null;
const win = typeof window !== "undefined" ? window : null;

if (doc && win && !doc.__r311Start) {
  doc.__r311Start = true;
  const ab = [];
  const aufraeumen = () => { while (ab.length) { try { ab.pop()(); } catch { /* le départ ne doit jamais jeter */ } } };
  const regarder = () => { let pose = false; try { pose = responsiveGesamtEinsetzen(doc); } catch { /* une lecture qui jette = AUS */ } if (pose) aufraeumen(); return pose; };

  if (!regarder()) {
    const bei = (cible, nom) => {
      if (!cible || typeof cible.addEventListener !== "function") return;
      cible.addEventListener(nom, regarder);
      ab.push(() => cible.removeEventListener && cible.removeEventListener(nom, regarder));
    };
    bei(doc, "DOMContentLoaded");
    bei(win, "load");
    bei(doc, "visibilitychange");
    if (typeof win.setTimeout === "function") {
      const t1 = win.setTimeout(regarder, 4000);    // la carte arrive en un aller-retour
      const t2 = win.setTimeout(regarder, 15000);   // réseau lent : le dernier regard
      ab.push(() => win.clearTimeout && win.clearTimeout(t1));
      ab.push(() => win.clearTimeout && win.clearTimeout(t2));
    }
  }
}
