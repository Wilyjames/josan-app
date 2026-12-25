// S5, 25.12.2026 — « Schreib der Lohnbuchhaltung: … », « Frag das LN-Management: … » VOM TELEFON DES MITARBEITERS. Die App hat dafür einen Chat je Abteilung (chat/logic.js, CHAT_ABTEILUNGEN) :
// die Abteilung bekommt ihre Glocke, die Antwort kommt in denselben Chat. Vorher : « Das ist ein Auftrag für das Büro », oder die Frage landete bei einer anderen Stelle.
import { txt, rufNeu, abteilungIm } from "../handelnBueroHilfe.js";
import { ausNebensatz } from "../ausNebensatz1225.js";
import { WORT } from "./schickDas.js";
import { CHAT_ABTEILUNGEN } from "../../chat/logic.js";

export const ABT_TUER = "maAbteilungSchreiben";
const kahl = (s) => txt(s).replace(/^(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,:]?\s+|bitte\s+|kannst\s+du\s+)+/iu, "").replace(/\s+bitte(?=[.!]*$)/iu, "");
const KOPF = /^(schreib|schick|sag|gib|teil|informier|melde?|frag)\S*\s+(?:(?:der|die|dem|den|das|an|bei|beim|bitte|mal|doch)\s+)*((?:ln[\s-]*)?[\p{L}-]+)(\s*:\s*|[\s,]+)(.+)$/iu;
const DAZU = /^(?:(?:mit|bescheid|eine\s+(?:kurze\s+)?(?:nachricht|frage))(?=[\s,:]|$)[\s,:]*)+/iu;
const gross = (t) => (t ? `${t[0].toUpperCase()}${t.slice(1)}` : "");
export function anAbteilung(satz) {
  const m = KOPF.exec(kahl(satz)); if (!m) return null; const rolle = abteilungIm(m[2].replace(/^ln[\s-]*(?:team|büro|leute)$/iu, "LN-Management")), a = rolle && rolle !== "einsatzleiter" ? CHAT_ABTEILUNGEN.find((x) => x.rollen.includes(rolle)) : null; if (!a) return null;
  const frage = /^frag/iu.test(m[1]), wort = DAZU.test(m[4]), punkt = /:/u.test(m[3]) || (wort && /^(?:mit|bescheid|eine)[^:]{0,20}:/iu.test(m[4])); if (/^(?:schick|gib|melde?)/iu.test(m[1]) && !punkt && !wort) return null;   // « Schick der Verwaltung meinen Krankenschein » : ein Papier, keine Nachricht
  const text = txt(m[4].replace(DAZU, "")).replace(/[\s.!]+$/u, ""); return { a, frage, text };
}
async function abteilungLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." };
  const x = anAbteilung(o.satz); if (!x) return { halt: "An welche Abteilung soll es gehen?" }; let text = x.text;
  if (/^dass\s/iu.test(text)) text = `Es geht darum, ${text}`; else if (x.frage && !/\?$/u.test(text)) { if (/^(?:nach|wegen)\s/iu.test(text)) text = `Ich habe eine Frage zu ${text.replace(/^\S+\s+/u, "")}`; else if (/^(?:ob|wann|wie|warum|wieso|wo|was|wer|welche)\b/iu.test(text)) text = `Ich möchte wissen, ${text[0].toLowerCase()}${text.slice(1)}`; }
  text = gross(txt(text)); const zeilen = [["An", x.a.label], ["Text", text || "fehlt"]]; if (text.split(/\s+/u).filter(Boolean).length < 2) return { halt: `Was soll in der Nachricht stehen? Zum Beispiel: Schreib der ${x.a.id === "ln" ? "LN-Abteilung" : x.a.label}: Bitte ruft mich zurück`, zeilen };
  return { zeilen, offen: ["Die Antwort kommt in den Chat mit dieser Abteilung, unter Team."], schritt: { porte: ABT_TUER, args: { abteilung: x.a.id, text: /[.!?]$/u.test(text) ? text : `${text}.`, ruf: rufNeu() }, text: `An ${x.a.label} senden` } };
}
export const ABT_GESTE = { id: "ma_abteilung", titel: "Nachricht an eine Abteilung", auftrag: "nachricht-abteilung", re: { test: (s) => !/\b(?:krank\p{L}*|tankbeleg|abweichung)(?!\p{L})/iu.test(s) && !!anAbteilung(s) }, lesen: abteilungLesen };

/** Vor jedem anderen Leser des Telefons. `undefined` : nicht gemeint ; `null` : der Satz bleibt, wie er ist ; sonst der Auftrag, der gemeint ist. */
const STELLE = "(?:(?:der|die|dem|den|das|an|bitte|mal)\\s+)*(?:büro|disposition|dispo|einsatzleitung|verwaltung|personal\\p{L}*|lohn\\p{L}*)(?!\\p{L})";
const KRANK = new RegExp(`^(?:sag|schreib|melde?|gib)\\S*\\s+${STELLE}[\\s,:]*(?:bescheid)?[\\s,:]*(ich\\s.*(?:^|\\s)krank(?!\\p{L}).*)$`, "iu"), SCHEIN = new RegExp(`^(?:schick|sende|gib)\\S*\\s+${STELLE}\\s+(?:bitte\\s+)?mein\\S*\\s+(?:krankenschein|krankschein|krankmeldung|attest|au)(?!\\p{L})`, "iu");
const DASS = /^(?:sag|schreib|gib)\S*\s+(?:(?:der|dem|an|bitte|mal)\s+)*(?:disposition|dispo|einsatzleitung|büro)\s+(?:bitte\s+)?(?:bescheid\s*)?,?\s*(dass\s+(?:ich|wir)\s.+)$/iu;
export function maSatzAn(roh) {
  const s = kahl(roh); if (ABT_GESTE.re.test(s) || SCHEIN.test(s)) return null; const k = KRANK.exec(s); if (k) return gross(k[1]);
  const d = !/\bkrank/iu.test(s) && DASS.exec(s); return d ? `Schreib der Disposition: ${gross(ausNebensatz(d[1]))}` : undefined;
}

/** Derselbe Satz im Büro : « Schreib der Lohnbuchhaltung: … », « Schick dem Fuhrpark eine Nachricht: … ». Was nach dem Doppelpunkt steht, ist der Text, kein neuer Auftrag (« Informiere die Verwaltung: Enno zieht um » wurde zu « Adresse ändern »).
 *  Der Text geht so, wie er dasteht (« Zur Kenntnis: » davor verdeckte ihn in der gebündelten Glocke). `null` : ein anderer Satz. */
const BUERO = /^(?:bitte\s+)?(?:schreib|schick|sag|gib|teil|informier|melde?|frag)\S*\s+(?:(?:der|die|dem|den|das|an|bitte|mal|doch|beim|bei)\s+)*((?:ln[\s-]*)?[\p{L}-]+)(?:\s+(?:mit|bescheid|eine\s+(?:kurze\s+)?(?:nachricht|frage|info)))*\s*:\s*(\S.*)$/iu;
export function bueroAnAbteilung(satz, drole) {
  const m = BUERO.exec(txt(satz)), an = m && !/^(?:sipo|sakra)/iu.test(m[1]) ? abteilungIm(m[1].replace(/^ln[\s-]*(?:team|büro|leute)$/iu, "LN-Management")) : null; if (!an || an === drole || !WORT[an]) return null;
  const t = gross(txt(m[2])); if (t.split(/\s+/u).length < 2) return null; return `Frag ${an === "fuhrpark" ? "den" : /management$/u.test(WORT[an]) ? "das" : "die"} ${WORT[an]}: ${t}`;
}
