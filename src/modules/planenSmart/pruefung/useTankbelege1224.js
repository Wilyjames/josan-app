// Z2 24.12 — les Tankbelege manquants jusqu'à la fin du mois affiché, sous la clé du Kraftstoff-Leitstand (déjà lue par l'onglet Lohn-Monat). null = pas lus.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { belegeFehlenBis } from "./quellen1224.js";

export function useTankbelege(monat, an) {
  const q = useQuery({ queryKey: ["kraftstoff", "leitstand"], queryFn: () => kraftstoffRepository.leitstand(), enabled: !!an });
  return useMemo(() => (an && q.isSuccess && !leseFehlerFuer("state:fuelreq") ? belegeFehlenBis({ anfragen: q.data && q.data.anfragen, monat }) : null), [an, q.isSuccess, q.data, monat]);
}
