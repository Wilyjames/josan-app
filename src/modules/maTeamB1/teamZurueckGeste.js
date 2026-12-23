// rev-mateam (P007-1) : le geste Retour (Android, bouton du navigateur) ferme le sous-écran ouvert de Team (fil, Dispo,
// groupe, Für dich…) et ramène à la liste, au lieu de quitter Team pour l'onglet d'avant. Motif de DokumentLeser.jsx :
// une entrée d'historique à la MÊME adresse (/ma/chat) quand un sous-écran s'ouvre ; `popstate` sans notre marque → fermer.
// Fermé par le bouton ‹ : l'entrée est retirée (history.back). Team démonté (autre onglet) : on ne touche à rien — App vient
// d'écrire la nouvelle adresse et un back() la défairait. Jamais en vue empruntée (n°303 : elle n'écrit pas l'historique).
import { useEffect, useRef } from "react";

export function zurueckGeste({ offen, fenster = typeof window !== "undefined" ? window : null, schliessen, lebt = () => true }) {
  const h = fenster && fenster.history;
  if (!offen || !h || typeof h.pushState !== "function") return () => {};
  const marke = "team-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  // revenu de « Mein digitaler Zwilling » : l'entrée de la même conversation est encore là, on la reprend au lieu d'en poser une seconde
  try { h[h.state && h.state.maTeamFaden && typeof h.replaceState === "function" ? "replaceState" : "pushState"]({ ...(h.state || {}), maTeamFaden: marke }, ""); } catch { return () => {}; }
  const an = () => { const st = h.state; if (st && st.maTeamFaden === marke) return; schliessen(); };
  fenster.addEventListener("popstate", an);
  return () => {
    fenster.removeEventListener("popstate", an);
    if (!lebt()) return;
    try { const st = h.state; if (st && st.maTeamFaden === marke) h.back(); } catch { /* historique refusé */ }
  };
}

export function useTeamZurueckGeste(offen, schliessen) {
  const lebt = useRef(true);
  useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);   // déclaré AVANT : au démontage il passe d'abord
  const zu = useRef(schliessen); useEffect(() => { zu.current = schliessen; });
  useEffect(() => zurueckGeste({ offen, schliessen: () => zu.current(), lebt: () => lebt.current }), [offen]);
}
