// ============================================================
//  WORTLAUT 525 — L'UNTERKUNFT-POSTFACH, À L'ÉCRAN (M2.reste-non-fait,
//  12.11.2026). La coque commune (gemeinsam/Postfach.jsx) reçoit les trois
//  sources du domaine (unterkunft/unterkunftPostfach.js), lues sur les données
//  que UnterkunftBereich a DÉJÀ chargées (aucune lecture neuve). Lecture seule.
//  Interrupteur AUS read_from["postfach:unterkunft"] = "an".
// ============================================================
import { useMemo } from "react";
import Postfach from "../../gemeinsam/Postfach.jsx";
import { heuteIso } from "../../../lib/dates.js";
import { UK_POSTFACH_QUELLEN, zahlungenQuelle, vertraegeQuelle, buchungenQuelle } from "../unterkunftPostfach.js";

const LABEL = Object.fromEntries(UK_POSTFACH_QUELLEN.map((q) => [q.id, q.label]));
const fehlerText = (q) => (q && q.isError ? String((q.error && q.error.message) || "nicht lesbar") : null);

export default function UnterkunftPostfach({ qZahlungen, qVertraege, qEntscheidungen, unterkuenfte = [], onSeg = null }) {
  const heute = heuteIso();
  const quellen = useMemo(() => [
    zahlungenQuelle(qZahlungen && qZahlungen.data != null ? qZahlungen.data : null, { heuteIso: heute, unterkuenfte, fehler: fehlerText(qZahlungen) }),
    vertraegeQuelle(qVertraege && qVertraege.data != null ? qVertraege.data : null, { heuteIso: heute, unterkuenfte, fehler: fehlerText(qVertraege) }),
    buchungenQuelle(qEntscheidungen && qEntscheidungen.data != null ? qEntscheidungen.data : null, { heuteIso: heute, fehler: fehlerText(qEntscheidungen) }),
  ], [qZahlungen, qVertraege, qEntscheidungen, unterkuenfte, heute]);
  return <Postfach titel="Unterkunft-Postfach" anker="unterkunft.postfach" quellen={quellen} quellenLabel={LABEL} heuteIso={heute}
    onGeste={onSeg ? (g) => g && g.seg && onSeg(g.seg) : null} />;
}
