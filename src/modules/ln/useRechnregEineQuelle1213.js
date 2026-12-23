// ============================================================
//  Z1 · LOT N3 (13.12.2026) — audit app-BUSINESS-1213, HAUT 4 : UNE SEULE SOURCE « FACTURE PAYÉE » POUR LA STATISTIK.
//  Clé fix:rechnung_bezahlt_eine_quelle_1213 ET rechnung:bezahlt_1130 (le Zahlungseingang existe) : le registre lu par la
//  Statistik (buildGeld : « Erlös eingegangen », « Noch zu kassieren ») porte aussi les paiements saisis dans la Zuordnung
//  (rechnungKreis1213.js#rechnregMitZahlung) — la même vérité que le LV-Tracker et le réseau. AUS : le registre tel quel,
//  aucune requête de plus (l'observer n'est pas activé).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { rechnungRepository, RECHNUNG_QK } from "./rechnungRepository.js";
import { rechnungBezahltAn } from "./rechnungBezahlt.js";
import { rechnregMitZahlung } from "./rechnungKreis1213.js";
import { N3_SCHALTER, n3An } from "../../lib/business1213.js";

/** Les deux clés : la nôtre ET le geste Zahlungseingang. */
export const eineQuelleAn = () => n3An(N3_SCHALTER.bezahltEineQuelle) && rechnungBezahltAn();

export function useRechnregEineQuelle(rechnreg) {
  const an = eineQuelleAn();
  const q = useQuery({ queryKey: RECHNUNG_QK, queryFn: () => rechnungRepository.list(), enabled: an });
  return useMemo(() => (an && q.data ? rechnregMitZahlung(rechnreg, q.data) : rechnreg), [an, q.data, rechnreg]);
}
