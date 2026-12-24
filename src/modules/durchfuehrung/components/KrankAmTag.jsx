// A6 (24.12.2026) — KRANK UND SCHICHT AM SELBEN TAG : la question sur la ligne du constat (clé lohn:krank_tag_antwort_1224, lib/krankTagAntwort1224.js).
//  Trois réponses, chacune dit ce qui est payé. Sans réponse : rien ne change, l'alerte du Prüfassistent reste. Droits : ceux du constat, rien de plus.
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { krankAusgefallen, krankTagAn, krankTagRest, krankTagSchicht, krankTagUrteil } from "../../../lib/krankTagAntwort1224.js";
import { isoDay } from "../../../lib/dates.js";
import { gleicherName } from "../../../lib/format.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { eintragVon } from "../logic.js";

/** null : pas de Krank accordé ce jour-là, clé éteinte, ou Schicht constatée « nicht durchgeführt » (déjà répondu). `beide` : la paie compte aujourd'hui les deux (sans constat ni Ist-Zeit
 *  freigegeben, la Schicht n'est pas encore payée). `urteil` : celui de la paie, pour le JOUR entier (`liste` : les autres lignes de la semaine). `zusatz` : state:zeitbefunde, les décomptes. */
export function krankTagFrage(z, { state, week, antrag, ist, zusatz = null, liste = [] } = {}) {
  if (!krankTagAn() || !antrag || antrag.typ !== "krank" || !z || z.status === "nicht_durchgefuehrt") return null;
  const karte = befundKarte({ ist: ist || {}, zusatz: zusatz || {} }), tag = z.datum ? isoDay(z.datum) : "", bezahlt = (x) => !x.unbestaetigt && !(x.wirk && !x.wirk.lohn);
  const lage = (x) => { const r = eintragVon(state || {}, week.tag, x.name, x.schichtKey); return krankTagSchicht(x, (r && r.st === "durchgefuehrt" && r.tagAntwort) || "", karte.istFuer({ ...x, date: x.datum, monday: week.monday, weekTag: week.tag }), tag); };
  const hier = lage(z), andere = liste.filter((x) => x !== z && x.schichtKey !== z.schichtKey && x.tag === z.tag && gleicherName(x.name, z.name) && x.status !== "nicht_durchgefuehrt" && bezahlt(x)).map(lage);
  const ausgefallen = liste.filter((x) => x.tag === z.tag && gleicherName(x.name, z.name) && krankAusgefallen(eintragVon(state || {}, week.tag, x.name, x.schichtKey))).reduce((n, x) => n + (+x.net || 0), 0), alle = bezahlt(z) ? [hier, ...andere] : andere, urteil = krankTagUrteil(alle);
  return { antwort: hier.antwort, istGilt: hier.istGilt, unbezahlt: !bezahlt(z), beide: bezahlt(z) && (z.status === "durchgefuehrt" || hier.istGilt), urteil, rest: urteil.weg ? krankTagRest(alle, ausgefallen) : 0 };
}

const ANTWORT = Object.freeze({ gearbeitet: "Hat trotz Krankmeldung gearbeitet.", frueher_weg: "Ist während der Schicht krank gegangen." });
/** Ce que la réponse fait dans la paie, dit comme la paie le juge. */
const stunden = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, "0")} Std.`;
export function krankTagFolge({ antwort, istGilt, unbezahlt, urteil, rest = 0 }) {
  if (unbezahlt) return "Diese Schicht wird nicht bezahlt. Krank zählt weiter.";
  if (urteil.weg && rest > 0) return `Bezahlt werden die geleisteten Stunden als Arbeit und ${stunden(rest)} als Krank, zusammen nie mehr als geplant.`;
  if (urteil.weg) return antwort === "gearbeitet" ? "Bezahlt wird die Schicht, Krank zählt an diesem Tag nicht." : "Bezahlt werden die geleisteten Stunden, Krank zählt an diesem Tag nicht.";
  if (urteil.wartet) return antwort === "frueher_weg" && !istGilt ? "Es fehlt die freigegebene Ist-Zeit: solange zählen Schicht und Krank, und der Monat lässt sich nicht abschließen."
    : "Bei einer anderen Schicht an diesem Tag fehlt die freigegebene Ist-Zeit: solange zählt auch Krank, und der Monat lässt sich nicht abschließen.";
  return "Die Schicht ist mit 0 Stunden abgerechnet: bezahlt wird Krank.";
}

export default function KrankAmTag({ z, frageStand, fragt, busy, setze, zeileText }) {
  if (!z || !frageStand) return null;
  const { antwort, beide, urteil } = frageStand;
  if (antwort) return <div className="kf-item-z" data-testid="krank-tag-antwort"><span>{urteil.weg ? "" : "⚠ "}{tt(ANTWORT[antwort])} {tt(krankTagFolge(frageStand))}</span></div>;
  if (!fragt) return <div className="kf-item-z" data-testid="krank-tag-offen"><span className="fns">⚠ {tt("Krankmeldung und Schicht am selben Tag: noch nicht geklärt, ob gearbeitet wurde.")}</span></div>;
  const nicht = async () => {
    if (!await frage({ titel: tt("Hat nicht gearbeitet?"), text: zeileText(z), details: tt("Bezahlt wird Krank, die Schicht nicht. Der Mitarbeiter wird benachrichtigt."), gefahr: true, okLabel: tt("Hat nicht gearbeitet") })) return;
    await setze(z, "nicht_durchgefuehrt", { grundId: "krank" });
  };
  const ja = (tagAntwort) => setze(z, "durchgefuehrt", { tagAntwort });
  return <div className="kf-lt-form no-print" data-testid="krank-tag-frage" role="group" aria-label={tt("Krankmeldung und Schicht am selben Tag")}>
    <b>⚠ {tt("Krankmeldung und Schicht am selben Tag. Was stimmt?")}</b>
    <span className="fns">{tt(urteil.weg ? "Für eine andere Schicht an diesem Tag ist geantwortet: der ganze Tag Krank zählt nicht mehr. Was stimmt hier?" : beide ? "Bis zur Antwort zählen beide im Lohn, und der Monat lässt sich nicht abschließen." : "Bis zur Antwort zählt im Lohn nur Krank, die Schicht noch nicht.")}</span>
    <div className="kf-lt-akt">
      <button className="bst-ok" data-anker="df.krank-gearbeitet" disabled={busy} onClick={() => ja("gearbeitet")}>{tt("Hat gearbeitet")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-nicht" disabled={busy} onClick={nicht}>{tt("Hat nicht gearbeitet")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-gegangen" disabled={busy} onClick={() => ja("frueher_weg")}>{tt("Ist krank gegangen")}</button>
    </div>
    <span className="fns">{tt("Hat gearbeitet: bezahlt wird die Schicht. Hat nicht gearbeitet: bezahlt wird Krank. Ist krank gegangen: bezahlt werden die geleisteten Stunden als Arbeit und der Rest der Schicht als Krank, dafür die Ist-Zeit eintragen.")}</span>
  </div>;
}
