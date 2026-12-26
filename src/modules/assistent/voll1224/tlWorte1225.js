// ============================================================
//  DER TEAMLEITER, NACH DEN WORTEN (MA-3, 25.12.2026). PUR. Letzter Blick von tlAuftrag1225.js, bevor ein Satz nur eine Aufgabe für das Büro wird.
//  Die Wendungen davor kannten 33 von 56 neuen Sätzen. Hier zählt nicht die Reihenfolge, nur : worum es geht (Ding) und was damit geschehen soll (Tun). Verneint, gefragt oder unklar : null.
// ============================================================
import { ausNebensatz } from "../ausNebensatz1225.js";
const FRAGWORT = "(?:ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)", ALLE = "(?:(?:dem|das|mein\\p{L}*|unser\\p{L}*)\\s+team|(?:den|die|mein\\p{L}*|unser\\p{L}*)\\s+(?:leuten?|jungs|kollegen|mannschaft|truppe|kolonne)|der\\s+(?:mannschaft|truppe|kolonne)|allen?)", SAGEN = "(?:sag|schreib|schick|gib|geb|teil|informier|ausricht|weitergeb|weitersag|mitteil|bescheid|richt)\\p{L}*";
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, zehn: 10 }, zahl = (w) => ZAHL[String(w).toLowerCase()] || Number(w);
/** « dass wir morgen früher anfangen » : das Verb trennt sich, « wir fangen morgen früher an ». */
const TRENNT = /^(?:ich|wir|er|sie|es)\s.*\s(?:an|ab|auf|aus|los|ein|mit|zurück)(?:fang|fahr|komm|hol|geh|hör|leg|bring|bau|räum)\p{Ll}+$/iu;
/** « dass wir heute fertig werden » → « wir werden heute fertig » : das letzte Verb nach vorn, wenn der Satz einfach ist. */
export function umgestellt(t) { const w = String(t).trim().split(/\s+/u), v = w.at(-1), n = w[0].match(/^(?:der|die|das|den|dem|ein|eine|unser|mein)\p{L}*$/iu) ? (/^\d+$/u.test(w[2]) && w.length > 4 ? 3 : 2) : 1; if (w.length < 3 || w.length > 14 || !/^(?:ist|sind|war|wird|werden|kommt|kommen|fehlt|fehlen|brauchen|hat|haben|muss|müssen|soll|sollen|kann|können|bleibt|bleiben|geht|gehen|ausfällt|beginnt|anfängt|gilt)$/iu.test(v) || /,/u.test(t)) return t; return [...w.slice(0, n), v, ...w.slice(n, -1)].join(" "); }
export function tlWorte(z) {
  const { s, hat, R, ort, ortRe, wer, WER, kunde, tag, vor, nach, heute, D, text, gross, abt, ABT_ALLE, gebeten } = z; let m; const nimm = (x) => (m = R(x).exec(s)), ohne = (t, ...l) => l.reduce((a, x) => a.replace(R(x), " "), t).replace(/\s+/gu, " ").replace(/^[\s,.:]+|[\s,.:]+$/gu, "");
  if (/^(?:wurde?n?|ist|sind|hat|haben|war)\s/iu.test(s)) return null; if (/^(?:frag|schreib\s+(?:der|dem|den|an|allen)|weise|gib\s+dem\s+team)\b[^:]{3,60}:\s/iu.test(s)) return null; const nein = hat("(?:^|\\s)(?:nicht|nich|net|ned|kein\\p{L}*|nie)(?![\\p{L}])"), vorTag = vor && vor <= heute ? vor : heute, N = "(\\d{1,2}|eine?n?|zwei|drei|vier|fünf|sechs|sieben|zehn)";
  const frei = !hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:zeig|öffne|such|find|liste|übersicht|wie\\s+viele?|storniere?|lösch)\\p{L}*\\b");

  //  Eine Abteilung : fragen oder Bescheid geben. Zuerst, denn der Rest des Satzes gehört dann ihr
  if ((gebeten || !/^(?:kann|kannste|könnte|hat|ist)\s/iu.test(s)) && nimm(`\\b(?:nachfragen?|frag\\p{L}*|erkundig\\p{L}*|klär\\p{L}*|wissen)\\b`) && nimm(`(?:^|\\s)(${ABT_ALLE})(?![\\p{L}])`)) { const a = abt(m[1]); if (nimm(`[\\s,](${FRAGWORT}\\s+.{4,})$`)) return `Frag ${a}: ${gross(m[1])}?`; }
  if (nimm(`^(?:sag|schreib|schick|melde?|gib|informier\\p{L}*)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:an\\s+)?(?:der|dem|den|die|das|im|beim)\\s+(${ABT_ALLE})\\s*(?:bescheid|mal|bitte)?\\s*,?\\s+(?:dass\\s+)?(.{6,})$`) && !hat("\\baufgabe\\b") && !/^(?:eine|die|den|das)\s+\p{L}+$/iu.test(m[2])) { const a = abt(m[1]), dass = /\bdass\s/iu.test(s); return `Frag ${a}: ${dass ? gross(umgestellt(m[2])) : text(m[2])}`; }

  //  Übersetzen : ein Mensch und eine Sprache
  if (wer && nimm(`^(?:sag|schreib|schick|teil)\\p{L}*\\s+(?:es\\s+)?(?:${WER}\\s+)+(?:bitte\\s+)?auf\\s+(\\p{L}+isch|deutsch)\\s*[,:]?\\s+(?:dass\\s+)?(.{4,})$`)) return `Schreib ${wer} auf ${gross(m[1].toLowerCase())}: ${gross(m[2].replace(/^(?:er|sie)\s+soll\s+/iu, "bitte ").replace(/^(?:er|sie)\s+(.+?)\s+(?:soll|muss)$/iu, "bitte $1"))}`;
  //  Das Team
  if (!hat("\\baufgabe\\b|\\bfahrern?\\b") && hat(SAGEN) && nimm(`(?:^|\\s)(?:an\\s+)?${ALLE}(?![\\p{L}])`)) { const wo = ort ? ` in ${ort}` : ""; let t = null;
    if (nimm(`${ALLE}(?:\\s+(?:in|auf|bei|von)\\s+${ort ? ortRe : "(?!)"})?\\s+(?:bitte\\s+|mal\\s+)*(?:${SAGEN})?\\s*,?\\s*(?:dass\\s+)(.{6,})$`)) t = gross(TRENNT.test(m[1]) ? ausNebensatz(`dass ${m[1]}`) : umgestellt(m[1]));
    else if (nimm(`^(.{8,}?)[,.]\\s*(?:bitte\\s+|mal\\s+|das\\s+)*(?:an\\s+)?(?:${SAGEN}\\s+(?:das\\s+)?)?(?:an\\s+)?${ALLE}(?![\\p{L}]).*$`)) t = text(m[1]); if (t) return `Gib dem Team${wo} Bescheid: ${t}`; }

  //  Aufgaben
  if (!wer && hat("\\baufgabe\\b") && frei) { if (hat("\\b(?:ablehn\\p{L}*|lehne?\\b.*\\bab)\\b")) return "Lehn die Aufgabe ab"; if (nimm(`\\bum\\s+${N}\\s+(tage?|wochen?)\\b`) && hat("\\b(?:schieb\\p{L}*|verschieb\\p{L}*|verläng\\p{L}*|später)\\b")) { const n = zahl(m[1]) * (/^w/iu.test(m[2]) ? 7 : 1); return `Verschieb die Aufgabe um ${n} ${n === 1 ? "Tag" : "Tage"}`; } if (!hat("\\bneue\\b") && nach && nach > heute && hat("\\b(?:erst|verschieb\\p{L}*|schieb\\p{L}*|später|länger|reicht|schaff\\p{L}*|knapp)\\b")) return `Verschieb die Aufgabe auf ${D(nach)}`; }

  //  Menschen : Schein, Anwesenheit, Planzeit, Notiz
  if (wer && hat("\\b(?:krankenschein|krankschein|krankschreibung|attest|au)\\b") && hat("\\b(?:fehlt|fehlen|noch|endlich|ausstehend|warte\\p{L}*)\\b") && hat("\\b(?:sag|erinner|schreib|frag|mahn|bescheid)\\p{L}*\\b|\\b(?:soll|muss)\\b.*\\b(?:abgeb|schick|bring|einreich|nachreich)\\p{L}*$")) return `Erinnere ${wer} an die Krankmeldung vom Arzt`;
  if (wer && !nein && (!tag || vor === heute) && nimm(`^(?:der\\s+|die\\s+)?(?:${WER}\\s+)+(?:ist|is)\\s+(?:\\p{L}+\\s+){0,3}(?:auf\\s+der\\s+baustelle\\s+)?(?:gekommen|angekommen|eingetroffen|aufgetaucht|erschienen)$`) || (wer && !nein && !tag && (nimm(`^(?:${WER}\\s+)+meldet\\s+sich\\s+(?:da|vor\\s+ort|zur\\s+stelle)$`) || nimm(`^(?:${WER}\\s+)+(?:ist|is)\\s+(?:jetzt|nun|schon|gerade)\\s+(?:hier|da|vor\\s+ort)(?:\\s+bei\\s+(?:uns|mir))?$`)))) return `${wer} war heute anwesend`;
  if (wer && !nein && (!tag || vor <= heute) && hat("\\b(?:geplante\\p{L}*\\s+(?:zeit|zeiten|stunden)|planzeit(?:en)?)\\b") && hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:nehmen|nimm|übernehm\\p{L}*|übernimm|eintragen|einsetzen|reicht|passt)\\b")) return `Übernimm die Planzeit von ${wer} am ${D(vorTag)} als Ist-Zeit`;
  if (wer && (!tag || vor <= heute) && hat("\\b(?:notier|notiz|vermerk|aufschreib|schreib)\\p{L}*\\b") && nimm(`\\b((?:${N}\\s+)?(?:halbe\\s+|viertel\\s*|dreiviertel\\s*)?(?:stunden?|minuten)\\s+(?:zu\\s+)?(?:früher|später|länger|mehr|weniger|spät|früh)\\b[^,]*)`)) return `Notier zur Arbeitszeit von ${wer} am ${D(vorTag)}: ${text(m[1])}`;

  //  Die Schicht fiel aus
  if ((ort || wer) && tag && vor && vor <= heute && hat("\\b(?:schicht|arbeit|einsatz)\\b") && hat("\\b(?:fiel\\b.*\\baus|ausgefallen|abgesagt|abgebrochen|nicht\\s+stattgefunden)\\b")) { const g = R("\\b(?:weil|wegen|grund:?)\\s+(.{3,})$").exec(s); return `Die Schicht ${wer ? `von ${wer}` : `in ${ort}`} am ${D(vor)} ist ausgefallen${g ? `: ${text(g[1])}` : ""}`; }

  if (ort && !wer && !nein && tag && vor && vor <= heute && nimm("\\bschicht\\b.*\\bhaben\\s+wir\\s+(?:gemacht|gearbeitet|durchgezogen|geschafft)$")) return `Die Schicht in ${ort} am ${D(vor)} wurde durchgeführt`;

  //  Qualität
  if (nimm("^nimm\\s+auf\\s*:\\s*(.{6,})$")) return `Erfasse eine Abweichung${ort ? ` in ${ort}` : ""}: ${text(ort ? m[1].replace(new RegExp(`^(?:in|auf|bei)\\s+${ortRe}\\s*`, "iu"), "") : m[1])}`;
  if (nimm("^(?:bitte\\s+)?als\\s+(?:neue\\s+)?ma(?:ß|ss)nahme\\s+(?:eintragen|anlegen|aufnehmen|festhalten)\\s*[:,]\\s*(.{4,})$")) return `Lege eine Maßnahme${ort ? ` zu ${ort}` : ""} an: ${text(m[1])}`;
  if (hat("\\b(?:abweichung|mangel)\\b") && frei && !hat("\\b(?:schließ|bewert|erledig|behoben|beheb|abgeschlossen)\\p{L}*\\b")) { const t = ohne(s, "[,.]?\\s*(?:bitte\\s+)?(?:das\\s+)?(?:als\\s+)?(?:eine?n?\\s+)?(?:neue\\p{L}*\\s+)?(?:abweichung|mangel)\\s+(?:bitte\\s+)?(?:anlegen|aufnehmen|melden|erfassen|notieren|eintragen|aufschreiben|festhalten)$", "^(?:wir|ich)\\s+hatten?\\b.*?\\b(?:abweichung|mangel)\\s*[:,]", "^(?:bitte\\s+)?(?:meld|erfass|notier|schreib|nimm)\\p{L}*\\b.*?\\b(?:abweichung|mangel)\\b\\s*(?:auf|ein)?\\s*[:,]?"), nur = ort ? ohne(t, `(?:^|\\s)(?:in|auf|bei|von)\\s+${ortRe}`, `^${ortRe}\\s*[:,]`) : t; if (nur !== s && nur.split(" ").length > 1 && !R("\\b(?:abweichung|mangel)\\b").test(nur)) return `Erfasse eine Abweichung${ort ? ` in ${ort}` : ""}: ${text(nur)}`; }
  if (hat("\\bma(?:ß|ss)nahme\\b") && nimm(`\\b${N}\\s+(tage?|wochen?)\\b`) && hat("\\b(?:braucht?|brauchen|noch|mehr|länger|verläng\\p{L}*|später)\\b") && !hat("\\bseit\\b|\\bvor\\b")) { const n = zahl(m[1]), w = /^w/iu.test(m[2]); return `Verlängere die Frist der Maßnahme${ort ? ` in ${ort}` : ""} um ${n} ${w ? (n === 1 ? "Woche" : "Wochen") : n === 1 ? "Tag" : "Tage"}`; }
  if (nimm("^(?:bitte\\s+)?(?:fürs\\s+nächste\\s+mal|für\\s+die\\s+zukunft)\\s+(?:merken|notieren|festhalten)\\s*[:,]\\s*(.{4,})$")) return `Schreib eine Lektion für ${ort || "eine Baustelle"}: ${text(m[1])}`;
  if (nimm("^(?:den\\s+)?bericht\\s+(?:der|dieser|für\\s+die)\\s+woche\\s+(?:schreiben|senden|abgeben)\\s*[:,]\\s*(.{4,})$")) return `Schreib den Wochenbericht: ${text(m[1])}`;
  if (nimm("^(?:gelernt|merke|lehre|fazit)\\s*:\\s*(.{4,}?)(?:[,.]?\\s+(?:als|zur)\\s+(?:neue\\s+)?lektion\\b.*)?$")) return `Schreib eine Lektion für ${ort || "eine Baustelle"}: ${text(m[1])}`;

  //  Bedarf : eine Zahl von Leuten, eine Baustelle, ein Tag
  if (ort && !wer && nach && nach > heute && !hat("^(?:wer|wo|wie|hab\\p{L}*|gibt)\\b") && hat("\\b(?:brauch\\p{L}*|bedarf|fehlen|benötig\\p{L}*)\\b") && nimm(`\\b${N}\\s+(helfer|mann|leute|sipos?|sakras?|sas?|büps?|bediener|posten|sicherungsposten|sicherungsaufsicht\\p{L}*|bahnübergangsposten)(?![\\p{L}])`)) return `Lege den Bedarf für ${ort} an: ${zahl(m[1])} ${/^(?:sipos?|sakras?|sas?)$/iu.test(m[2]) ? m[2].toUpperCase().replace(/^(SIPO|SAKRA)S$/u, "$1") : gross(m[2])} am ${D(nach)}`;

  //  Leistungsnachweis, Unterschrift, Kunde
  if (!nein && hat("\\bunterschr\\p{L}+\\b") && !hat("\\b(?:hat|ist|unterweisung|vertrag)\\b") && hat("\\b(?:besorg|hol|anforder|einhol|brauch|fehlt|muss)\\p{L}*\\b") && (ort || hat("\\bkunden?\\b"))) return `Fordere die Unterschrift des Kunden${ort ? ` für ${ort}` : ""} an`;
  if (!wer && hat("\\bfehlende\\p{L}*\\s+leistungsnachweise?n?\\b") && hat("\\b(?:einforder|anforder|nachforder|anmahn|einhol)\\p{L}*\\b")) return "Mahne die fehlenden Leistungsnachweise an";
  if (!wer && hat("\\bleistungsnachweise?\\b") && hat("\\b(?:soll|sollen|muss|müssen)\\b") && hat("\\b(?:schick|einreich|abgeb|liefer|nachreich)\\p{L}*\\b") && hat("\\b(?:noch|endlich|fehlt|fehlen|nicht)\\b")) return "Mahne die fehlenden Leistungsnachweise an";
  if ((kunde || (ort && hat("\\b(?:kunde|auftraggeber)\\b"))) && hat("\\bvorbereite\\p{L}*\\b|\\bbereite\\b.*\\bvor$") && hat("\\b(?:kommt|besuch\\p{L}*|termin|treffen|trifft)\\b")) return `Bereite den Kundentermin für ${kunde || ort} vor`;
  return null;
}
