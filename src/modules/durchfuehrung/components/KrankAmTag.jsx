// A6 (24.12.2026) — KRANK UND SCHICHT AM SELBEN TAG : la question sur la ligne du constat (clé lohn:krank_tag_antwort_1224, lib/krankTagAntwort1224.js).
//  Trois réponses, chacune dit ce qui est payé. Sans réponse : la Schicht seule est payée, l'alerte du Prüfassistent reste. Droits : ceux du constat, rien de plus.
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { krankAusgefallen, krankTagAn, krankTagRest, krankTagSchicht, krankTagUrteil, krankTagVoll, summeNet, ueberMitternacht } from "../../../lib/krankTagAntwort1224.js";
import { isoDay } from "../../../lib/dates.js";
import { gleicherName } from "../../../lib/format.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { eintragVon } from "../logic.js";
import { krankTagBoden } from "../../lohn/krankTagBoden1224.js";
import { istEinsatz } from "../../../lib/lohn.js";

const alsEinsatz = (x, week) => ({ ...x, date: x.datum, monday: week.monday, weekTag: week.tag });
/** La Krankmeldung qui commence le LENDEMAIN d'une Nachtschicht quittée avant la fin : l'heure réelle (même pas encore freigegeben) s'arrête avant le plan, ou la réponse est déjà donnée. */
export function krankFolgetag(z, { abwesend, state, week, ist, zusatz = null } = {}) {
  if (!krankTagAn() || !z || !z.datum || !ueberMitternacht(z)) return null;
  const a = abwesend({ ...z, date: null, datum: null, tag: z.tag + 1 }); if (!a || a.typ !== "krank" || abwesend(z)) return null;
  const r = eintragVon(state || {}, week.tag, z.name, z.schichtKey), rec = befundKarte({ ist: ist || {}, zusatz: zusatz || {} }).istFuer(alsEinsatz(z, week));
  const g = rec ? istEinsatz(z, { ...rec, st: "ok" }, isoDay(z.datum)) : null;
  return (r && r.st === "durchgefuehrt" && r.tagAntwort === "frueher_weg") || (g && g.ist && g.e.net < (+z.net || 0)) ? a : null;
}

/** null : pas de Krank accordé ce jour-là, clé éteinte, ou Schicht constatée « nicht durchgeführt » (déjà répondu). `beide` : la paie compte la Schicht alors que Krank est accordé (sans constat ni Ist-Zeit
 *  freigegeben, la Schicht n'est pas encore payée). `urteil` : celui de la paie, pour le JOUR entier (`liste` : les autres lignes de la semaine). `zusatz` : state:zeitbefunde, les décomptes. */
export function krankTagFrage(z, { state, week, antrag, ist, zusatz = null, liste = [], sd = null, folgetag = false } = {}) {
  if (!krankTagAn() || !antrag || antrag.typ !== "krank" || !z || z.status === "nicht_durchgefuehrt") return null;
  const karte = befundKarte({ ist: ist || {}, zusatz: zusatz || {} }), tag = z.datum ? isoDay(z.datum) : "", bezahlt = (x) => !x.unbestaetigt && !(x.wirk && !x.wirk.lohn), zaehlt = (x) => bezahlt(x) && (x.status === "durchgefuehrt" || lage(x).istGilt);
  const lage = (x) => { const r = eintragVon(state || {}, week.tag, x.name, x.schichtKey); return krankTagSchicht(x, (r && r.st === "durchgefuehrt" && r.tagAntwort) || "", karte.istFuer(alsEinsatz(x, week)), tag); };
  const hier = lage(z), andere = liste.filter((x) => x !== z && x.schichtKey !== z.schichtKey && x.tag === z.tag && gleicherName(x.name, z.name) && x.status !== "nicht_durchgefuehrt" && zaehlt(x)).map(lage);
  const ausgefallen = liste.filter((x) => x.tag === z.tag && gleicherName(x.name, z.name) && krankAusgefallen(eintragVon(state || {}, week.tag, x.name, x.schichtKey))), alle = zaehlt(z) ? [hier, ...andere] : andere, urteil = krankTagUrteil(alle);
  const mitBoden = (min) => (min > 0 ? min + krankTagBoden(tag, krankTagVoll(alle, ausgefallen), { name: z.name, sd }) : 0);
  return { antwort: hier.antwort, istGilt: hier.istGilt, unbezahlt: !bezahlt(z), unbestaetigt: !!z.unbestaetigt, beide: bezahlt(z) && (z.status === "durchgefuehrt" || hier.istGilt), urteil, rest: urteil.weg ? mitBoden(krankTagRest(alle, urteil.offen ? 0 : summeNet(ausgefallen))) : 0, folgetag };
}

