// ============================================================
//  08.10.2026 · WORTLAUT 474 — LA RANGÉE DES DÉPLIANTS DE LA DISPO.
//
//  Au téléphone en portrait, les panneaux de la Dispo (Planungsqualität,
//  Entfernungs-Matrix, Planungsassistent, Optimierbar, Plan / Ist…) passent
//  APRÈS la grille, repliés : une ligne chacun, le titre en petite capitale,
//  le compte à droite, un chevron. Ouvert, un panneau est borné en hauteur et
//  défile à l'intérieur (Wortlaut 442 et 457).
//
//  Au bureau, rien ne change : <DispoFalten> et <DispoFalte> rendent leurs
//  enfants tels quels, sans un seul nœud de plus.
//
//  L'ordre de la rangée vient de `DISPO_FALTEN` (lib/planung/dispoReihenfolge.js),
//  la seule source ; un enfant qui n'est pas un dépliant (une modale, une
//  saisie groupée) garde sa place, devant la rangée.
// ============================================================
import { Children, isValidElement, useEffect, useState } from "react";
import { DISPO_FALTEN, TELEFON_HOCH } from "../../../lib/planung/dispoReihenfolge.js";

const lesen = () => {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
      && window.matchMedia(TELEFON_HOCH).matches;
  } catch { return false; }
};

/** Vrai au téléphone en portrait. Suit la rotation et le redimensionnement :
 *  l'événement de la requête, et la fenêtre en secours (un `matchMedia` qui
 *  ne prévient pas). Sans `matchMedia` (un banc), le bureau. */
export function useTelefonHoch() {
  const [telefon, setTelefon] = useState(lesen);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    const mq = window.matchMedia(TELEFON_HOCH);
    const auf = () => setTelefon(mq.matches);
    auf();
    if (mq.addEventListener) mq.addEventListener("change", auf); else if (mq.addListener) mq.addListener(auf);
    window.addEventListener("resize", auf);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", auf); else if (mq.removeListener) mq.removeListener(auf);
      window.removeEventListener("resize", auf);
    };
  }, []);
  return telefon;
}

/** Un panneau de la Dispo. Au bureau : ses enfants, tels quels. Au téléphone :
 *  un dépliant d'une ligne, fermé ; son corps borné défile à l'intérieur. Un
 *  panneau qui ne rend rien ne laisse pas de ligne vide (la feuille cache le
 *  dépliant dont le corps est vide). `offen` : un mode actif (le Zwilling
 *  allumé) se montre ouvert, il ne se cache pas derrière une ligne. */
export function DispoFalte({ k, titel, zahl = null, telefon = false, offen = false, children = null }) {
  if (!telefon) return <>{children}</>;
  if (children == null || children === false) return null;
  return (
    <details className="dispo-falte" data-anker="dispo.falte" data-falte={k} open={offen || undefined}>
      <summary className="dispo-falte-kopf" data-anker="dispo.falte.kopf">
        <span className="dispo-falte-titel">{titel}</span>
        {zahl != null && zahl !== "" ? <span className="dispo-falte-zahl" data-anker="dispo.falte.zahl">{zahl}</span> : null}
        <span className="dispo-falte-pfeil" aria-hidden="true">›</span>
      </summary>
      <div className="dispo-falte-koerper" data-anker="dispo.falte.koerper">{children}</div>
    </details>
  );
}

const rang = (el) => {
  if (!isValidElement(el)) return -1;
  const k = el.props && (el.props.k || el.props.falteK);
  const i = k ? DISPO_FALTEN.indexOf(k) : -1;
  return i;
};

/** La rangée. Au bureau : les enfants dans l'ordre de la source, sans nœud.
 *  Au téléphone : ce qui n'est pas un dépliant d'abord (les modales gardent
 *  leur hôte), puis les dépliants dans l'ordre de `DISPO_FALTEN`. */
export function DispoFalten({ telefon = false, children = null }) {
  if (!telefon) return <>{children}</>;
  const alle = Children.toArray(children);
  const frei = alle.filter((c) => rang(c) < 0);
  const falten = alle.filter((c) => rang(c) >= 0).sort((a, b) => rang(a) - rang(b));
  return (
    <>
      {frei}
      <div className="dispo-falten no-print" data-anker="dispo.falten">
        {falten}
      </div>
    </>
  );
}

// Le composant de la rangée, par défaut (le banc de rendu hors ligne monte
// chaque fichier de composant par son export par défaut).
export default DispoFalten;
