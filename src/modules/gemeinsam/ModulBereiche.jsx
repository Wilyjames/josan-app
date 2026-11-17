/* eslint-disable react-refresh/only-export-components -- 17.11.2026 : des constantes et fonctions pures sont exportées avec leur écran (pour les bancs et les écrans voisins) ; le rechargement complet de ce fichier en développement est accepté */ // ============================================================
//  03.11.2026 · Die Bereiche eines Moduls als klickbare Karten (Material,
//  Material-QR, Kraftstoff, Unterkunft, Mitteilungen ; das LN-Modul hat
//  LnBereiche.jsx, dieselbe Form). Zweite Hand (Inhaber : « grossier, mal
//  aligné ») : keine Nummern 01/02 mehr (es ist keine Reihenfolge), kein
//  Emoji — eine Linien-Ikone aus der Familie des Menüs, der Titel, ein
//  Satz, der Zähler als Pastille. Der aktive Bereich ist die nachtblaue
//  Karte : der Zustand liegt in der Form, nicht in einem Randstrich.
//  Die Reiter des Bereichs stehen im Tooltip ; das Reiterband darunter
//  zeigt sie ohnehin.
// ============================================================
import { useEffect, useRef } from "react";
import { tt } from "../../i18n.js";
import { bereichZahl, bereichZiel } from "./modulBereiche.js";   // P100 G4 : la pastille ouvre l'onglet qui porte le compte
import LinienIcon from "./LinienIcon.jsx";

// 14.11.2026 · A3 (visuel du 38, ancien, aussi sur la prod 46b5) : au téléphone (≤ 640 px, szene.js) la bande des Bereiche
// est UNE rangée qui défile. À 390, Unterkunft s'ouvrait la rangée poussée au bout : on lisait « ng » (fin de « Unterkünfte
// & Belegung ») et le Bereich ouvert, « Entscheidung & Bedarf », était hors du cadre, à gauche. Même remède que les onglets
// LN (LnManagementView, `.ln-reiter`) : quand le Bereich ouvert change, et à l'ouverture, il est ramené au milieu du cadre.
// Seule la rangée bouge (`scrollLeft`), jamais la page ; quand tout tient (bureau), rien ne bouge. Après la peinture
// (rAF + setTimeout), comme ZentraleBand : aucune mesure forcée pendant le commit.
export function aktivZeigen(leiste) {
  const offen = leiste && leiste.querySelector(".mod-bereich.an");
  if (!offen || leiste.scrollWidth <= leiste.clientWidth + 1) return;
  const l = leiste.getBoundingClientRect(), b = offen.getBoundingClientRect();
  if (b.left >= l.left && b.right <= l.right) return;
  leiste.scrollLeft += (b.left - l.left) - (l.width - b.width) / 2;
}

export default function ModulBereiche({ bereiche = [], aktiv, zahlen = {}, zahlReiter = null, da = () => true, onWahl, reiterLabel = {}, anker = "modul" }) {
  const leisteRef = useRef(null);
  useEffect(() => {
    const leiste = leisteRef.current;
    if (!leiste) return undefined;
    if (typeof requestAnimationFrame !== "function") { aktivZeigen(leiste); return undefined; }
    let t = null;
    const f = requestAnimationFrame(() => { t = setTimeout(() => aktivZeigen(leiste), 0); });
    return () => { cancelAnimationFrame(f); if (t) clearTimeout(t); };
  }, [aktiv]);
  return (
    <nav ref={leisteRef} className="mod-bereiche no-print" aria-label={tt("Bereiche")} data-anker={`${anker}.bereiche`}>
      {bereiche.map((b) => {
        const an = b.id === aktiv;
        const n = bereichZahl(bereiche, b.id, zahlen, zahlReiter, da);   // P100 G4 forme (b) : la somme de la liste SANS les onglets cachés, ou le compte par Bereich comme hier
        const reiter = b.segs.filter((s) => da(s)).map((s) => tt(reiterLabel[s] || s)).join(" · ");
        return (
          <button key={b.id} type="button" className={"ln-card mod-bereich" + (an ? " an" : "")} aria-pressed={an}
            title={reiter} data-anker={`${anker}.bereich-${b.id}`} onClick={() => onWahl && onWahl(bereichZiel(bereiche, b.id, da, zahlReiter))}>
            <span className="mod-bereich-ic"><LinienIcon name={b.icon} /></span>
            <span className="mod-bereich-text">
              <b className="ln-card-t">{tt(b.titel)}</b>
              <span className="fns mod-bereich-unter">{tt(b.unter)}</span>
            </span>
            {n > 0 && <span className="mod-bereich-zahl" title={`${n} ${tt("offen")}`} aria-label={`${n} ${tt("offen")}`}>{n}</span>}
          </button>);
      })}
    </nav>);
}
