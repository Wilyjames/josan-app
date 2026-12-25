// ============================================================
//  JOSAN · EIN AUFTRAG AUS EINEM FREMDEN BEREICH (S1, 25.12.2026, nach der Prüfung von Z0). PUR.
//  « gib Dario mehr Geld » im Teamleiter hieß « Diesen Auftrag kann ich noch nicht ausführen » : das stimmt nicht, ein anderer Bereich macht das.
//  Hier sagt Wily, wer es macht. Der Knopf zum Weitergeben hängt am Code « kein_recht » (AssistentFrage). Kein Recht ändert sich ; wer das Thema sehen darf, bekommt die Antwort wie vorher.
// ============================================================
import { istAenderungsauftrag } from "./auftragOffen1224.js";
import { flachWorte } from "./themaWahl1224.js";

/** Wort im Auftrag → die Frage, deren Recht zählt. Die erste Zeile, die passt, gilt. */
const GEBIET = [
  [/\b(?:stundenlohn|stundensatz|lohn|lohnerhohung|gehalt|mehr geld|mehr lohn|raise|euro mehr|vorschuss\w*|abrechnung\w*|zuschlag\w*)\b/, "lohn-f14"],
  [/\bstunden? (?:drauf|dazu|mehr|nachtragen|eintragen|abziehen)\b/, "lohn-f4"], [/\b(?:\w*schuhe?|\w*jacken?|helme?|\w*westen?|handschuhe?|psa|schutzkleidung|stiefel)\b/, "pers-f38"],
  [/\b(?:rechnung\w*|mahnung\w*|gutschrift\w*)\b/, "wi-f30"],
  [/\b(?:urlaub\w*|antrag\w*|antrage)\b/, "pers-f6"], [/\b(?:krank|krankmeldung\w*|abwesend)\b/, "plan-f8"],
  [/\b(?:bett|betten|zimmer|unterkunft|unterkunfte|pension|hotel)\b/, "unt-f2"],
  [/\b(?:tankbeleg\w*|tankanfrage\w*|tankgeld|tankkarte\w*)\b/, "fuel-f1"],
  [/\b(?:leistungsnachweis\w*|ln|lns)\b/, "ln-f4"], [/\b(?:abweichung\w*|massnahme\w*|audit\w*)\b/, "qm-f1"],
  [/\b(?:bus|kombi|kastenwagen|kleinwagen|wagen|auto|fahrzeug|sprinter|transporter|tuv|werkstatt|reifen)\b/, "fz-f1"],
  [/\b(?:handlampe\w*|lampe\w*|warnleuchte\w*|absperr\w*|baken?|material|lager|funkgerat\w*|gitter|bestell\w*)\b/, "mat-f9"],
  [/\b(?:schicht\w*|einsatz|einsatzplan|wochenplan|plane|einplanen|dienstplan)\b/, "plan"],
];
const NICHT = /^Das habe ich nicht gemacht: Diesen Auftrag kann ich noch nicht ausführen/u;

const OHNE_WER = /gehört nicht zu deinem Bereich\.\s*$/u, frag = (w) => w.text.replace(/^Sehen (?:kann|können) es:/u, "Frag dort nach:");

/** @param wer (id) => { darf, text, nur } : ob dieses Profil die Frage stellen darf, und sonst, wer es kann */
export function auftragGebiet(satz, e, kontext, wer) {
  if (!e || !wer || !(kontext && kontext.drole)) return e;
  const g = () => { const t = flachWorte(satz), z = GEBIET.find(([re]) => re.test(t)), w = z && wer(z[1]); return w && !w.darf && w.nur.length ? { id: z[1], ...w } : null; };
  if (e.refus && e.refus.code === "kein_recht" && !e.refus.nur && OHNE_WER.test(e.refus.text || "")) { const w = g(); return w ? { ...e, refus: { ...e.refus, nur: w.nur, text: `${e.refus.text} ${w.text}` } } : e; }   // ein Nein sagt immer, wer es weiß
  if (!e.auftragOffen && !(e.antwort && e.antwort.auftragOffen)) return e;
  const sagt = (e.refus && e.refus.text) || (e.antwort && e.antwort.kopf) || e.praezisierung || ""; if (!NICHT.test(sagt) || !istAenderungsauftrag(satz)) return e;
  const w = g(); return !w ? e : { ...e, antwort: null, praezisierung: null, vorschlaege: undefined, frage: `wissen:frage_${w.id}`, parameter: { ...(e.parameter || {}), ...(w.id === "plan" ? {} : { katalog: w.id }) }, auftragOffen: true, refus: { code: "kein_recht", nur: w.nur, text: `Das habe ich nicht gemacht, es ist nichts geändert. Das liegt in einem anderen Bereich. ${frag(w)}` } };
}
