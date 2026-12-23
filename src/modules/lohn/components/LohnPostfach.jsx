// ============================================================
//  WORTLAUT 525 — LE LOHN-POSTFACH, À L'ÉCRAN (M2.reste-non-fait, 12.11.2026).
//  La coque commune (gemeinsam/Postfach.jsx) reçoit les quatre sources du
//  domaine (lohn/lohnPostfach.js). Chaque entrée renvoie à l'onglet du Lohn qui
//  la traite (`onGeste` → setSeg). Lecture seule.
//  Interrupteur AUS read_from["postfach:lohn"] = "an" : éteint, rien ne paraît.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Postfach from "../../gemeinsam/Postfach.jsx";
import { heuteIso } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js";
import { lohnKlaerungRepository, LOHN_KLAERUNG_QK } from "../klaerung.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { LOHN_POSTFACH_QUELLEN, klaerungQuelle, abzugQuelle, monateQuelle, abwesenheitQuelle } from "../lohnPostfach.js";

const LABEL = Object.fromEntries(LOHN_POSTFACH_QUELLEN.map((q) => [q.id, q.label]));
const fehlerText = (q) => (q.isError ? String((q.error && q.error.message) || "nicht lesbar") : null);

export default function LohnPostfach({ onSeg = null }) {
  const klaerungQ = useQuery({ queryKey: LOHN_KLAERUNG_QK, queryFn: () => lohnKlaerungRepository.liste() });
  const abzugQ = useQuery({ queryKey: ["kraftstoff", "lohnabzuege", "alle"], queryFn: () => kraftstoffRepository.lohnabzuege() });
  const abschlussQ = useQuery({ queryKey: ["abschluss"], queryFn: () => abschlussRepository.list() });
  const antraegeQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) });
  const heute = heuteIso();
  const quellen = useMemo(() => [
    klaerungQuelle(klaerungQ.data ?? null, fehlerText(klaerungQ)),
    abzugQuelle(abzugQ.data ?? null, fehlerText(abzugQ)),
    monateQuelle(abschlussQ.data ?? null, heute, fehlerText(abschlussQ)),
    abwesenheitQuelle(antraegeQ.data ?? null, heute, fehlerText(antraegeQ)),
  ], [klaerungQ, abzugQ, abschlussQ, antraegeQ, heute]);
  return <Postfach titel="Lohn-Postfach" anker="lohn.postfach" quellen={quellen} quellenLabel={LABEL} heuteIso={heute}
    onGeste={onSeg ? (g) => g && g.seg && onSeg(g.seg, g.monat || null) : null} />;
}
