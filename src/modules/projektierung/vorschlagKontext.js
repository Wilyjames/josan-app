// ============================================================
//  PROJEKTIERUNG · LE CONTEXTE DU PLANUNGSASSISTENT, POUR LA PROPOSITION
//
//  Baustein 4 (17.11.2026). Le module ne refait pas le contexte : il lit les
//  mêmes sources que le Wochenplan (Verwaltung, notes, Unterkünfte, matrice
//  des distances — les mêmes requêtes, donc le même cache) et les passe à
//  l'assemblage de la maison, `assistentCtxFuer`. Appelé seulement quand la
//  clé `projektierung:besetzung_vorschlag` est allumée (BesetzungAbgleich.jsx).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { assistentCtxFuer } from "../../lib/assistent/assistCtx.js";
import { useVerwaltung } from "../verwaltung/hooks.js";
import { useNotation } from "../notation/hooks.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../unterkunft/repository.js";
import { distanzRepository, DISTANZ_QK } from "../einsatzsteuerung/repository.js";

/**
 * Le contexte du Planungsassistent, assemblé par le code de la maison (`assistentCtxFuer`) :
 * `(Date) => ctx`, ou `null` tant qu'une source n'est pas lue — jamais un contexte fabriqué.
 */
export function useVorschlagKontext({ data, antraege, verf, qualis }) {
  const vw = useVerwaltung();
  const notation = useNotation();
  const uk = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const dist = useQuery({ queryKey: DISTANZ_QK, queryFn: () => distanzRepository.lesen() });
  const unterkuenfte = uk.isSuccess ? uk.data : null;
  const distanzMatrix = dist.isSuccess ? dist.data : null;
  return useMemo(() => assistentCtxFuer({ data, antraege, verf, qualis, vw, unterkuenfte, distanzMatrix, bewertungEreignisse: notation.bewertungEreignisse }),
    [data, antraege, verf, qualis, vw, unterkuenfte, distanzMatrix, notation.bewertungEreignisse]);
}