/** La question attend-elle encore quelqu'un ? Sans réponse, ou « krank gegangen » sans Ist-Zeit freigegeben : le mois ne se clôt pas, la ligne reste dans « Nur offene ». */
export const krankFrageOffen = (f) => !!f && (!f.antwort || f.urteil.wartet === true);

const ANTWORT = Object.freeze({ gearbeitet: "Hat trotz Krankmeldung gearbeitet.", frueher_weg: "Ist während der Schicht krank gegangen." });
/** Ce que la réponse fait dans la paie, dit comme la paie le juge. */
const stunden = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, "0")} Std.`;
export function krankTagFolge({ antwort, istGilt, unbezahlt, unbestaetigt = false, urteil, rest = 0, folgetag = false }) {
  if (unbezahlt && unbestaetigt) return "Wird bezahlt, sobald die Einsatzleitung die Schicht bestätigt. Bis dahin zählt Krank.";
  if (unbezahlt) return "Diese Schicht wird nicht bezahlt. Krank zählt weiter.";
  if (urteil.wartet && !folgetag) return antwort === "frueher_weg" && !istGilt ? "Es fehlt die freigegebene Ist-Zeit: solange zählt die ganze Schicht als gearbeitet, Krank zählt nicht, und der Monat lässt sich nicht abschließen."
    : "Bei einer anderen Schicht an diesem Tag fehlt die freigegebene Ist-Zeit: solange zählt sie ganz als gearbeitet, und der Monat lässt sich nicht abschließen.";
  if (urteil.wartet) return "Es fehlt die freigegebene Ist-Zeit: bis dahin zählt die ganze Schicht als gearbeitet.";
  if (urteil.weg && rest > 0) return `Bezahlt werden die geleisteten Stunden als Arbeit und ${stunden(rest)} als Krank, zusammen so viel wie für den ganzen Tag.`;
  if (urteil.weg) return antwort === "gearbeitet" ? "Bezahlt wird die Schicht, Krank zählt an diesem Tag nicht." : "Bezahlt werden die geleisteten Stunden, Krank zählt an diesem Tag nicht.";
  return "Die Schicht ist mit 0 Stunden abgerechnet: bezahlt wird Krank.";
}

/** Le mois est clos et la question attend encore : répondre n'est possible qu'après la réouverture (ABNAHME-2, 24.12). `monatZu` : { wort, wer, oeffnen } ; `oeffnen` seulement pour qui en a déjà le droit. */
function MonatZu({ monatZu }) {
  if (!monatZu) return null;
  return <div className="kf-lt-akt" data-testid="krank-tag-monat-zu"><span className="fns">🔒 {monatZu.wort} {tt("ist abgeschlossen.")} {tt(monatZu.oeffnen ? "Zum Klären den Monat wieder öffnen, dann hier antworten." : "Zum Klären muss der Monat wieder geöffnet werden.")}{!monatZu.oeffnen && monatZu.wer ? ` ${tt("Das können")}: ${monatZu.wer}.` : ""}</span>
    {monatZu.oeffnen ? <button className="btn-ghost sm no-print" data-anker="df.krank-monat" onClick={monatZu.oeffnen}>{tt("Zum Monatsabschluss")}</button> : null}</div>;
}

export default function KrankAmTag({ z, frageStand, fragt, busy, setze, zeileText, bestaetigtMit = false, monatZu = null }) {
  if (!z || !frageStand) return null;
  const { antwort, beide, urteil, folgetag } = frageStand, zu = monatZu && krankFrageOffen(frageStand) ? <MonatZu monatZu={monatZu} /> : null;
  if (antwort) return <div className="kf-item-z" data-testid="krank-tag-antwort"><span>{urteil.weg && !urteil.wartet && !frageStand.unbezahlt ? "" : "⚠ "}{tt(folgetag && antwort === "gearbeitet" ? "Die Schicht war früher zu Ende." : ANTWORT[antwort])} {tt(krankTagFolge(frageStand))}</span>{zu}</div>;
  if (!fragt) return <div className="kf-item-z" data-testid="krank-tag-offen"><span className="fns">⚠ {tt("Krankmeldung und Schicht am selben Tag: noch nicht geklärt, ob gearbeitet wurde.")}</span>{zu}</div>;
  const nicht = async () => {
    if (!await frage({ titel: tt("Hat nicht gearbeitet?"), text: zeileText(z), details: tt("Bezahlt wird Krank, die Schicht nicht. Der Mitarbeiter wird benachrichtigt."), gefahr: true, okLabel: tt("Hat nicht gearbeitet") })) return;
    await setze(z, "nicht_durchgefuehrt", { grundId: "krank" });
  };
  const ja = (tagAntwort) => setze(z, "durchgefuehrt", { tagAntwort });
  const auch = bestaetigtMit ? <span className="fns" data-testid="krank-tag-bestaetigt-mit">{tt("Die Schicht ist noch nicht bestätigt. Mit „gearbeitet“ oder „krank gegangen“ bestätigst du sie auch.")}</span> : null;
  if (folgetag) return <div className="kf-lt-form no-print" data-testid="krank-tag-frage" role="group" aria-label={tt("Nachtschicht, ab dem nächsten Tag krank")}>
    <b>⚠ {tt("Die Schicht endete früher als geplant, ab dem nächsten Tag gibt es eine Krankmeldung. Was stimmt?")}</b>
    <span className="fns">{tt("Bis zur Antwort zählen im Lohn nur die geleisteten Stunden. Ist krank gegangen: der Rest der Schicht wird als Krank bezahlt.")}</span>
    <div className="kf-lt-akt">
      <button className="bst-ok" data-anker="df.krank-gearbeitet" disabled={busy} onClick={() => setze(z, "durchgefuehrt", { tagAntwort: "gearbeitet", tagOhneGlocke: true })}>{tt("Schicht war früher zu Ende")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-gegangen" disabled={busy} onClick={() => ja("frueher_weg")}>{tt("Ist krank gegangen")}</button>
    </div>
    {auch}
  </div>;
  return <div className="kf-lt-form no-print" data-testid="krank-tag-frage" role="group" aria-label={tt("Krankmeldung und Schicht am selben Tag")}>
    <b>⚠ {tt("Krankmeldung und Schicht am selben Tag. Was stimmt?")}</b>
    <span className="fns">{tt(urteil.weg && !urteil.offen ? "Für eine andere Schicht an diesem Tag ist geantwortet: der ganze Tag Krank zählt nicht mehr. Was stimmt hier?" : beide ? "Bis zur Antwort zählt im Lohn nur die Schicht, Krank nicht, und der Monat lässt sich nicht abschließen." : "Bis zur Antwort zählt im Lohn nur Krank, die Schicht noch nicht.")}</span>
    <div className="kf-lt-akt">
      <button className="bst-ok" data-anker="df.krank-gearbeitet" disabled={busy} onClick={() => ja("gearbeitet")}>{tt("Hat gearbeitet")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-nicht" disabled={busy} onClick={nicht}>{tt("Hat nicht gearbeitet")}</button>
      <button className="btn-ghost sm" data-anker="df.krank-gegangen" disabled={busy} onClick={() => ja("frueher_weg")}>{tt("Ist krank gegangen")}</button>
    </div>
    <span className="fns">{tt("Hat gearbeitet: bezahlt wird die Schicht. Hat nicht gearbeitet: bezahlt wird Krank. Ist krank gegangen: bezahlt werden die geleisteten Stunden als Arbeit und der Rest der Schicht als Krank, dafür die Ist-Zeit eintragen.")}</span>
    {auch}
  </div>;
}
