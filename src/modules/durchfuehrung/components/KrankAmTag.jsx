// A6 (24.12.2026) — KRANK UND SCHICHT AM SELBEN TAG : la question sur la ligne du constat (clé lohn:krank_tag_antwort_1224, lib/krankTagAntwort1224.js).
//  Trois réponses, chacune dit ce qui est payé. Sans réponse : rien ne change, l'alerte du Prüfassistent reste. Droits : ceux du constat, rien de plus.
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { istGiltFuerLohn, krankTagAn } from "../../../lib/krankTagAntwort1224.js";
import { isoDay } from "../../../lib/dates.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { eintragVon } from "../logic.js";

/** null : pas de Krank accordé ce jour-là, clé éteinte, ou Schicht constatée « nicht durchgeführt » (déjà répondu). `beide` : la paie compte aujourd'hui les deux (sans constat ni Ist-Zeit freigegeben, la Schicht n'est pas encore payée). `istFehlt` : partie malade, mais aucune Ist-Zeit freigegeben. */
export function krankTagFrage(z, { state, week, antrag, ist } = {}) {
  if (!krankTagAn() || !antrag || antrag.typ !== "krank" || !z || z.status === "nicht_durchgefuehrt") return null;
  const r = eintragVon(state || {}, week.tag, z.name, z.schichtKey), antwort = (r && r.st === "durchgefuehrt" && r.tagAntwort) || "";
  const istGilt = istGiltFuerLohn(z, befundKarte({ ist: ist || {} }).istFuer(z), z.datum ? isoDay(z.datum) : "");
  return { antwort, istFehlt: antwort === "frueher_weg" && !istGilt, beide: !z.unbestaetigt && (z.status === "durchgefuehrt" || istGilt) };
}

export default function KrankAmTag({ z, frageStand, fragt, busy, setze, zeileText }) {
  if (!z || !frageStand) return null;
  const { antwort, istFehlt, beide } = frageStand;
  if (antwort) return <div className="kf-item-z" data-testid="krank-tag-antwort"><span>{antwort === "gearbeitet"
    ? tt("Hat trotz Krankmeldung gearbeitet: bezahlt wird die Schicht, Krank zählt an diesem Tag nicht.")
    : istFehlt ? `⚠ ${tt("Ist während der Schicht krank gegangen. Es fehlt die freigegebene Ist-Zeit: solange zählen Schicht und Krank, und der Monat lässt sich nicht abschließen.")}`
      : tt("Ist während der Schicht krank gegangen: bezahlt werden die geleisteten Stunden, Krank zählt an diesem Tag nicht.")}</span></div>;
  if (!fragt) return <div className="kf-item-z" data-testid="krank-tag-offen"><span className="fns">⚠ {tt("Krankmeldung und Schicht am selben Tag: noch nicht geklärt, ob gearbeitet wurde.")}</span></div>;
  const nicht = async () => {
    if (!await frage({ titel: tt("Hat nicht gearbeitet?"), text: zeileText(z), details: tt("Bezahlt wird Krank, die Schicht nicht. Der Mitarbeiter wird benachrichtigt."), gefahr: true, okLabel: tt("Hat nicht gearbeitet") })) return;
    await setze(z, "nicht_durchgefuehrt", { grundId: "krank" });
  };
  const ja = (tagAntwort) => setze(z, "durchgefuehrt", { tagAntwort });
  return <div className="kf-lt-form no-print" data-testid="krank-tag-frage" role="group" aria-label={tt("Krankmeldung und Schicht am selben Tag")}>
    <b>⚠ {tt("Krankmeldung und Schicht am selben Tag. Was stimmt?")}</b>
    <span className="fns">{tt(beide ? "Bis zur Antwort zählen beide im Lohn, und der Monat lässt sich nicht abschließen." : "Bis zur Antwort zählt im Lohn nur Krank, die Schicht noch nicht.")}</span>
    <div className="kf-lt-akt">
      <button className="bst-ok" data-anker="df.krank-gearbeitet" disabled={busy} onClick={() => ja("gearbeitet")}>{tt("Hat gearbeitet")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-nicht" disabled={busy} onClick={nicht}>{tt("Hat nicht gearbeitet")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-gegangen" disabled={busy} onClick={() => ja("frueher_weg")}>{tt("Ist krank gegangen")}</button>
    </div>
    <span className="fns">{tt("Hat gearbeitet: bezahlt wird die Schicht. Hat nicht gearbeitet: bezahlt wird Krank. Ist krank gegangen: bezahlt werden die geleisteten Stunden, dafür die Ist-Zeit eintragen.")}</span>
  </div>;
}
