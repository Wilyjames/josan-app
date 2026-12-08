// ============================================================
//  M3-UI · 08.12.2026 — L'IMPORT À EFFET DE BORD qui pose `data-ui-iphone17` (lib/iphone17.js) sous la clé
//  `ui:iphone17_1208` (Standard AUS). Même motif que styles/responsiveGesamtStart.js : la carte des clés arrive APRÈS
//  le démarrage, donc on regarde encore aux moments que la maison a déjà (fin du chargement, retour de visibilité,
//  4 s, 15 s) ; au plus cinq regards, tout est retiré dès que l'attribut est posé. Sous AUS, rien n'est posé, jamais.
// ============================================================
import { iphone17Einsetzen } from "./iphone17.js";

const doc = typeof document !== "undefined" ? document : null;
const win = typeof window !== "undefined" ? window : null;

if (doc && win && !doc.__iphone17Start) {
  doc.__iphone17Start = true;
  const ab = [];
  const aufraeumen = () => { while (ab.length) { try { ab.pop()(); } catch { /* le départ ne doit jamais jeter */ } } };
  const regarder = () => { let pose = false; try { pose = iphone17Einsetzen(doc, win); } catch { /* une lecture qui jette = AUS */ } if (pose) aufraeumen(); return pose; };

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
      const t1 = win.setTimeout(regarder, 4000);
      const t2 = win.setTimeout(regarder, 15000);
      ab.push(() => win.clearTimeout && win.clearTimeout(t1));
      ab.push(() => win.clearTimeout && win.clearTimeout(t2));
    }
  }
}
