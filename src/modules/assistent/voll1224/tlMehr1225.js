// ============================================================
//  DER TEAMLEITER, ZWEITE LISTE (MA-3, 25.12.2026, 60 neue Sätze : 33 fanden ihre Karte). PUR. Nach tlKarten1225.js, vor allem anderen.
//  → null · Text des klaren Satzes · { kopf, mehr, frage, chips } : eine Rückfrage
// ============================================================
import { frageAus } from "./tlKarten1225.js";
const N = "(\\d{1,2}|einen?|eine|zwei|drei|vier|fünf|sechs|sieben|zehn)", ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, zehn: 10 }, zahl = (w) => ZAHL[String(w).toLowerCase()] || Number(w);
const MON = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember", FRAGWORT = "(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)", FESTHALTEN = "(?:bitte\\s+)?(?:als\\s+(?:neue\\s+)?(?:abweichung|mangel)(?:\\s+(?:aufnehmen|eintragen|melden|erfassen|notieren))?|(?:das\\s+)?(?:bitte\\s+)?(?:festhalten|halt\\p{L}*\\s+(?:das\\s+)?fest|notier\\p{L}*(?:\\s+das)?|schreib\\p{L}*\\s+(?:das\\s+)?auf))";
/** « fehlt die beschilderung » → « die beschilderung fehlt » : der Ort stand davor. */
const vorn = (t) => String(t).replace(/^(fehlt|fehlte|fehlen|ist|war|waren|sind|steht|liegt)\s+((?:(?:die|der|das|ein|eine|unser\p{L}*)\s+)?\S+)(.*)$/iu, "$2 $1$3");
const wem = (a) => a.replace(/^die /u, "der ").replace(/^(?:den|das) /u, "dem ");
export function tlMehr(z) {
  const { s, hat, R, ort, ortRe, orte, wer, WER, tag, vor, nach, heute, D, text, gross, abt, ABT_ALLE, TAG, TEAM } = z; let m; const nimm = (x) => (m = R(x).exec(s));
  const wo = (satz) => orte.slice(0, 3).map((o) => ({ text: o, frage: satz(o) })), nein = hat("(?:^|\\s)(?:nicht|nich|net|ned|kein\\p{L}*|nie)(?![\\p{L}])"), amTag = vor && vor <= heute ? vor : heute, frei = (t) => (ort ? String(t).replace(R(`(?:^|\\s)(?:in|auf|bei|am|aus|von|für)\\s+${ortRe}`), " ").replace(/\s+/gu, " ").trim() : t);

  //  Das Team und die Fahrer, der Wunsch steht vorn
  if (ort && nimm(`^(?:die\\s+)?(?:${TEAM}|alle)\\s+(?:in|auf|bei|von|aus)\\s+${ortRe}\\s+(?:sollen|müssen)\\s+(.{4,}?)[,.]\\s*(?:bitte\\s+)?(?:gib|sag|schreib|teil|richt|leit)\\p{L}*\\b.*$`)) return `Gib dem Team in ${ort} Bescheid: Bitte ${m[1]}`;
  if (ort && nimm(`^(?:der\\s+)?(?:neue\\s+)?treffpunkt\\s+(?:in\\s+|für\\s+|von\\s+)?${ortRe}\\s+(?:ist|wäre)\\s+(?:jetzt\\s+|nun\\s+|ab\\s+sofort\\s+)?(.{3,}?)[,.]\\s*(?:bitte\\s+)?(?:(?:das\\s+)?(?:dem\\s+)?team\\s+(?:informieren|bescheid\\s+(?:geben|sagen))|(?:informier|sag|gib|schreib)\\p{L}*\\s+(?:es\\s+|das\\s+)?(?:dem\\s+|das\\s+|allen|den\\s+)(?:team|leuten|jungs)?(?:\\s+bescheid)?)$`)) return `Gib dem Team in ${ort} Bescheid: Der Treffpunkt ist jetzt ${m[1]}`;
  if (nimm("^(?:alle|die)\\s+fahrer\\s+(?:sollen|müssen)\\s+(.{4,})$")) return `Schreib allen Fahrern: Bitte ${m[1]}`;

  //  Eine Abteilung soll etwas tun, oder etwas klären
  if (!wer && nimm(`^(?:die\\s+|der\\s+|das\\s+)?(${ABT_ALLE}|material)\\s+(?:soll|muss|sollte|müsste)\\s+(?:bitte\\s+|mal\\s+)*(?:bis\\s+(?:zum\\s+)?(${TAG})\\s+)?(.{5,}?)(?:\\s+bis\\s+(?:zum\\s+)?(${TAG}))?$`) && !/\b(?:wissen|erfahren|klären|sagen)$|^(?:mir|uns)\s|\b(?:ob|wann|wer|wie|wo|warum)\s/iu.test(m[3])) return `Weise ${/^material$/iu.test(m[1]) ? "der Materialwirtschaft" : wem(abt(m[1]))} eine Aufgabe zu: ${text(m[3])}, bis ${D((m[2] || m[4]) && nach && nach >= heute ? nach : heute)}`;
  //  MA-3 26.12 : « die vom Lager sollen mir sagen, wann … », « kann mir das Personalbüro sagen, ob … » : eine Frage an diese Stelle
  if (nimm(`^(?:(?:die|der|das|den|jemand|einer|wer)\\s+)?(?:(?:vom|von\\s+der|aus\\s+de[mr]|im|in\\s+der)\\s+)?(${ABT_ALLE})\\s+(?:soll|sollen|solln|sollten|müssen|muss)\\s+(?:mir|uns)\\s+(?:bitte\\s+|mal\\s+)*(?:sagen|schreiben|melden|mitteilen|verraten)\\s*,?\\s+${FRAGWORT}\\s+(.{4,})$`) || nimm(`^(?:kann|könnte|kannst\\s+du)\\s+(?:mir|uns)\\s+(?:(?:die|der|das|jemand|einer|wer)\\s+)?(?:(?:vom|von\\s+der|aus\\s+de[mr]|im|in\\s+der)\\s+)?(${ABT_ALLE})\\s+(?:bitte\\s+|mal\\s+)*(?:sagen|schreiben|mitteilen|verraten)\\s*,?\\s+${FRAGWORT}\\s+(.{4,}?)\\??$`)) { const v = /^wie$/iu.test(m[2]) ? /^(viele?\s+(?:\p{Ll}+\s+)?\p{Lu}\S*)\s+(.+)$/u.exec(m[3]) : null; return v ? `Frag ${abt(m[1])}: Wie ${v[1]} ${frageAus("wie", v[2])}?` : `Frag ${abt(m[1])}: ${gross(m[2].toLowerCase())} ${frageAus(m[2], m[3])}?`; }
  if (nimm(`^(?:kann|könnte|soll|kannst\\s+du)\\s+(?:die\\s+|der\\s+|das\\s+|den\\s+)?(${ABT_ALLE})\\s+(?:bitte\\s+|mal\\s+)*(?:klären|nachsehen|nachschauen|prüfen|schauen|sagen|fragen)\\s*,?\\s+${FRAGWORT}\\s+(.{4,})$`)) return `Frag ${abt(m[1])}: ${gross(m[2].toLowerCase())} ${frageAus(m[2], m[3])}?`;

  //  Die Aufgabe
  if (!wer && hat("\\baufgabe\\b")) {
    if (nimm(`\\bnoch\\s+${N}\\s+(tage?|wochen?)(?:\\s+(?:zeit|luft))?$`) && hat("^(?:gib|gebt|ich\\s+brauch\\p{L}*|brauch\\p{L}*|lass)\\b")) { const n = zahl(m[1]) * (/^w/iu.test(m[2]) ? 7 : 1); return `Verschieb die Aufgabe um ${n} ${n === 1 ? "Tag" : "Tage"}`; }
    if (nimm("^(?:ich\\s+)?(?:bin|sitz\\p{L}*|arbeit\\p{L}*)\\s+(?:gerade\\s+|schon\\s+|jetzt\\s+)*(?:an|bei)\\s+(?:der|dieser)\\s+aufgabe(?:\\s+(?:dran|bei))?$")) return "Markier die Aufgabe als in Arbeit";
    if (nimm("^(?:die|diese)\\s+aufgabe\\s+(?:mach\\p{L}*|nehm\\p{L}*|übernehm\\p{L}*)\\s+(?:ich|wir)\\s+nicht(?:\\s+an)?\\s*[,:]?\\s*(?:(?:weil|das\\s+ist)\\s+)?(.{3,})?$")) return `Lehn die Aufgabe ab${m[1] ? `, weil ${m[1]}` : ""}`;
  }
  //  Leistungsnachweise
  const LN = "\\b(?:leistungsnachweise?n?|ln)\\b";
  if (!wer && hat(LN)) {
    if (hat("\\bfehlen\\b|\\bfehlt\\b|\\bnoch\\s+nicht\\s+da\\b") && !/^(?:welche|wo|wer)\b/iu.test(s) && s.split(" ").length < 11) return `Mahne die fehlenden Leistungsnachweise${ort ? ` von ${ort}` : ""} an`;
    if (ort && !nein && hat("\\b(?:dringend|eilt|eilig|wichtig|zuerst|vorrang|priorität)\\b") && !hat("\\bfehl")) return `Setze die Priorität für den Leistungsnachweis ${ort} auf hoch`;
  }
  if (!wer && !nein && nimm("^(?:mach|stell)\\p{L}*\\s+(?:mir\\s+|mal\\s+|bitte\\s+)*(?:die|alle)\\s+nachweise\\s+(?:für\\s+|von\\s+)?(?:diese[rn]?\\s+woche|die\\s+woche)\\s+(?:fertig|bereit|klar)$")) return `Bereite die Leistungsnachweise${ort ? ` für ${ort}` : ""} der Woche vor`;

  //  Qualität : was fehlt oder offen war, eine Maßnahme, eine Lektion
  if (!wer && !hat("\\b(?:ma(?:ß|ss)nahme|sofortma(?:ß|ss)nahme|unfall|verletz\\p{L}*|stunden|zug)\\b") && nimm(`^(.{6,}?)[,.]\\s*${FESTHALTEN}$`) && (hat("\\b(?:abweichung|mangel)\\b") || hat("\\b(?:fehlt|fehlte|fehlen|offen|kaputt|defekt|beschädigt|umgekippt|umgefallen|locker|lose|ungesichert|nicht\\s+gesichert|falsch)\\b"))) { const t = text(m[1]); return ort ? `Erfasse eine Abweichung in ${ort}: ${text(vorn(frei(m[1])))}` : { kopf: "Ich halte das als Abweichung fest.", frage: "Auf welcher Baustelle war das?", chips: wo((o) => `Erfasse eine Abweichung in ${o}: ${t}`) }; }
  if (nimm(`^(?:eine?\\s+)?(?:neue\\s+)?ma(?:ß|ss)nahme\\s+(?:für|in|zu|bei|auf)\\s+${ort ? ortRe : "(?!)"}\\s*:\\s*(.{4,})$`)) return `Lege eine Maßnahme zu ${ort} an: ${text(m[1])}`;
  if (nimm("^(?:bitte\\s+)?(?:fürs|für\\s+das|für)\\s+nächste[sn]?\\s+mal\\s+(?:merken|notieren|festhalten|aufschreiben)\\s*[:,]\\s*(.{4,})$") || nimm("^(?:merk|notier)\\p{L}*\\s+(?:dir\\s+|bitte\\s+)*(?:fürs|für)\\s+nächste[sn]?\\s+mal\\s*[:,]\\s*(.{4,})$")) { const t = ort ? m[1].replace(R(`[\\s,]*(?:(?:in|auf|bei)\\s+)?${ortRe}\\s*$`), "") : m[1]; return ort ? `Schreib eine Lektion für ${ort}: ${text(t)}` : { kopf: "Ich schreibe eine Lektion daraus.", frage: "Zu welcher Baustelle gehört sie?", chips: wo((o) => `Schreib eine Lektion für ${o}: ${text(t)}`) }; }

  //  Kunde, Berichte, Vergleich, neue Person
  if (ort && !wer && !nein && hat("\\b(?:kunde|auftraggeber|bauleiter)\\b") && hat("\\b(?:kommt|besucht|besuch|termin)\\b") && hat("\\bvorbereit\\p{L}*\\b")) return `Bereite den Kundentermin für ${ort} vor`;
  if (!wer && !nein && hat("\\bmonatsbericht\\b") && !hat("^(?:zeig|wo|wer|such)\\b")) { const x = R(`\\b(${MON})\\b`).exec(s); if (hat("(?:^|\\s)(?:brauch|mach|schreib|erstell|bereite|fertig|send|schick)\\p{L}*\\b")) return `Bereite den Monatsbericht${x ? ` für ${gross(x[1].toLowerCase())}` : ""} vor`; }
  if (hat("\\b(?:lohnt|günstiger|billiger|besser)\\b") && hat("\\b(?:pension|unterkunft|hotel|zimmer)\\b") && hat("\\b(?:fahren|fahrt|pendeln|heimfahren)\\b")) return `Vergleich Fahrt gegen Unterkunft${ort ? ` für ${ort}` : ""}`;
  if (nimm("^(?:wir|ich)\\s+(?:kriegen|bekommen|haben|krieg|bekomm)\\p{L}*\\s+(?:eine?n?|nen|ne)\\s+neuen?(?:\\s+(?:mann|kollegen|kollegin|mitarbeiter\\p{L}*|helfer|leute))?[\\s,.]+(?:bitte\\s+)?(?:bereite|mach|richte)\\p{L}*\\s+(?:alles\\s+|die\\s+aufnahme\\s+)?(?:vor|bereit|fertig)$")) return "Bereite die Aufnahme einer neuen Person vor";
  //  Die Schicht fiel aus oder lief
  if (ort && !wer && tag && vor && vor <= heute && nimm(`^${ortRe}\\s+(?:ist\\s+)?(?:(?:am\\s+)?${TAG})\\s+(?:ist\\s+)?(?:ausgefallen|abgesagt|abgebrochen)\\s*(?:,?\\s*(?:wegen|weil|:)\\s*(.{3,}))?$`)) return `Die Schicht in ${ort} am ${D(vor)} ist ausgefallen${m[1] ? `: ${text(m[1])}` : ""}`;
  if (!wer) return null;

  //  Menschen
  if (!nein && hat("\\bunterweisung(?:en)?\\b") && hat("\\b(?:muss|fehlt|fehlen|noch|braucht)\\b") && !hat("[:?]")) return `Weise ${wer} die Pflichtunterweisungen zu`;
  if (!nein && (!tag || vor <= heute) && (nimm(`^(?:${WER}\\s+)+(?:war|ist|blieb|hat)\\s+(?:${TAG}\\s+)?((?:${N}\\s+)?(?:halbe\\s+|viertel\\s*)?(?:stunden?|minuten)\\s+(?:länger|mehr|weniger|früher|später)\\b.*)$`) || nimm(`^(?:${WER}\\s+)+(?:ist|war)\\s+(?:${TAG}\\s+)?((?:früher|eher|später)\\s+(?:gegangen|weg|heim|gekommen|da)\\b.*(?:\\d|halb|viertel).*)$`))) return `Notier zur Arbeitszeit von ${wer} am ${D(amTag)}: ${text(m[1])}`;
  if (!nein && nimm(`^(?:${WER}\\s+)+(?:geht|wechselt|arbeitet|ist|macht)\\s+(?:jetzt\\s+|ab\\s+jetzt\\s+|nun\\s+)?(?:auf\\s+|in\\s+)?(teilzeit|vollzeit)(?:[\\s,]+(?:mit\\s+)?(\\d{1,2})\\s*(?:stunden|std|h)(?:\\s+(?:die|pro|in\\s+der)\\s+woche)?)?$`)) return `Ändere den Vertrag von ${wer} auf ${gross(m[1].toLowerCase())}${m[2] ? ` ${m[2]} Stunden` : ""}`;
  if (nimm(`^(?:${WER}\\s+)+(?:hat|bekommt|kriegt)\\s+(?:jetzt\\s+)?(\\d{2})\\s+(?:tage?\\s+urlaub|urlaubstage)\\s+(?:im|pro|in\\s+diesem)\\s+jahr$`)) return `Setz den Urlaubsanspruch von ${wer} auf ${m[1]}`;
  if (nimm(`^(?:${WER}\\s+)+(?:arbeitet|ist)\\s+(?:(?:ab\\s+sofort|seit\\s+\\S+|jetzt)\\s+)?nicht\\s+mehr\\s+(?:bei\\s+uns|in\\s+der\\s+firma|dabei)$|^(?:${WER}\\s+)+hat\\s+gekündigt$`)) return `Frag die Verwaltung: ${text(s.replace(R(`^(?:${WER}\\s+)+`), `${wer} `))}. Könnt ihr das bitte prüfen?`;
  if (nimm(`^(?:sag|schreib)\\p{L}*\\s+(?:${WER}\\s+)+(?:bitte\\s+)?,?\\s*dass\\s+(?:er|sie)\\s+(.+?)\\s+(?:soll|muss)$`) && !hat("\\bauf\\s+\\p{L}+isch\\b")) return `Schreib ${wer}: Bitte ${m[1]}`;
  return null;
}
