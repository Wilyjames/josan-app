// ============================================================
//  SuchFeldSpaet — LE CHAMP DE RECHERCHE QUI FILTRE APRÈS LA DERNIÈRE TOUCHE.
//
//  HOTFIX 15.11.2026 (lenteur du Wochenplan, A3 ; ordre du propriétaire :
//  « filtrer ≈150 ms après la dernière touche »). Le champ de recherche du
//  plan écrivait `search` dans PlanEdit à CHAQUE lettre : tout le plan (la
//  grille, ses Kästen, leurs règles) se recalculait par touche, au téléphone
//  la lettre suivante attendait la fin du rendu.
//
//  CE QUE CE CHAMP TIENT :
//   1. la lettre tapée s'affiche tout de suite (texte local, jamais retiré) ;
//   2. l'hôte ne reçoit la valeur que SUCHE_SPAET_MS après la DERNIÈRE touche
//      — une seule fois, avec le texte entier ;
//   3. Entrée et un champ vidé partent tout de suite (rien à attendre) ;
//   4. une valeur venue de l'hôte (le « × » qui remet tout à zéro) remplace
//      le texte et annule l'envoi en attente.
//  La règle du délai vit dans lib/sucheSpaet.js (`spaeter`), pure, pour un banc sans DOM.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { spaeter, SUCHE_SPAET_MS } from "../lib/sucheSpaet.js";

export default function SuchFeldSpaet({ value, onChange, ms = SUCHE_SPAET_MS, onKeyDown, ...rest }) {
  const extern = value == null ? "" : String(value);
  const [text, setText] = useState(extern);
  const [gemeldet, setGemeldet] = useState(extern);   // la dernière valeur que l’hôte tient de CE champ
  // Une valeur venue de l’hôte (le « × » qui remet à zéro) remplace le texte ; l’écho de notre propre envoi, non.
  if (extern !== gemeldet) { setGemeldet(extern); setText(extern); }
  const melden = useRef(onChange);
  const gesendet = useRef(extern);
  const sp = useRef(null);
  useEffect(() => { melden.current = onChange; }, [onChange]);
  // … et elle annule l’envoi en attente (sinon l’ancien mot reviendrait 150 ms après la remise à zéro).
  useEffect(() => { if (extern !== gesendet.current) { gesendet.current = extern; if (sp.current) sp.current.ab(); } }, [extern]);
  useEffect(() => () => { if (sp.current) sp.current.ab(); }, []);
  const retard = () => {
    if (!sp.current) sp.current = spaeter((v) => { gesendet.current = v; setGemeldet(v); if (typeof melden.current === "function") melden.current(v); }, ms);
    return sp.current;
  };
  return (
    <input {...rest} value={text}
      onChange={(e) => { const v = e.target.value; setText(v); if (v === "") retard().sofort(v); else retard()(v); }}
      onKeyDown={(e) => { if (e.key === "Enter") retard().sofort(e.target.value); if (typeof onKeyDown === "function") onKeyDown(e); }} />
  );
}
