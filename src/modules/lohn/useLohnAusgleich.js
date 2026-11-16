// ============================================================
//  LOT K 1 (11.11.2026) — L'AUSGLEICH D'UN MOIS ROUVERT, POUR TOUT ÉCRAN
//  QUI MONTRE UN CHIFFRE DU LOHN-MONAT.
//
//  L'écran Lohn-Monat (LohnBereich.jsx, MonatTab) construit `ausgleichFuer`
//  avec `lohnAusgleichBauer` et le passe à `lohnMonatArgumente`. Trois écrans
//  voisins calculaient le même mois SANS lui : les Lohnabzüge (« verfügbar »),
//  la Gesamtübersicht du Büro (« Baustelle € ») et la comparaison du mois
//  précédent. Mesuré sur le monde du banc (lot-k-…-flaechen) : octobre rouvert,
//  payé 1 000,00 €, recalculé 1 120,00 € → novembre porte +120,00 € d'Ausgleich ;
//  ces écrans montraient 630,00 € quand le Lohn-Monat paie 750,00 €.
//
//  Ce hook EST la ligne du MonatTab, écrite une fois : mêmes clés de cache
//  (["abschluss"], ["antraege","lohn"], ["verwaltung","uebersicht"]) — aucune
//  requête de plus quand le Lohn-Monat a déjà été ouvert —, même bâtisseur,
//  mêmes arguments. Aucun calcul ici.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { lohnAusgleichBauer } from "./lohnMonatQuelle.js";

/** `(monat) => lohnAusgleich | null`, à passer tel quel à `lohnMonatArgumente({ …, ausgleichFuer })`.
 *  Tant que les Abschlüsse ne sont pas lus, le bâtisseur rend `null` (aucun Ausgleich inventé). */
export function useLohnAusgleich({ sd, einsaetze, konfig, ist, statusMap = null, kategorienJeMaFuer = null, befund = null,
  sonderfaelle = undefined, azkAuszahlungFuer = null }) {
  const antraegeQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) });
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() });
  const abschluesseQ = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });
  const altQuellen = useMemo(() => ({ antraege: antraegeQ.data, verwaltung: vwQ.data, ...((azkAuszahlungFuer && azkAuszahlungFuer.quellen) || {}) }),
    [antraegeQ.data, vwQ.data, azkAuszahlungFuer]);
  return useMemo(() => lohnAusgleichBauer({ abschluesse: abschluesseQ.data || null, altQuellen, einsaetze, sd, konfig, ist, statusMap,
    kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer }),
  [abschluesseQ.data, altQuellen, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer]);
}
