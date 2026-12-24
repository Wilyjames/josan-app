// ============================================================
//  A4 (23.12.2026, ordre du Chef de 19:40) — AU TÉLÉPHONE, UNE LIGNE PAR CHOSE, LES EXPLICATIONS EN BAS.
//  Clé `ressourcen:platz_1223`, AUS par défaut (fiche docs/schalter/ressourcen-platz-1223.md). Seulement jusqu'à 40rem de large.
//  AUS, ou au bureau : les enfants tels quels, aucun nœud de plus. Rien ne se perd : tout reste dans la page, derrière un toucher.
// ============================================================
import { useLayoutEffect, useRef } from "react";
import { tt } from "../../i18n.js";
import { usePlatz } from "./platz1223.js";
import "./platz1223.css";

/** Une chose = une ligne ; la toucher ouvre ce qui était là avant. `wert` : ce qui compte, à droite. `ton` : rot | orange. `art` : "bereich" (un bloc entier). */
export function Kurz({ was, wert = "", ton = "", art = "", unten = false, children }) {
  const an = usePlatz(); if (!an || !was) return <>{children}</>;   // sans titre : rien à plier
  return (
    <details className="pz" data-ton={ton || undefined} data-art={art || undefined} data-unten={unten || undefined} data-anker="platz.zeile">
      <summary><b>{was}</b>{wert ? <span>{wert}</span> : null}</summary>
      <div className="pz-innen">{children}</div>
    </details>
  );
}

/** Une explication : fermée, tout en bas de son bloc (l'ordre vient de platz1223.css). */
export function Erklaerung({ children }) {
  if (!usePlatz()) return <>{children}</>;
  return <details className="pz" data-art="erklaerung" data-unten="true" data-anker="platz.erklaerung"><summary><b>{tt("So funktioniert es")}</b></summary><div className="pz-innen">{children}</div></details>;
}

/** Un tableau qui se lisait en glissant de côté : une fiche par ligne. Chaque case prend le nom de sa colonne (celui de l'en-tête, déjà traduit). */
export function Spalten({ children }) {
  const an = usePlatz(), ref = useRef(null);
  useLayoutEffect(() => {   // à chaque rendu : une ligne ajoutée reçoit ses noms aussi
    if (!an || !ref.current) return;
    for (const t of ref.current.querySelectorAll("table")) {
      const k = [...t.querySelectorAll("thead th")].map((h) => h.textContent.trim());
      for (const z of t.querySelectorAll("tbody>tr")) [...z.children].forEach((td, i) => { if (k[i] && td.dataset.spalte !== k[i]) td.dataset.spalte = k[i]; });
    }
  });
  return an ? <div className="pz-spalten" ref={ref}>{children}</div> : <>{children}</>;
}
