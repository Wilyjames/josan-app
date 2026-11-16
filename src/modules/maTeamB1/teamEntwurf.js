// ============================================================
//  t-mateam · PR-ma-c-06 (M2.p-ma-c, MAJEUR, collisions) — LE BROUILLON D'UN FIL DE TEAM SURVIT AU CHANGEMENT D'ONGLET.
//  Vu (360×740, 4 fils sur 4 : Disposition, Baustelle, Abteilung, Alle Mitarbeiter) : taper, onglet Plan, retour → champ VIDE ;
//  le texte vivait dans l'état du composant du fil, démonté avec l'onglet.
//  TRANCHÉ : un brouillon par fil dans sessionStorage (« team:entwurf:<fil> ») — il vit le temps de l'onglet du navigateur,
//  jamais au-delà (rien sur le disque d'un appareil partagé après fermeture) ; écrit à chaque frappe, effacé quand le champ
//  se vide (envoi accepté) ; en Nur-Ansicht (viewAs) rien n'est lu ni écrit. Sans stockage (navigation privée) : comme avant.
// ============================================================
import { useEffect, useState } from "react";

export const ENTWURF_PRAEFIX = "team:entwurf:";
const speicher = () => { try { return typeof sessionStorage !== "undefined" ? sessionStorage : null; } catch { return null; } };

export function entwurfLesen(fil, s = speicher()) {
  if (!fil || !s) return "";
  try { return s.getItem(ENTWURF_PRAEFIX + fil) || ""; } catch { return ""; }
}
export function entwurfSchreiben(fil, text, s = speicher()) {
  if (!fil || !s) return;
  try { if (String(text || "").trim()) s.setItem(ENTWURF_PRAEFIX + fil, String(text)); else s.removeItem(ENTWURF_PRAEFIX + fil); } catch { /* plein ou bloqué : pour la vue seulement */ }
}

/** [txt, setTxt] comme useState, gardé par fil. `fil` null (Nur-Ansicht, fil sans id) : un simple état, rien n'est gardé.
 *  `anfang` (un brouillon prérempli, p. ex. CH-03) passe avant le brouillon gardé. */
export function useTeamEntwurf(fil, anfang = "") {
  // le setter de useState est stable (les bulles gardées de lot-m ne se redessinent pas) ; le fil suivi dans un second état
  const [txt, setTxt] = useState(() => anfang || entwurfLesen(fil));
  const [fuer, setFuer] = useState(fil);
  if (fuer !== fil) { setFuer(fil); setTxt(anfang || entwurfLesen(fil)); }   // un autre fil dans le même composant : SON brouillon
  useEffect(() => { if (fuer === fil) entwurfSchreiben(fil, txt); }, [fil, fuer, txt]);
  return [fuer === fil ? txt : anfang || entwurfLesen(fil), setTxt];
}
