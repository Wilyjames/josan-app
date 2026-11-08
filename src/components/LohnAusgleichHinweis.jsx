// ============================================================
//  LN-ABGLEICH dans la sous-vue « Lohn-Monat » (App.jsx, LohnMonatView) —
//  lot E1, Business-Audit 05.11.2026.
//
//  Constat : l'Ausgleich d'un mois déjà payé (wieder geöffnet, ou « nach der
//  alten Regel ausgezahlt » — modules/lohn/lohnAusgleich.js) n'apparaissait
//  qu'à « Lohn (automatisch) » (LohnBereich). La sous-vue, qui garde son
//  export CSV/DATEV, ne disait ni « bereits ausgezahlt » ni le Ausgleich — ni
//  l'avertissement « hier nicht noch einmal auszahlen oder exportieren ».
//
//  LECTURE SEULE. Les deux bandeaux de LohnBereich, calculés par la MÊME
//  fonction (`lohnAusgleichBauer`, mêmes arguments, mêmes clés de cache) ;
//  rien n'est écrit, aucun montant de cette sous-vue n'est changé : le
//  bandeau dit que le Ausgleich est verrechnet à « Lohn (automatisch) ».
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { lohnAusgleichSaetze } from "./lohnAusgleichSaetze.js";
import { sGet } from "../lib/storage.js";
import { lohnAusgleichBauer, LOHN_ANTRAEGE_QK, LOHN_VERWALTUNG_QK } from "../modules/lohn/lohnMonatQuelle.js";
import { abschlussRepository } from "../modules/abschluss/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";

export default function LohnAusgleichHinweis({ lmq, sd, ist, befund = null, mk }) {
  const abschluesseQ = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });
  const antraegeQ = useQuery({ queryKey: LOHN_ANTRAEGE_QK, queryFn: () => sGet("state:antraege", []) });
  const vwQ = useQuery({ queryKey: LOHN_VERWALTUNG_QK, queryFn: () => verwaltungRepository.uebersicht() });
  const { einsaetze, konfig, statusMap, kategorienJeMaFuer, sonderfaelle, azkAuszahlungFuer: azk } = lmq || {};
  // `lmq` est un objet neuf à chaque rendu : on suit ses champs (mémoïsés par useLohnMonatQuellen), pas l'objet.
  const saetze = useMemo(() => {
    if (!einsaetze || !mk) return [];
    const altQuellen = { antraege: antraegeQ.data, verwaltung: vwQ.data, ...((azk && azk.quellen) || {}) };
    const fuer = lohnAusgleichBauer({ abschluesse: abschluesseQ.data || null, altQuellen, einsaetze, sd, konfig, ist,
      statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer: azk });
    return lohnAusgleichSaetze({ mk, ausgleichMonat: fuer(mk), ausgleichEigen: fuer.eigen(mk) });
  }, [einsaetze, konfig, statusMap, kategorienJeMaFuer, sonderfaelle, azk, mk, abschluesseQ.data, antraegeQ.data, vwQ.data, sd, ist, befund]);
  if (!saetze.length) return null;
  return (<>{saetze.map((s) => (
    <div key={s.art} className="hint" role="note" data-anker={s.art === "eigen" ? "lohnmonat-bereits-ausgezahlt" : "lohnmonat-ausgleich-vormonat"} style={{ fontWeight: 700 }}>{s.text}</div>))}</>);
}
