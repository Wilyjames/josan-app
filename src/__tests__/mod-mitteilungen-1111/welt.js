// ============================================================
//  11.11.2026 · audit mod-mitteilungen — le monde de banc de la file « Anfragen » de Team (useAnfragen.js).
//  DATEN ERFUNDEN. Pas de DOM dans ce dépôt : la sonde est rendue par react-dom/server ; un setState PENDANT le rendu
//  fait rejouer le composant avec ses hooks (useMemo compare ses dépendances) — c'est notre « second rendu ».
// ============================================================
import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAnfragen, useQuellen } from "../../modules/mitteilungen/useAnfragen.js";

export * from "./faux-query.js";
import { fertig } from "./faux-query.js";

export const neueWelt = () => ({ erfasst: [], antworten: {} });

/** Tout lu, tout vide — la base de chaque cas. */
export const ALLES_LEER = () => ({
  posteingang: fertig([]), sonstige: fertig({ antraege: [] }), kraftstoff: fertig({ anfragen: [] }),
  material: fertig({ inventar: [], bewegungen: [], rueckgaben: [] }), unterkunft: fertig([]), unterkunftRegeln: fertig(null),
  stellungnahmen: fertig({ stellungnahmen: [] }), dokumente: fertig([]),
});

export const DATA = Object.freeze({ weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-1", name: "Probe Eins" }], schreibrechte: null } });
export const ANSICHTEN = ["msgs", "antr", "fuel", "material", "ln", "unterkunft", "notation"];

/** Rend la sonde `runden` fois (rendus rejoués) et rend ce que le hook a rendu à chaque fois. */
export function spiele(quelle, { runden = 1, zwischen = null, haken = "anfragen" } = {}) {
  const gesehen = [];
  function Sonde() {
    const [n, setN] = useState(0);
    const q = typeof quelle === "function" ? quelle(n) : quelle;
    gesehen.push(haken === "quellen" ? useQuellen(q) : useAnfragen(q));   // eslint-disable-line react-hooks/rules-of-hooks
    if (n + 1 < runden) { if (zwischen) zwischen(n); setN(n + 1); }
    return null;
  }
  renderToStaticMarkup(createElement(Sonde));
  return gesehen;
}
