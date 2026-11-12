// ============================================================
//  LOT C (11.11.2026) · F1 (lot K) — L'AUSGLEICH D'UN MOIS ROUVERT DANS LA
//  SOUS-VUE « LOHN-GRUNDLAGE » DE L'APP, DERRIÈRE UN INTERRUPTEUR.
//
//  La sous-vue « Lohn-Monat » de legacy/App.jsx calcule le mois SANS
//  l'Ausgleich : sur le monde du banc lot K (octobre rouvert), novembre y
//  lit 630,00 € quand le Lohn-Monat paie 750,00 €. Lui passer
//  `ausgleichFuer` change un montant affiché : DECISIONS-1111, règle
//  générale — cela se livre derrière un interrupteur, AUS par défaut.
//
//    app_config.read_from["lohn_grundlage_ausgleich"] = "ein"
//
//   · absent / autre valeur (AUS, défaut) : l'écran d'aujourd'hui, à l'octet —
//     aucune lecture de plus (les trois requêtes sont `enabled:false`) ;
//   · "ein" : le même bâtisseur que le Lohn-Monat (`lohnAusgleichBauer`,
//     mêmes clés de cache que `useLohnAusgleich`), passé à
//     `lohnMonatArgumente({ …, ausgleichFuer })`.
//  Aucun calcul ici ; aucune règle de paie ne change ; rien d'enregistré n'est modifié.
//  Banc : src/__tests__/lot-c-app-1111/f1-grundlage-ausgleich-schalter.test.js
//  Doc  : docs/schalter/lohn-grundlage-ausgleich.md
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { readFromKarte } from "../../data/backendFlag.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { lohnAusgleichBauer } from "./lohnMonatQuelle.js";

export const GRUNDLAGE_AUSGLEICH_SCHALTER = "lohn_grundlage_ausgleich";

/** L'interrupteur est-il allumé ? Absent ou toute autre valeur que "ein" : AUS. */
export function grundlageAusgleichAn(karte = readFromKarte()) {
  return !!karte && typeof karte === "object" && karte[GRUNDLAGE_AUSGLEICH_SCHALTER] === "ein";
}

/** Ce qui s'ajoute aux arguments du mois : rien (AUS, ou bâtisseur absent), ou `{ ausgleichFuer }`. */
export function grundlageAusgleichArgument(an, fuer) {
  return an && typeof fuer === "function" ? { ausgleichFuer: fuer } : {};
}

/** Le bâtisseur de l'Ausgleich pour la sous-vue, ou `null` quand l'interrupteur est AUS
 *  (aucune requête ne part alors). Mêmes arguments et mêmes clés que `useLohnAusgleich`. */
export function useGrundlageAusgleich({ sd, einsaetze, konfig, ist, statusMap = null, kategorienJeMaFuer = null, befund = null,
  sonderfaelle = undefined, azkAuszahlungFuer = null }) {
  const an = grundlageAusgleichAn();
  const antraegeQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []), enabled: an });
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht(), enabled: an });
  const abschluesseQ = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list(), enabled: an });
  const altQuellen = useMemo(() => ({ antraege: antraegeQ.data, verwaltung: vwQ.data, ...((azkAuszahlungFuer && azkAuszahlungFuer.quellen) || {}) }),
    [antraegeQ.data, vwQ.data, azkAuszahlungFuer]);
  return useMemo(() => (an ? lohnAusgleichBauer({ abschluesse: abschluesseQ.data || null, altQuellen, einsaetze, sd, konfig, ist, statusMap,
    kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer }) : null),
  [an, abschluesseQ.data, altQuellen, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer]);
}
