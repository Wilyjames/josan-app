// ============================================================
//  Z0 · 26.12.2026 — DAS THEMA STIMMT, ABER DER SATZ FRAGT ENGER. PUR.
//  Der trainierte Leser nennt die Nummer des Themas. « überfällig », « ohne Frist », « schon einmal », « als nicht erhalten gemeldet », « erst ab 14 Uhr » gingen dabei verloren, und Wily zählte alle.
//  Hier bekommt die Frage die Nummer, die genau das rechnet. Kein neues Thema, keine Zahl.
// ============================================================
import { planFrage, einschraenkung, freiMitSchein } from "../../planFrage1225.js";
const AMT = [["BÜP", /b(?:ü|ue)p|bahnübergangsposten/iu], ["SA", /\ssas?(?=[\s?.!,]|$)|sakra|sicherungsaufsicht/iu], ["Sipo", /sipo|sicherungsposten/iu]];
const flach = (s) => String(s).toLowerCase().replace(/ß/gu, "ss").replace(/ä/gu, "a").replace(/ö/gu, "o").replace(/ü/gu, "u");
/** « ⇢<Nummer> <Satz> » → derselbe Satz mit der engeren Nummer, oder unverändert. `woerter` : () => { baustellen, personen } */
export function nurDas(text, woerter, jetzt) {
  const m = /^⇢(\S+)\s+(.*)$/su.exec(String(text)); if (!m || m[2].startsWith("#")) return text; const [, id, satz] = m, s = flach(satz);
  if (id === "qm-f1" || id === "qm-f3") {
    if (/\bohne (?:eine )?frist\b|\bkeine frist\b/.test(s)) return `⇢qm-f23 #ohnefrist ${satz}`;
    if (id === "qm-f1" && (/\buberfallig\w*|\b(?:uber|nach|hinter) (?:der|ihrer) frist\b|\bfrist (?:abgelaufen|uberschritten|vorbei|gerissen)/.test(s))) return `⇢qm-f2 ${satz}`;
    if (/\bg?e?fehlt\b|\bnicht (?:angekommen|erhalten|geliefert|gekommen)\b/.test(s) && /\bg?e?meld\w*/.test(s) && !/mangel|abweichung|beanstand|sicherung/.test(s)) return `⇢mat-f5 ${satz}`;
    const w = woerter(); if (/\b(?:je|jemals|schon mal|schon einmal|schon ma|fruher|beim letzten mal|letztes mal)\b/.test(s) && !/\boffen|noch\b/.test(s) && w.baustellen.some((o) => s.includes(flach(o).split(/\s+/u)[0]))) return `⇢sm-f14 ${satz}`;
    return text;
  }
  if (/^(?:fz-f4|pers-f12|plan-f2|frei-f1)$/u.test(id) && freiMitSchein(satz)) { const w = woerter(); if (planFrage(satz, { orte: w.baustellen, personen: w.personen, jetzt })) return `⇢plan-f50 ${satz}`; }   // frei ist die Frage, der Schein die Einschränkung
  if (/^(?:plan-f(?:1|3|46|6[05])|frei-f1)$/u.test(id) && einschraenkung(satz).beginn) { const w = woerter(); return planFrage(satz, { orte: w.baustellen, personen: w.personen, jetzt }) ? `⇢plan-f50 ${satz}` : text; }   // die genannte Uhrzeit rechnet nur dieser Leser
  if (id === "plan-f3" && /^(?:wer|wen)\s(?:.*\s)?(?:darf|kann|könnte)\s.*\sals\s/iu.test(satz)) { const a = AMT.find(([, re]) => re.test(satz)); if (a) return `⇢pers-f14 Wer hat die Funktion ${a[0]}${(/\sau(?:ß|ss)er\s+\p{L}+(?:\s\p{Lu}[\p{L}-]+)?/u.exec(satz) || [""])[0]}`; }   // wer eine Funktion ausüben darf, steht in der Akte, nicht im Plan
  return text;
}
