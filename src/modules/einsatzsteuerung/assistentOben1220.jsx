// ============================================================
//  HOTFIX (21.12.2026, compte 3, ordre du Chef n°137) — clé client `fix:wochenplan_assistent_oben_1220`.
//  Fiche : docs/schalter/fix-wochenplan-assistent-oben-1220.md.
//  « Pourquoi le Planungsassistent est en bas du Wochenplan ? Il devrait plutôt être en haut. »
//  AN, au téléphone en portrait : la ligne du Planungsassistent (son titre, son compteur, son tiroir) est montée par un
//  portail React dans un conteneur posé JUSTE APRÈS la barre des jours du planning (`.wm-tage-leiste`), donc avant les
//  Baustellen. Les autres dépliants (Plan senden, Planungsqualität, Entfernungs-Matrix…) restent en bas, à leur place.
//  App.jsx et la grille ne sont pas touchés (épinglés) : le conteneur est un nœud posé à côté, comme
//  modules/v2/ansicht/wochenplanUnten1220.jsx. Sans barre des jours trouvée : la ligne reste à sa place d'hier.
//  Au bureau : rien ne bouge (le panneau est déjà au-dessus du planning).
//  AUS (absente, ≠ « an », carte illisible) : rien n'est appelé — l'app d'hier, à l'octet.
//  Affichage seul : aucun calcul, aucune lecture, aucune écriture.
// ============================================================
import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { schalterAn } from "../../lib/schalterKarte.js";

export const ASSISTENT_OBEN_SCHALTER = "fix:wochenplan_assistent_oben_1220";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function assistentObenAn() {
  try { return schalterAn(ASSISTENT_OBEN_SCHALTER) === true; } catch { return false; }
}

/** La barre des jours du planning affiché, ou null. */
export function tageLeiste(doc = typeof document !== "undefined" ? document : null) {
  try { return (doc && doc.querySelector('[data-anker="plan"] .wm-tage-leiste')) || null; } catch { return null; }
}

/** Pose `host` juste après la barre des jours ; rend true si la barre existe. Ne lève jamais. */
export function nachDerLeiste(host, doc) {
  const leiste = tageLeiste(doc);
  if (!leiste || !leiste.parentNode) return false;
  try { if (leiste.nextSibling !== host) leiste.parentNode.insertBefore(host, leiste.nextSibling); return true; } catch { return false; }
}

/** Au téléphone : les enfants dans le conteneur sous la barre des jours ; sinon (bureau, barre absente) : sur place. */
export function AssistentOben({ telefon = false, children = null }) {
  const [ort, setOrt] = useState(null);
  useLayoutEffect(() => {
    if (!telefon || typeof document === "undefined") { setOrt(null); return undefined; }
    const host = document.createElement("div");
    host.className = "dispo-falten no-print";   // la feuille d'hier dessine la ligne comme dans la rangée (.dispo-falten>.pa2.pa2-zeile)
    host.setAttribute("data-anker", "wochenplan.assistent-oben");
    const setzen = () => { if (nachDerLeiste(host, document)) setOrt(host); else { if (host.parentNode) host.remove(); setOrt(null); } };
    setzen();
    // la grille se remonte (changement de semaine, de densité) : le conteneur se repose sous la nouvelle barre
    const mo = typeof MutationObserver === "function" ? new MutationObserver(() => { const l = tageLeiste(document); if (!l || l.nextSibling !== host) setzen(); }) : null;
    if (mo) mo.observe(document.body, { childList: true, subtree: true });
    return () => { if (mo) mo.disconnect(); if (host.parentNode) host.remove(); };
  }, [telefon]);
  return ort ? createPortal(children, ort) : children;
}
