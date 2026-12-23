// ============================================================
//  23.12.2026 (C2, vitesse) — perf:app_tempo_1223 : LE LOHN-MONAT S'OUVRE QUAND IL EST PRÊT, SANS FIGER.
//  Mesuré (banc, téléphone ×4) : le mois était calculé trois fois, à chaque source qui arrivait (Anträge, Verwaltung, Kette AZK,
//  Abschlüsse) ; chaque fois 1,1 à 1,7 s d'un bloc, et les deux premières fois sur des sources incomplètes.
//  AN : les barres de chargement de l'écran tant que les sources sont en lecture, puis le mois et les deux d'avant en étapes, posés dans
//  les places partagées (lohnGeteilt1223.js) ; MonatTab, inchangé, les y trouve. Une source tombée compte comme rendue : MonatTab le
//  dit, comme avant. Une fois montré, l'écran ne se retire plus. AUS : MonatTab tout de suite.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { appTempoAn } from "../../../lib/appTempo1223.js";
import { inSchritten } from "../../../lib/inSchritten1223.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { monateVerfuegbar } from "../logic.js";
import { kategorienJeMaBauer } from "../lohnMonatQuelle.js";
import { useAzkAuszahlung } from "../useAzkAuszahlung.js";
import { kategorienPlatz } from "../lohnGeteilt1223.js";
import { ersteMonate, monatSchritte } from "../monatSchritte1223.js";

export default function MonatRuhig({ children, ...rest }) {
  const [an] = useState(() => appTempoAn());
  return an ? <Vorbereitet {...rest}>{children}</Vorbereitet> : children;
}
function Vorbereitet({ qVerwaltung, qAntraege, statusBereit, monat = null, einsaetze, sd, konfig, ist, statusMap, befund = null, sonderfaelle, children }) {
  const vwQ = useQuery(qVerwaltung), antraegeQ = useQuery(qAntraege), abschluesseQ = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });
  const kategorien = useMemo(() => kategorienPlatz([antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund], () => kategorienJeMaBauer({ antraege: antraegeQ.data, verwaltung: vwQ.data, sd, einsaetze, ist, befund })), [antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund]);
  const { einstQ, ketteQ, fuer } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer: kategorien, ist, befund });
  const [auf, setAuf] = useState(false);
  const bereit = statusBereit && ![vwQ, antraegeQ, abschluesseQ, einstQ, ketteQ].some((q) => q.isLoading);
  useEffect(() => {
    if (auf || !bereit) return undefined;
    let lebt = true; const zeigen = () => { if (lebt) setAuf(true); };
    inSchritten(monatSchritte({ monate: ersteMonate(monateVerfuegbar(einsaetze), monat), abschluesse: abschluesseQ.data, antraege: antraegeQ.data, verwaltung: vwQ.data, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer: kategorien, befund, sonderfaelle, azkAuszahlungFuer: fuer }), { lebt: () => lebt }).then(zeigen, zeigen);   // un calcul qui lève : MonatTab le refait et le dit
    return () => { lebt = false; };
  }, [auf, bereit, monat, abschluesseQ.data, antraegeQ.data, vwQ.data, einsaetze, sd, konfig, ist, statusMap, kategorien, befund, sonderfaelle, fuer]);
  if (auf) return children;
  return <section className="sec"><div className="sec-b" aria-busy="true" data-anker="lohn.monat-rechnet"><div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" /></div></section>;
}
