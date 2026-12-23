// 23.12.2026 (C2, vitesse) — perf:app_tempo_1223 : LE GELD DU PLAN D'ABORD, EN ÉTAPES, PUIS L'ÉCRAN QUI LE LIT.
//  `buildGeld` relit tout le plan : téléphone ×4, 0,25 à 0,45 s d'un bloc, deux fois (avant et après la Bestätigung).
//  AN : `warten` tant que ses sources sont en lecture (4 s au plus) et que le calcul avance ; le résultat est dans la place partagée
//  (geldGeteilt1223.js), l'écran l'y trouve. Une fois montré, l'écran ne se retire plus. AUS : l'écran tout de suite.
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { appTempoAn } from "../../../lib/appTempo1223.js";
import { inSchritten } from "../../../lib/inSchritten1223.js";
import { ERLOES_SCHICHT_QK } from "../../ln/erloesSchicht.js";
import { erloesSchichtRepository } from "../../ln/erloesSchichtRepository.js";
import { useRechnregEineQuelle } from "../../ln/useRechnregEineQuelle1213.js";
import { geldSchritte } from "../geldGeteilt1223.js";
import { useLohnPforte } from "../lohnPforte.js";

const HOECHSTENS_MS = 4000;
const BALKEN = <section className="sec"><div className="sec-b" aria-busy="true" data-anker="statistik.geld-rechnet"><div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" /></div></section>;
export default function GeldRuhig({ children, warten = BALKEN, ...q }) {
  const [an] = useState(() => appTempoAn() && !!(q.data && q.data.weeks));
  return an ? <Vorbereitet {...q} warten={warten}>{children}</Vorbereitet> : children;
}
function Vorbereitet({ data, fin, fuelwk, rechnreg, ist, befund = null, warten, children }) {
  const lohnZaehlt = useLohnPforte(data), register = useRechnregEineQuelle(rechnreg), ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });
  const [auf, setAuf] = useState(false), bereit = !!lohnZaehlt && !ezQ.isLoading, karte = ezQ.data;
  useEffect(() => { if (auf) return undefined; const uhr = setTimeout(() => setAuf(true), HOECHSTENS_MS); return () => clearTimeout(uhr); }, [auf]);
  useEffect(() => {
    if (auf || !bereit) return undefined;
    let lebt = true; const zeigen = () => { if (lebt) setAuf(true); };
    inSchritten(geldSchritte([data, fin, fuelwk, register, ist, befund, lohnZaehlt, karte]), { lebt: () => lebt }).then(zeigen, zeigen);
    return () => { lebt = false; };
  }, [auf, bereit, data, fin, fuelwk, register, ist, befund, lohnZaehlt, karte]);
  return auf ? children : warten;
}
