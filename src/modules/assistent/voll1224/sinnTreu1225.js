// MA-1, 25.12.2026 (60 Sätze von S5) — DIE FUNKTION GIBT ES, NUR DIE WENDUNG FEHLTE : « darf ich tanken, der Wagen ist bald leer » ist die Anfrage nach Tankgeld,
// « nimm Falk raus und setz Alba ein » der Ersatz. → der Satz, wie seine Karte ihn liest, oder null. Nichts wird ergänzt : Tag und Ort, die niemand sagt, fragt die Karte. PUR.
import { txt } from "../handelnBueroHilfe.js"; import { berlinTag } from "../../../lib/dates.js";

const Z = { eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 };
const UHR = `(\\d{1,2}(?::\\d{2})?|${Object.keys(Z).join("|")})`, zeit = (x) => Z[String(x).toLowerCase()] || x;
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const FRAGE = /\?\s*$|^(?:wer|wen|wem|wie|was|wann|wo|wohin|warum|welche\p{L}*|ist|sind|hat|haben|gibt)(?!\p{L})/iu;

/** Die App des Mitarbeiters. */
export function maSinn(roh) {
  const q = txt(roh).replace(/^(?:so|ok|okay|also|ja)[\s,]+(?=\S)/iu, ""), s = q.replace(/[\s.!?]+$/u, ""), q0 = txt(roh).replace(/[\s.!?]+$/u, ""); if (!s || s.length > 240) return null; let m;
  if ((m = /^wer\s+ist\s+(?:(?:dann|denn|so)\s+)*(heute|morgen)\s+(?:(?:dann|denn|so)\s+)*(?:alles\s+|noch\s+|alle\s+)?(?:mit\s+)?(?:dabei|bei uns)$/iu.exec(s))) return `Mit wem arbeite ich ${m[1].toLowerCase()}?`;
  if (/^(?:kann|darf|könnte|dürfte)\s+ich\s+(?:(?:jetzt|heute|mal|noch|schnell|bitte)\s+)*tanken(?!\p{L})/iu.test(s)) return "Ich will tanken";
  if (!FRAGE.test(q) && /(?:schlecht|übel|krank|elend|nicht gut)/iu.test(s) && /(?:^|\s)(?:morgen\s+auch|auch\s+morgen|heute\s+und\s+morgen)(?!\p{L})/iu.test(s) && !/(?:nicht|nimmer)\s+(?:mehr\s+)?(?:krank|schlecht)/iu.test(s)) return "Ich bin heute und morgen krank";
  if ((m = new RegExp(`^(?:ich\\s+)?(?:stehe?|bin)\\s+im\\s+stau[\\s,.]+(?:und\\s+)?(?:ich\\s+)?(?:bin|komme|werde?|wird|da)\\s+(?:so\\s+)?(?:gegen\\s+|um\\s+)?${UHR}(?:\\s+uhr)?\\s*(?:rum|herum|da|dort)*(?:\\s+(?:sein|da|dort))?$`, "iu").exec(s))) return `Schreib der Disposition: Ich stehe im Stau, ich bin gegen ${zeit(m[1])} Uhr da`;
  if (!/(?:^|\s)(?:nicht|kein\p{L}*)(?!\p{L})/iu.test(s) && (m = /^(.*?(?:tausch\p{L}*).*?)[\s,.]+(?:da\s+|weil\s+)?(?:ich\s+)?(?:habe?\s+)(?:ich\s+)?(?:da|dann|dort)?\s*(?:einen|nen|ein)\s+((?:\p{L}+\s+){0,2}\p{L}*termin(?:\s+(?:beim|bei der|im|am)\s+\p{L}+)?)$/iu.exec(s))) { const w = /^(\p{L}+(?:\s\p{L}+)?)\s+(?:würde|will|kann)\s+(?:mit\s+mir\s+)?(?:(am\s+\p{L}+)\s+)?(?:mit\s+mir\s+)?tauschen(?:\s+(am\s+\p{L}+))?$/iu.exec(txt(m[1])), t = w && (w[2] || w[3]); if (w && !/^(?:ich|wer)$/iu.test(w[1])) return `Ich möchte${t ? ` ${t}` : ""} mit ${w[1]} tauschen wegen ${txt(m[2])}`; }
  // « ich ziehe zum 1. Februar um » war ein Urlaub ab dem 1. Februar
  if ((m = /^ich\s+zieh?e?\s+(?:(?:bald|jetzt|wieder)\s+)?((?:zum|am|ab|im|nächsten?|heute|morgen)(?:\s+[\p{L}\d.]+){0,3}?)\s+um(?:[\s,]+.*)?$/iu.exec(s))) return `Ich habe ab ${txt(m[1]).replace(/^(?:zum|am|ab|im)\s+/iu, "")} eine neue Adresse`;
  if ((m = /^(?:ab|zum)\s+(.{3,20}?)\s+wohne?\s+ich\s+(?:woanders|in\s+\p{L}+|bei\s+.+)$/iu.exec(s))) return `Ich habe ab ${txt(m[1])} eine neue Adresse`;
  // « ja, passt, den Montag nehme ich » : die Schicht bestätigen
  if ((m = /^(?:passt[\s,]+)?(?:den|am)\s+(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\s+(?:nehme|mache|übernehme|komme|arbeite)\s+ich$/iu.exec(s))) return `Ich bestätige die Schicht am ${gross(m[1].toLowerCase())}`;
  if (/^ich\s+bestätige\s/iu.test(s) && s !== q0) return s;
  // « ich kann am Mittwoch nicht, meine Tochter wird eingeschult » : was danach kommt, ist der Grund
  if ((m = /^(ich\s+kann\s+(?:(?:am|den)\s+)?(?:heute|morgen|übermorgen|\p{L}+tag|mittwoch)(?:\s+(?:früh|nacht))?\s+(?:leider\s+)?nicht)(?:\s+kommen|\s+arbeiten)?\s*[,.;]\s*(?:da\s+)?((?:mein|meine|meiner|ich|wir|der|die|das|es)\s+\S.{4,})$/iu.exec(s)) && !/(?:^|\s)(?:aber|dafür|kann|könnte|tausch\p{L}*|später|frage?|wer|bitte)(?!\p{L})/iu.test(m[2])) return `${gross(m[1])} kommen, weil ${txt(m[2])}`;
  return s !== txt(roh).replace(/[\s.!?]+$/u, "") && /^(?:fertig|feierabend)(?!\p{L})/iu.test(s) ? gross(s) : null;
}
const E = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun"], TAGWORTE = ["", "ersten", "zweiten", "dritten", "vierten", "fünften", "sechsten", "siebten", "achten", "neunten", "zehnten", "elften", "zwölften", ...["drei", "vier", "fünf", "sech", "sieb", "acht", "neun"].map((x) => `${x}zehnten`), "zwanzigsten", ...E.slice(1).map((x) => `${x}undzwanzigsten`), "dreißigsten", "einunddreißigsten"];
const MONATE = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|jan|feb|kw|monats?|kalenderwoche|schicht|mal|tag|woche|advent|weihnachtstag";
/** « setz Alba am 22. in das Auto », gesagt am 25. : der 22. des nächsten Monats. Die Karte nahm sonst still den heutigen Tag. Nur, wo geplant wird ; ein Tag, der war, bleibt. */
export function tagMitMonat(s, jetzt = new Date()) {
  if (!/^(?:bitte\s+|kannst\s+du\s+(?:bitte\s+|mal\s+)?)?(?:(?:setz|pack|steck|plan|verschieb|versetz|teil|buch|reservier)\p{L}*\s|.*\sin\s+(?:ein|das\s*selbe|dasselbe|das\s+gleiche)\s+Auto\s)/iu.test(s) || /stunden|ist-?zeit|gearbeitet|krank|gestern|letzte|war(?!\p{L})/iu.test(s)) return s;
  return s.replace(new RegExp(`(^|\\s)(am|ab dem|für den|bis zum)\\s+(?:(\\d{1,2})\\.|(${TAGWORTE.slice(1).sort((a, b) => b.length - a.length).join("|")}))(?=\\s|$)(?!\\s+(?:\\d|(?:${MONATE})(?!\\p{L})))`, "giu"), (g, v, w, z, wort) => {
    const t = z ? Number(z) : TAGWORTE.indexOf(wort.toLowerCase()); if (t < 1 || t > 31) return g; const [j, m, h] = berlinTag(jetzt).split("-").map(Number);
    for (let i = t >= h ? 0 : 1; i < 4; i += 1) { const d = new Date(Date.UTC(j, m - 1 + i, t)); if (d.getUTCDate() === t) return `${v}${w} ${String(t).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`; } return g;
  });
}
/** Das Büro und der Teamleiter. `namen` : die Leute, `orte` : die Baustellen. */
export function bueroSinn(roh, o = {}) { const s = tagMitMonat(txt(roh), o.jetzt || new Date()); return wendung(s, o) || (s !== txt(roh) ? s : null); }
export function wendung(roh, { namen = [], orte = [], drole = "" } = {}) {
  const q = txt(roh), s = q.replace(/^(?:nein|ja|so|ok|okay|also)[\s,]+(?=\S)/iu, "").replace(/[\s.!]+$/u, ""); if (!s || s.length > 260 || s.startsWith("⇢") || FRAGE.test(s)) return null; let m;
  const teil = (w) => { const k = txt(w).toLowerCase(); return !!k && namen.filter((n) => { const f = String(n || "").toLowerCase(); return f === k || f.split(/\s+/u).includes(k); }).length === 1; };
  const L = "(\\p{Lu}[\\p{L}-]+(?:\\s\\p{Lu}[\\p{L}-]+)?)";
  // « nimm Falk da raus und setz Alba ein » : einer für den anderen
  if ((m = new RegExp(`^(?:[Nn]imm|[Tt]u|[Hh]ol)\\s+(?:mal\\s+)?${L}\\s+(.*?)\\s*(?:raus|weg|heraus|aus der Schicht|aus dem Plan)(?:\\s+(.*?))?[\\s,]+(?:und\\s+)?(?:dafür\\s+)?(?:setz|nimm|tu|trag|plan)e?\\s+(?:dafür\\s+)?${L}\\s+(?:dafür\\s+)?(.*?)\\s*(?:ein|rein|hin|dafür)?$`, "u").exec(s)) && teil(m[1]) && teil(m[4])) { const r = [m[2], m[3], m[5]].map(txt).map((x) => x.replace(/(?:^|\s)(?:da|dort|bitte|mal|wieder|und)(?=\s|$)/giu, " ").trim()).filter(Boolean).join(" "); if (/(?:^|\s)(?:als|vom|bus|kombi|wagen|kastenwagen|fahrer|unterkunft|zimmer|haus)(?!\p{L})/iu.test(r)) return null; return `Ersetze ${m[1]}${r ? ` ${r}` : ""} durch ${m[4]}`; }
  // « Sverre bekommt da keinen Urlaub, wir haben ja keinen » : ablehnen, nicht stornieren
  if ((m = new RegExp(`^${L}\\s+(?:bekommt|kriegt|kann|darf)\\s+(.*?)(?:keinen|kein)\\s+(?:Urlaub|frei)(?:\\s+(?:haben|nehmen|machen))?(?:[\\s,.]+(.+))?$`, "u").exec(s)) && teil(m[1])) return `Lehne den Urlaubsantrag von ${m[1]} ab${m[3] ? `: ${/(?:haben|sind)\s+(?:ja\s+|doch\s+)*(?:keinen|niemand\p{L}*|zu wenig\p{L}*)/iu.test(m[3]) ? "zu wenig Leute" : txt(m[3])}` : ""}`;
  if ((m = new RegExp(`^(?:Lehne?|lehne?)\\s+den\\s+Urlaub(?:santrag)?\\s+von\\s+${L}\\s+ab[\\s,]+(?:weil\\s+)?(\\S.+)$`, "u").exec(s)) && teil(m[1])) return `Lehne den Urlaubsantrag von ${m[1]} ab: ${txt(m[2])}`;
  // « das in Probeheim fängt erst um neun an, nicht um sieben »
  const ort = orte.map(txt).filter(Boolean).flatMap((o) => [o, o.split(/\s+/u)[0]]).filter((o, i, l) => o.length > 3 && l.indexOf(o) === i).sort((a, b) => b.length - a.length).map((o) => o.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")).join("|");
  if (ort && (m = new RegExp(`^(?:(?:das|die Schicht|die Arbeit)\\s+)?(?:(?:in|bei|auf)\\s+)?(${ort})\\s+(?:(am \\p{L}+|heute|morgen|übermorgen)\\s+)?(?:fängt|fangen|beginnt|startet|geht)\\s+(?:(am \\p{L}+|heute|morgen|übermorgen)\\s+)?(?:erst|schon|jetzt|doch)\\s+um\\s+${UHR}(?:\\s+Uhr)?(?:\\s+(?:an|los))?(?:[\\s,]+nicht\\s+(?:schon\\s+|erst\\s+)?um\\s+\\S+(?:\\s+Uhr)?)?$`, "iu").exec(s))) { const z = String(zeit(m[4])), t = m[2] || m[3]; return `Verschieb die Schicht in ${m[1]}${t ? ` ${t}` : ""} auf ${/:/u.test(z) ? z.padStart(5, "0") : `${z.padStart(2, "0")}:00`} Uhr`; }
  // « versetze Kira am Freitag von Musterstadt nach Probeheim » : das Ziel steht nach « nach », nie der alte Ort
  if (ort && (m = new RegExp(`^(?:versetze?|verschiebe?|schiebe?|setze?|stecke?|packe?|nimm|plane?)\\s+(?:die\\s+|den\\s+)?(.+?)\\s+von\\s+(?:${ort})\\s+(?:(.+?)\\s+)?(?:nach|auf|zu|in)\\s+(${ort})(?:[\\s,]+(.+))?$`, "iu").exec(s))) { const w = [m[1], m[2], m[4]].map(txt).filter(Boolean).join(" "), tag = /(?:^|\s)(?:nur\s+)?((?:am\s+)?(?:\p{L}*tag|mittwoch|heute|morgen|übermorgen)|am\s+\d[\d.]*)(?!\p{L})/iu.exec(w), wer = txt(m[1]).replace(/\s+(?:nur\s+)?(?:am\s+\S+|heute|morgen|übermorgen).*$/iu, ""); if (teil(wer) && !/(?:^|\s)(?:bis|woche|jeden|und|vom)(?!\p{L})/iu.test(w)) return `Verschiebe ${wer}${tag ? ` ${tag[1]}` : ""} nach ${m[3]}`; }
  // « die Wärter in Probeheim sollen ab morgen um 5 Uhr da sein »
  if (ort && (m = new RegExp(`^(?:die|unsere|alle)\\s+(?:wärter|leute|jungs|posten|sicherungsposten|sipos?|kollegen|mannschaft)\\s+(?:in|auf|bei)\\s+(${ort})\\s+(?:sollen|müssen)\\s+(?:(ab\\s+(?:jetzt|heute|morgen|sofort|\\p{L}+tag|mittwoch)|am\\s+\\p{L}+|heute|morgen)\\s+)?(?:schon\\s+|erst\\s+)?um\\s+${UHR}(?:\\s+uhr)?\\s+(?:da|dort|vor\\s+ort)(?:\\s+sein)?$|^$(?!)`, "iu").exec(s))) { const z = String(zeit(m[3])); return `Verschieb die Schicht in ${m[1]}${m[2] ? ` ${m[2].replace(/jetzt|sofort/iu, "heute")}` : ""} auf ${/:/u.test(z) ? z.padStart(5, "0") : `${z.padStart(2, "0")}:00`} Uhr`; }
  // « der Kunde hat sich über den Lärm beschwert » : melden, nicht nachschlagen
  if ((m = /^(?:der|unser)\s+(?:kunde|auftraggeber|bauleiter)(?:\s+(?:in|von|bei|auf)\s+\p{L}+)?\s+(?:hat\s+(?:sich\s+)?|beschwert\s+sich\s*)(.*?)(?:beschwert|gemeckert|reklamiert)?$/iu.exec(s)) && /beschwert|gemeckert|reklamiert/iu.test(s)) { const o = ort && new RegExp(`(?:^|\\s)(${ort})(?!\\p{L})`, "iu").exec(s); return `Erfasse eine Abweichung${o ? ` in ${o[1]}` : ""}: ${gross(s)}`; }
  // « sag der Verwaltung, die Adresse von Enno hat sich geändert » : die Abteilung ist der Empfänger, nicht der Name im Text
  if ((m = /^(?:sag|schreib|gib|meld)\p{L}*\s+(?:(?:mal|bitte)\s+)*(?:(?:der|die|dem|den|an|zum|zur)\s+)+(verwaltung|einsatzleitung|disposition|lohnbuchhaltung|materialwirtschaft|geschäftsführung|fuhrpark|qualitätsmanagement|projektmanager|ln-management|kraftstoff)(?:\s+(?:bescheid|weiter))?[\s,]+(\S.{6,})$/iu.exec(s)) && !/:|(?:^|[\s,])(?:dass|ob|ich)(?!\p{L})/iu.test(s)) return `Schreib der ${gross(m[1])}: ${gross(txt(m[2]))}`;
  if (/^(?:mach|kopier|nimm)\p{L}*\s+(?:mir\s+)?(?:den\s+)?(?:wochen)?plan\s+(?:von\s+)?(?:der|dieser|diese)?\s*woche\s+(?:auch\s+)?(?:für|in|auf)\s+(?:die\s+)?(?:nächste|kommende|folgende)(?:\s+woche)?(?:\s+(?:auch|genau|so|genauso|bitte|nochmal|gleich))*$/iu.test(s)) return "Kopiere die Woche auf die folgende";
  if (/^(?:tu|mach|setz|leg)\s+(?:die|den)\s+(?:schicht|kasten|tag)\s+von\s+gestern\s+(?:(?:nochmal|noch\s+einmal|auch|wieder)\s+)*(?:für|auf)\s+morgen(?:\s+(?:hin|rein|auch|nochmal))*$/iu.test(s)) return "Kopiere die Schicht von gestern auf morgen";
  // « Linus fehlt, ans Telefon geht er auch nicht » : nicht gekommen ; seine Nummer sucht niemand
  if ((m = new RegExp(`^${L}\\s+(?:fehlt|ist nicht da|ist nicht gekommen)[\\s,.]+(?:(?:und\\s+)?(?:er|sie)\\s+geht\\s+auch\\s+nicht\\s+ans\\s+(?:Telefon|Handy)|(?:und\\s+)?ans?\\s+(?:Telefon|Handy)\\s+geht\\s+(?:er|sie)\\s+auch\\s+nicht|(?:und\\s+)?(?:er|sie)\\s+(?:meldet\\s+sich|antwortet)\\s+(?:auch\\s+)?nicht)$`, "u").exec(s)) && teil(m[1])) return `${m[1]} ist heute nicht gekommen`;
  if ((m = new RegExp(`^(?:darf|kann)\\s+${L}\\s+(?:überhaupt\\s+)?(?:noch\\s+)?diese\\s+Woche\\s+(?:überhaupt\\s+)?(?:noch\\s+)?arbeiten(?:[\\s,?.]+.*)?$`, "iu").exec(s)) && teil(m[1])) return `Wie viele Stunden darf ${m[1]} diese Woche noch arbeiten`;   // die Frage nach der Grenze, nicht nach dem Plan
  // « der Kunde war wieder nicht da, wir stehen da rum seit sieben »
  if (drole !== "verwaltung" && (m = /^(?:der|unser)\s+(kunde|bauleiter|auftraggeber|bagger|kran)\s+(?:(?:in|von|bei|auf|aus)\s+\p{L}+\s+)?(?:war|ist|kam)\s+(?:(?:schon\s+)?wieder\s+|heute\s+|mal\s+)*nicht\s+(?:da|gekommen|erschienen)(?:[\s,.]+(\S.+))?$/iu.exec(s))) { const o = ort && new RegExp(`(?:^|\\s)(${ort})(?!\\p{L})`, "iu").exec(s), w = m[2] && new RegExp(`seit\\s+${UHR}(?!\\p{L})`, "iu").exec(m[2]); return `Erfasse eine Abweichung${o ? ` in ${o[1]}` : ""}: ${gross(m[1])} war nicht da${w ? `, Wartezeit seit ${zeit(w[1])} Uhr` : m[2] ? `, ${txt(m[2])}` : ""}`; }
  // « ich brauche morgen noch einen Mann mehr in Musterstadt » : der Teamleiter fragt, die Einsatzleitung plant
  if (drole === "teamleiter" && /^(?:ich|wir)\s+brauchen?\s.*(?:noch\s+)?(?:einen?|zwei|drei|\d)\s+(?:mann|person\p{L}*|leute|posten|sicherungsposten)(?:\s+(?:mehr|da|dazu|zusätzlich))*\s+(?:in|auf|bei)\s+\p{L}+/iu.test(s)) return `Frag die Einsatzleitung: ${gross(s).replace(/\s+mehr da in\s/iu, " mehr in ")}`;
  return null;
}
