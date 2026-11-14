// PARCOURS 004-08 — une vue ouverte par-dessus la page (la fiche d'un article, l'ancien écran) est un état React sans entrée
// d'historique : le retour du navigateur / le geste retour quittait Material pour le Plan. À l'ouverture on pose UNE entrée
// (même adresse) ; le retour la consomme et ferme la vue ; fermer par le bouton consomme la même entrée (history.back),
// pour qu'il n'en reste aucune derrière. Sans window (serveur, bancs) : la fermeture est directe.
import { useEffect, useRef } from "react";

const MARKE = "maB3Vue";
/** Le cœur, sans React : `win` passé. Rend { schliessen, ab }. */
export function rueckTasteEinrichten(win, zu) {
  if (!win || !win.history || !win.history.pushState || !win.addEventListener) return { schliessen: zu, ab: () => {} };
  let offen = true;
  try { win.history.pushState({ ...(win.history.state || {}), [MARKE]: true }, ""); } catch { return { schliessen: zu, ab: () => {} }; }
  const pop = () => { if (!offen) return; offen = false; win.removeEventListener("popstate", pop); zu(); };
  win.addEventListener("popstate", pop);
  return {
    schliessen: () => { if (offen && win.history.state && win.history.state[MARKE]) win.history.back(); else if (offen) pop(); },
    ab: () => { offen = false; win.removeEventListener("popstate", pop); },
  };
}
/** `offen` : la vue est-elle ouverte ; `zu` : la fermer. Rend la fonction à poser sur le bouton de retour de la vue. */
export function useRueckTaste(offen, zu) {
  const zuRef = useRef(zu); const h = useRef(null);
  useEffect(() => { zuRef.current = zu; });
  useEffect(() => {
    if (!offen) return undefined;
    const r = rueckTasteEinrichten(typeof window !== "undefined" ? window : null, () => zuRef.current && zuRef.current());
    h.current = r;
    return () => { r.ab(); h.current = null; };
  }, [offen]);
  // PR-ma-f-03 (11.11) : une fermeture simple (les refs ne se lisent qu'à l'appel), sans useCallback — des bancs appellent
  // les feuilles comme de simples fonctions, React simulé par useEffect/useRef/useState seulement.
  return () => { if (h.current) h.current.schliessen(); else if (zuRef.current) zuRef.current(); };
}
