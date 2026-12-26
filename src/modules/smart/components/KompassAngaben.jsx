// A6 · 26.12.2026 — unter jeder Zeile des Kompass : wer zuständig ist, bis wann, und wann die Sache fertig ist (kern/kompassZeile.js).
import { tt } from "../../../i18n.js";
import { kompassAngaben, zusammen } from "../../zwillingNeu/kern/kompassZeile.js";

export default function KompassAngaben({ eintraege, profil }) {
  if (!Array.isArray(eintraege) || !eintraege.length) return null;
  const a = kompassAngaben(zusammen(eintraege), profil);
  return (<>
    <small className="lgn-ang" data-ang="wer">{tt(a.wer)} · <b data-spaet={a.spaet ? "" : undefined}>{tt(a.frist)}</b></small>
    <small className="lgn-ang" data-ang="fertig">{tt("Fertig, wenn:")} {tt(a.fertig)}</small>
  </>);
}
