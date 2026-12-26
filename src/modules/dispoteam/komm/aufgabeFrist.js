// 26.12.2026 · « Als Aufgabe übernehmen » (MA-1). Mit koordination:frist_pflicht_auftrag verlangt todoFehler (K23.9) einen Termin für jede zugewiesene
// Aufgabe ; eine Nachricht hat keinen, also schlug der Knopf immer fehl. Der Termin : der Tag, den die Nachricht nennt, wenn er noch kommt ; sonst eine Woche,
// wie bei jeder Aufgabe ohne genannten Tag (alleTueren1225.js). Verlangt die Koordination keinen, bleibt die Aufgabe, wie sie ist. Ändern lässt er sich in « Meine Aufgaben ».
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { tagImText } from "./weiterTeam.js";

const tagVon = (ts) => { const d = ts ? new Date(ts) : null; return d && !Number.isNaN(+d) ? berlinTag(d) : ""; };

export function fristAus(m, jetzt = new Date()) {
  const heute = berlinTag(jetzt), t = tagImText(`${(m && m.titel) || ""} ${(m && m.text) || ""}`, tagVon(m && m.ts));
  return t && t >= heute ? t : berlinTagPlus(heute, 7);
}
export async function mitFrist(aufgabe, m, jetzt = new Date()) {
  const { fristPflichtFuerAuftrag } = await import("../../koordination/logic.js");
  return !aufgabe.deadline && fristPflichtFuerAuftrag(aufgabe) ? { ...aufgabe, deadline: fristAus(m, jetzt) } : aufgabe;
}
/** Für die Meldung : « , bis 02.01. » ; ohne Termin nichts. */
export const bisWort = (t) => { const d = /^\d{4}-(\d\d)-(\d\d)/.exec((t && t.deadline) || ""); return d ? `, bis ${d[2]}.${d[1]}.` : ""; };
