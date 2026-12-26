// ============================================================
//  DER TEAMLEITER, DRITTE LISTE (MA-3, 25.12.2026, 75 neue Sätze ohne Vorlage). PUR. Nach tlKarten1225.js und tlMehr1225.js, vor allem anderen.
//  Wer nicht da war, wann jemand ging, was fehlt, was kaputt ist, was der Kunde will : vorher ging das als roher Satz an die Einsatzleitung.
//  → null · Text des klaren Satzes · { kopf, mehr, frage, chips } : eine Rückfrage
// ============================================================
import { TRENNBAR } from "../ausNebensatz1225.js"; import { umgestellt } from "./tlWorte1225.js";
/** « morgen erst um 8 losgeht » → « morgen geht erst um 8 los » ; « der bagger ausgefallen ist » → « der bagger ist ausgefallen ». */
const ZEITVORN = /^(heute|morgen|übermorgen|(?:am\s+|ab\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|ab\s+(?:heute|morgen|sofort))\s+(?:(.+)\s+)?(\p{L}+(?:t|en|ist|sind|muss|kann|soll))$/iu, HAUPT = /^(?:.*(?:arbeit|zeit|schicht|fahrt|leitung|garten|wagen|westen)|leute|gut|spät|nicht|jetzt|bereit|kaputt|gesperrt)$/iu;
export const satzAus = (t) => {
  const x = String(t).trim().replace(/^dass?\s+/iu, ""), z = /,/u.test(x) ? null : ZEITVORN.exec(x); if (!z || HAUPT.test(z[3])) return umgestellt(x);
  const g = TRENNBAR.exec(z[3].toLowerCase()); return `${z[1]} ${g ? g[2] : z[3]}${z[2] ? ` ${z[2]}` : ""}${g ? ` ${g[1]}` : ""}`;
};
const N = "(\\d{1,2}|einen?|eine[nr]?|zwei|drei|vier|fünf|sechs|sieben|acht|zehn)", ZAHL = { zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, zehn: 10 }, zahl = (w) => (/^ein/iu.test(w) ? 1 : ZAHL[String(w).toLowerCase()] || Number(w)), leute = (n) => `${n} ${n === 1 ? "Person" : "Leute"}`;
const MENSCH = "(?:leute|mann|männer|kollegen?|mitarbeiter|personen?|einer|jemand)", ZEUG = "(?:absperrgitter|gitter|baken?|warnleuchten?|leuchten?|handlampen?|lampen?|helme?|warnwesten?|westen?|rottenwarngeräte?|schilder|schild|pylonen?|akkus?|funkgeräte?|bohrmaschinen?|werkzeuge?|leitern?|kabel|seile?)";
export function tlAlltag(z) {
  const { s, hat, R, ort, ortRe, wer, WER, tag, vor, nach, heute, D, text, gross, TAG, TEAM } = z; let m; const nimm = (x) => (m = R(x).exec(s)), nein = hat("(?:^|\\s)(?:nicht|nich|net|ned|kein\\p{L}*|nie)(?![\\p{L}])");
  const amTag = vor && vor <= heute ? vor : heute, aufgabe = (abt, t, bis) => `Weise ${abt} eine Aufgabe zu: ${t}, bis ${D(bis || heute)}`, frage = hat("^(?:wer|wann|wo|wie|warum|was|welche\\p{L}*|wessen|ist|sind|hat|kann)\\s");

  //  Dem Team etwas weitersagen
  if (!ort && !wer && nimm(`^(?:schreib|sag|schick|gib)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:meinem|unserem|dem)\\s+${TEAM}(?:\\s+bescheid)?\\s*[:,]\\s*(.{4,})$`)) return `Gib dem Team Bescheid: ${text(m[1])}`;
  if (ort && nimm(`^(?:kannst\\s+du\\s+)?(?:den|dem|der)\\s+${TEAM}\\s+(?:in|auf|bei|von)\\s+${ortRe}\\s+(?:mal\\s+|bitte\\s+|kurz\\s+)*(?:(?:stecken|ausrichten|durchgeben|weitergeben|mitteilen|verklickern)\\s*,?\\s*(?:dass?\\s+)?|,?\\s*dass?\\s+)(.{6,})$`)) return `Gib dem Team in ${ort} Bescheid: ${gross(satzAus(m[1]))}`;
  if (ort && nimm(`^(?:an\\s+)?(?:die\\s+|das\\s+|alle\\s+)?${TEAM}\\s+(?:in\\s+|auf\\s+|von\\s+)?${ortRe}\\s*[:,]\\s*(.{6,})$`)) return `Gib dem Team in ${ort} Bescheid: ${text(m[1])}`;
  if (ort && !wer && !frage && nimm(`^(?:die\\s+)?(sperrpause|gleissperrung|sperrung)\\s+(?:in|auf|bei|für)\\s+${ortRe}\\s+(verschiebt\\s+sich|beginnt|fängt|ist|endet|geht|startet|fällt|dauert)\\s+(.{3,})$`)) { const t = `Die ${gross(m[1].toLowerCase())} ${m[2].toLowerCase()} ${m[3]}`; return { kopf: `${t}.`, mehr: ["Eingetragen ist noch nichts."], frage: "Wem soll ich es sagen?", chips: [{ text: "Dem Team", frage: `Gib dem Team in ${ort} Bescheid: ${t}` }, { text: "Der Einsatzleitung", frage: aufgabe("der Einsatzleitung", `${t} (${ort})`) }] }; }

  if (ort && !frage && nimm(`^(?:der\\s+)?treffpunkt\\s+(${TAG})\\s+(?:in|auf|bei|für)\\s+${ortRe}\\s+(?:ist\\s+)?((?:um|am|an|beim|vor)\\s.{3,})$`) && nach) return `Schick dem Team von ${ort} am ${D(nach)} eine Nachricht: Treffpunkt ist ${m[2]}`;
  if (!wer && nimm(`^(?:(?:schick|wünsch|sag|schreib)\\p{L}*\\s+)?(?:(?:allen|dem\\s+(?:ganzen\\s+)?team|den\\s+(?:leuten|jungs|kollegen))\\s+)?(frohe\\s+(?:weihnachten|ostern|pfingsten)|(?:einen?\\s+)?(?:guten\\s+rutsch|schöne[ns]?\\s+(?:feiertage|wochenende|feierabend|urlaub)|frohes\\s+(?:fest|neues(?:\\s+jahr)?)))(?:\\s+(?:an|für)\\s+(?:alle|das\\s+(?:ganze\\s+)?team|die\\s+(?:leute|jungs)))?$`) && hat("\\b(?:alle|allen|team|leute|leuten|jungs|kollegen)\\b")) return `Schick allen eine Nachricht: ${gross(m[1].toLowerCase()).replace(/(weihnachten|ostern|pfingsten|rutsch|feiertage|wochenende|feierabend|urlaub|fest|jahr)/gu, gross)}`;

  //  Einer Person etwas ausrichten
  if (wer && nimm(`^(?:bedank\\p{L}*\\s+dich|sag\\s+danke|danke?)\\s+(?:mal\\s+|bitte\\s+)*(?:bei\\s+|an\\s+)?(?:${WER}\\s*)+(?:\\s*(für\\s+.{4,}))?$`)) return `Schick ${wer} eine Nachricht: Danke${m[1] ? ` ${m[1]}` : ""}`;
  if (wer && hat("\\bgeburtstag\\b") && hat("\\b(?:schreib|gratulier|schick|sag)\\p{L}*\\b")) { const x = `Schick ${wer} eine Nachricht: Alles Gute zum Geburtstag`; return nach && nach > heute ? { kopf: `${wer} hat am ${D(nach)} Geburtstag.`, mehr: ["Gesendet ist noch nichts."], frage: "Wann soll ich schreiben?", chips: [{ text: "Jetzt schreiben", frage: x }, { text: "An dem Tag erinnern", frage: `Erinnere mich am ${D(nach)} um 8 Uhr: ${wer} zum Geburtstag gratulieren` }] } : x; }
  if (wer && !nein && nimm(`^(?:${WER}\\s+)+soll\\s+(?:mich|sich)\\s+(?:mal\\s+|bitte\\s+|dringend\\s+|sofort\\s+)*(?:(${TAG})\\s+)?(?:mal\\s+|bitte\\s+)*(anrufen|zurückrufen|melden|bei\\s+mir\\s+melden)$`)) { const w = m[1] ? `${m[1].toLowerCase()} ` : ""; return `Schick ${wer} eine Nachricht: ${/ruf/iu.test(m[2]) ? `Bitte ruf mich ${w}an` : `Bitte melde dich ${w}bei mir`}`; }
  if (wer && nimm(`^(?:schreib|sag|richt)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:dem\\s+|der\\s+)?(?:${WER}\\s+)+(?:mal\\s+|bitte\\s+|aus\\s+)*,?\\s*(?:dass\\s+)?(?:er|sie)\\s+soll\\s+(?:bitte\\s+)?(.{5,}?)(?:\\s+soll)?$`) && !/\b(?:sein|ihr|sich|mich|ihn)\p{L}*\b/iu.test(m[1])) return `Schick ${wer} eine Nachricht: Bitte ${m[1]}`;

  //  Wer nicht da war, wer krank ist
  if (wer && !frage && vor && vor < heute && (nimm(`^(?:${WER}\\s+)+(?:war|ist|hat)\\s+(?:${TAG}\\s+)?(?:gar\\s+|einfach\\s+|überhaupt\\s+)*(?:nicht\\s+(?:da|gekommen|erschienen|aufgetaucht|vor\\s+ort)|gefehlt)(?:[\\s,]+(ohne\\s+.{4,}))?$`))) return `Trag ${wer} am ${D(vor)} als abwesend ein: nicht erschienen${m[1] ? `, ${m[1].replace(/^ohne\s+was\s+zu\s+sagen$/iu, "ohne Abmeldung")}` : ""}`;
  if (wer && !frage && !nein && nach && nach >= heute && nimm(`^(?:${WER}\\s+)+(?:(?:hat|bekam|bringt)\\s+(?:eine?|ne|die|seine|ihre)\\s+(?:au|krankschreibung|krankmeldung|krankenschein)|(?:meldet|hat)\\s+sich\\s+krank(?:\\s*gemeldet)?|ist\\s+krank(?:\\s*geschrieben)?)\\s+bis\\s+(?:zum\\s+|einschließlich\\s+)*(${TAG})$`)) return `Trag eine Krankmeldung für ${wer} ein, von ${D(heute)} bis ${D(nach)}`;
  if (wer && !frage && !nein && nach && nach > heute && nimm(`^(?:${WER}\\s+)+hat\\s+(?:${TAG}\\s+)?(?:eine?n?|nen?)\\s+(arzttermin|zahnarzttermin|termin\\s+beim\\s+\\S+|behördentermin)$`)) return aufgabe("der Einsatzleitung", `${wer} hat am ${D(nach)} einen ${gross(m[1])}, bitte im Plan berücksichtigen`);

  //  Die Zeit einer vergangenen Schicht
  if (wer && !frage && !nein && nimm(`^(?:${WER}\\s+)+(?:hat|war)\\s+(?:${TAG}\\s+)?((?:nur\\s+|noch\\s+)?(?:von\\s+\\S+\\s+(?:uhr\\s+)?)?bis\\s+(?:halb\\s+)?\\d{1,2}(?:[:.]\\d\\d)?(?:\\s*uhr)?)\\s+(gearbeitet|da|auf\\s+(?:der\\s+)?baustelle)$`) && (!tag || (vor && vor <= heute))) return `Notier zur Arbeitszeit von ${wer} am ${D(amTag)}: ${gross(m[1])} ${m[2]}`;
  if (wer && !frage && nimm(`^(?:bei\\s+)?(?:${WER}\\s+)+stimmt\\s+(?:die\\s+|der\\s+|das\\s+)?(pause|uhrzeit|anfang|beginn|ende|feierabend|zeit)(?:\\s+(?:von|vom))?(?:\\s+${TAG})?\\s+nicht$`)) return `Notier zur Arbeitszeit von ${wer} am ${D(amTag)}: ${gross(m[1])} stimmt nicht`;

  //  Es fehlen Leute
  if (ort && !frage && !nein && !hat(`\\b${ZEUG}\\b`)) {
    const am = nach && nach >= heute ? nach : null, bedarf = (n) => (am ? `Lege den Bedarf für ${ort} an: ${leute(n)} am ${D(am)}` : null);
    if (!wer && (nimm(`^(?:uns\\s+fehl(?:t|en)|es\\s+fehl(?:t|en)|(?:wir|ich)\\s+brauch\\p{L}*)\\b.*?\\s${N}(?:\\s+${MENSCH})?(?=\\s|$)`) || nimm(`^(?:der\\s+)?kunde\\s+(?:will|braucht|möchte|wünscht)\\s+.*?${N}\\s+${MENSCH}(?=\\s|$)`)) && !/\buhr\b/iu.test(s)) { const r = bedarf(zahl(m[1])); if (r) return r; }
    if (wer && nimm(`^(?:${WER}\\s+)+brauch\\p{L}*\\s+.*?(?:nen|einen|noch)\\s+(?:weiteren\\s+)?(?:mann|kollegen|helfer)\\b`)) { const r = bedarf(1); if (r) return r; }
    if (!wer && am && hat("\\bzu\\s+wenig(?:e)?\\s+(?:leute|mann|personal)\\b|\\bunterbesetzt\\b")) return aufgabe("der Einsatzleitung", `Für ${ort} am ${D(am)} fehlen noch Leute. Bitte einteilen`);
  }

  if (!frage && !wer && ort && nimm(`^(?:ein\\s+)?zimmer\\s+für\\s+${N}\\s+${MENSCH}\\s+.*$`) && nach) return `Buche eine Unterkunft für ${zahl(m[1])} ${zahl(m[1]) === 1 ? "Person" : "Personen"} in ${ort} ab ${D(nach)}`;
  if (!frage && !wer && ort && nimm(`^(?:schick|send)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(jemand(?:en)?|einen|noch\\s+wen)\\s+(?:(mit\\s+.{3,}?)\\s+)?(?:nach|zu[rm]?|auf|in)\\s+${ortRe}$`)) return aufgabe("der Einsatzleitung", `Bitte jemanden ${m[2] ? `${m[2]} ` : ""}nach ${ort} schicken`);
  if (wer && !frage && !nein && vor && vor < heute && nimm(`^(?:${WER}\\s+)+(?:ist|war)\\s+(?:schon\\s+)?seit\\s+${TAG}\\s+(?:schon\\s+)?krank$`)) return aufgabe("der Verwaltung", `${wer} ist seit ${D(vor)} krank, bitte eintragen`);

  //  Material und Ausweise gehen an die richtige Abteilung
  if (!wer && !frage && !/^(?:schreib|gib|schick|sag|weise?|frag|erfasse?|leg|trag|setz|erinner|notier|lösch|markier|verschieb)\p{L}*\s[^:]*:\s/iu.test(s) && hat(`\\b(?:${ZEUG}|absperrband|flatterband|markierspray|schmieröl|batterien)\\b`) && hat("\\b(?:ist|sind|geht|gehen)\\s+(?:leer|alle|aus|zu\\s+ende)\\b|\\b(?:nachbestellen|nach\\s?ordern|bestellen)$")) return aufgabe("der Materialwirtschaft", gross(s));
  if (!frage && !nein && hat("\\b(?:kombi|bus|kastenwagen|wagen|auto|transporter|sprinter|kleinwagen)\\b") && hat("\\b(?:stinkt|riecht|qualmt|raucht|klappert|quietscht|verliert|tropft|ruckelt|zieht\\s+nach)\\b")) return aufgabe("dem Fuhrpark", gross(s));
  if (nimm(`^(?:kann|könnte|darf)\\s+ich\\s+(?:bitte\\s+)?(?:(${TAG})\\s+)?(?:den|das|die|einen|ein)\\s+((?:kombi|bus|kastenwagen|wagen|auto|transporter|sprinter|kleinwagen)(?:\\s+\\d+)?)\\s+(?:(${TAG})\\s+)?(?:haben|bekommen|kriegen|nehmen|nutzen)$`)) return aufgabe("dem Fuhrpark", `Ich brauche am ${D(nach && nach > heute ? nach : heute)} den ${gross(m[2])}. Ist er frei?`);
  if (!wer && !frage && !nein && (ort || hat(`(?:^|\\s)${N}\\s`)) && hat(`\\b${ZEUG}\\b`) && hat("\\b(?:sind|ist)\\s+(?:kaputt|defekt|hin|gebrochen|beschädigt)\\b|\\b(?:geh\\p{L}*|komm\\p{L}*|soll\\p{L}*|könn\\p{L}*)\\s+(?:wieder\\s+)?zurück\\s+(?:ins|an\\s+das|zum)\\s+lager\\b")) return aufgabe("der Materialwirtschaft", gross(s));
  if (wer && !frage && nimm(`^(?:${WER}\\s+)+hat\\s+(?:sein\\p{L}*|ihr\\p{L}*|den|die)\\s+(ausweis|firmenausweis|dienstausweis|baustellenausweis|schlüssel|tankkarte|handy|diensthandy)\\s+(verloren|verlegt|nicht\\s+mehr)$`)) return aufgabe(/tankkarte/iu.test(m[1]) ? "dem Fuhrpark" : "der Verwaltung", `${wer} hat ${/tankkarte/iu.test(m[1]) ? "die" : /handy/iu.test(m[1]) ? "das" : "den"} ${gross(m[1])} ${m[2]}, bitte klären`);

  //  Sicherheit : einer ohne Schutz ist eine Abweichung ; wer sie behebt, sagt der Ort
  if (ort && !wer && nimm(`^(?:in|auf|bei)\\s+${ortRe}\\s+(?:hat|haben|war|waren|läuft|laufen|arbeitet|arbeiten)\\s+(?:heute\\s+|gestern\\s+)?((?:einer|jemand|zwei|drei|welche|leute|kollegen)\\b.*?\\bohne\\s+(?:helm|weste|warnweste|psa|gurt|schuhe|sicherheitsschuhe|brille|handschuhe)\\b.*)$`)) return `Erfasse eine Abweichung in ${ort}: ${/^(?:einer|jemand)/iu.test(m[1]) ? gross(m[1].replace(/^einer/iu, "jemand")) : gross(m[1])}`.replace(/: (Jemand|\p{Lu}\p{L}+) ohne (\p{L}+) gearbeitet$/u, (g, a, b) => `: ${a} hat ohne ${gross(b)} gearbeitet`);
  if (ort && !wer && !nein && nimm(`^(?:die\\s+)?maßnahme\\s+(?:in|auf|bei|für|zu)\\s+${ortRe}\\s+ist\\s+(?:durch|gemacht|fertig|abgeschlossen|erledigt)(?:[\\s,]+(?:bitte\\s+)?(?:prüfen|kontrollieren|abhaken))?$`)) return `Melde die Maßnahme in ${ort} erledigt`;

  //  Die Aufgabe mit ihrem Namen
  if (!wer && !nein && nimm("^(?:die\\s+)?aufgabe\\s+(?:mit\\s+(?:de[mnr]\\s+)?|zu[rm]?\\s+|wegen\\s+(?:de[mnrs]\\s+)?)(\\S.{2,40}?)\\s+ist\\s+(?:erledigt|fertig|durch|gemacht)$")) return `Markier die Aufgabe „${gross(m[1])}“ als erledigt`;
  if (wer && nimm(`^(?:gib|geb|reich|leit)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*die\\s+aufgabe\\s+(?:mit\\s+(?:de[mnr]\\s+)?)?(\\S.{2,40}?)\\s+an\\s+(?:${WER}\\s*)+\\s*(?:weiter|ab)?$`)) return `Schick ${wer} eine Nachricht: Bitte übernimm die Aufgabe ${gross(m[1])}`;
  if (nimm("^(?:erinner|weck)\\p{L}*\\s+mich\\s+jeden?\\s+(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|tag|morgen|abend)\\s+(?:um\\s+(\\d{1,2}(?::\\d\\d)?)\\s*(?:uhr)?\\s+)?(an\\s+.{4,})$")) { const t = m[1].toLowerCase(); return `Erinnere mich jeden ${/^(?:morgen|abend)$/u.test(t) ? "Tag" : gross(t)} um ${m[2] || (t === "abend" ? "18" : "8")} Uhr ${m[3]}`; }
  if (nimm("^(?:erinner)\\p{L}*\\s+mich\\s+(?:nicht\\s+mehr|nie\\s+wieder|nicht\\s+länger)\\s+(an\\s+.{4,})$")) return `Lösch die Erinnerung ${m[1]}`;
  if (nimm("^(?:schick|zeig|sag|gib)\\p{L}*\\s+mir\\s+(?:immer\\s+)?(?:morgens|jeden\\s+morgen|täglich|jeden\\s+tag)\\s+um\\s+(\\d{1,2}(?::\\d\\d)?)\\s*(?:uhr)?\\s+(.{4,})$")) return `Schick mir jeden Tag um ${m[1]} Uhr ${m[2]}`;

  //  Leistungsnachweise
  if (ort && !wer && vor && nimm(`^kein(?:en)?\\s+(?:ln|leistungsnachweis)\\s+(?:für|in|von)\\s+${ortRe}\\s+(?:am\\s+)?${TAG}\\s*[,:]?\\s*(?:(?:war|wegen|weil|es\\s+war)\\s+)?(.{3,})$`)) return `Für ${ort} braucht es am ${D(vor)} keinen Leistungsnachweis: ${gross(m[1])}`;
  if (!wer && nimm("^(?:mach|erstell|gib|zeig)\\p{L}*\\s+(?:mir\\s+)?(?:mal\\s+|bitte\\s+)*(?:eine?|ne|die)\\s+(?:liste|übersicht)\\s+(?:mit|von|der|zu)\\s+(?:den\\s+|allen\\s+)?(?:offenen|fehlenden)\\s+(?:leistungs)?nachweise\\p{L}*$")) return "Welche Leistungsnachweise fehlen diese Woche?";
  if (wer && hat("\\bnachweis\\p{L}*\\b") && !hat("\\b(?:schulung|ausweis|sprach|impf|eignung)\\p{L}*\\b") && nimm(`^(?:${WER}\\s+)+hat\\s+.*\\b(?:noch\\s+nicht|noch\\s+keinen?|nicht|vergessen)\\b.*[,.]\\s*(?:bitte\\s+)?(?:erinner|mahn|stups)\\p{L}*\\s+(?:ihn|sie|den|die)\\b.*$`)) return `Erinnere ${wer} an den Leistungsnachweis`;
  if (!wer && nimm("^(?:erinner|mahn)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:alle|mein\\s+team|das\\s+team|die\\s+leute|die\\s+jungs)\\s+(?:mal\\s+|bitte\\s+)*(?:an|wegen)\\s+(?:die|der|ihre[nr]?)\\s+(?:fehlenden\\s+)?(?:leistungs)?nachweise?$")) return "Mahne die fehlenden Leistungsnachweise an";

  //  Was sich einer wünscht oder nicht darf, plant die Einsatzleitung ein
  if (wer && nimm(`^(?:merk\\p{L}*|notier\\p{L}*)\\s+(?:dir\\s+)?(?:mal\\s+|bitte\\s+)*,?\\s*(?:dass?\\s+)?((?:${WER}\\s+)+.*\\b(?:frühschicht|spätschicht|nachtschicht|tagschicht|nachts|wochenende|samstags?|sonntags?)\\p{L}*\\b.*)$`)) return aufgabe("der Einsatzleitung", `Bitte bei der Planung beachten: ${gross(satzAus(m[1].replace(R(`^(?:${WER}\\s+)+`), "\u0001 ")).replace("\u0001", wer))}`);

  //  Der Bericht an die Geschäftsführung ; das Bautagebuch führt, wer auf der Schicht ist
  if (ort && nimm(`^(?:schick|gib|sag|schreib)\\p{L}*\\s+(?:dem\\s+chef|der\\s+chefin|der\\s+geschäftsführung|der\\s+gf)\\s+(?:mal\\s+|bitte\\s+)*(?:den\\s+|einen\\s+)?(?:aktuellen\\s+)?(?:stand|zwischenstand)\\s+(?:von|zu|für|in|aus)\\s+(?:der\\s+baustelle\\s+)?${ortRe}$`)) return { kopf: `Der Stand von ${ort} für die Geschäftsführung.`, mehr: ["Gesendet ist noch nichts."], frage: "Was soll ich tun?", chips: [{ text: "Stand ansehen", frage: `Wie steht es um ${ort} heute?` }, { text: "Als Aufgabe schicken", frage: aufgabe("der Geschäftsführung", `Bitte den Stand von ${ort} ansehen`) }] };
  if (nimm("^(?:(?:schreib|trag|notier)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:ins?|in\\s+das|im)\\s+bautagebuch|bautagebuch)\\b\\s*(.*)$")) { const t = m[1].replace(R(`^(?:(?:von|für|in|auf)\\s+)?${ortRe || "(?!)"}`), "").replace(/^\s*(?:heute|gestern)?\s*[:,]?\s*(?:ein\s*[:,]\s*)?/iu, "").replace(/^dass\s+/iu, "dass "), x = t.length > 4 ? gross(/^dass\s/iu.test(t) ? satzAus(t) : t) : ""; if (x) return { kopf: "Das Bautagebuch schreibt, wer auf der Schicht ist. Von hier trage ich dort nichts ein.", frage: "Was soll ich tun?", chips: [...(ort ? [{ text: "Dem Team schreiben", frage: `Gib dem Team in ${ort} Bescheid: Bitte ins Bautagebuch eintragen: ${x}` }] : []), { text: "Bautagebuch öffnen", frage: "Öffne das Bautagebuch" }] }; }
  if (nimm("^(?:mach|schreib|erstell|bereite?)\\p{L}*\\s+(?:mir\\s+|mal\\s+|bitte\\s+)*(?:die\\s+|eine\\s+)?(?:schicht)?übergabe\\b.*$")) return { kopf: "Ein eigenes Blatt für die Übergabe gibt es hier nicht.", mehr: ["Was offen ist und wer morgen arbeitet, kann ich dir zeigen."], frage: "Was möchtest du?", chips: [{ text: "Offene Aufgaben", frage: "Welche Aufgaben habe ich?" }, { text: "Wer arbeitet morgen?", frage: "Wer arbeitet morgen?" }] };
  if (!wer && nimm("^(.{8,}?)[,.]?\\s+wer\\s+kümmert\\s+sich(?:\\s+(?:darum|drum))?$") && !frage) return aufgabe("der Einsatzleitung", `${gross(m[1])}. Bitte darum kümmern`);
  return null;
}
/** Fragen des Teamleiters, die kein Leser fand : sie fangen mit einem Fragewort an und kommen darum vor den Aufträgen. */
export function tlFrageKlar(s, { namen = [], orte = [] } = {}) {
  const R = (x) => new RegExp(x, "iu"), mit = (l) => { const da = l.filter((n) => n && String(n).split(/\s+/u).some((w) => w.length > 3 && R(`(?:^|\\s)${w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}(?![\\p{L}])`).test(s))); return da.length === 1 ? da[0] : ""; }; let m;
  if (/^fehl(?:t|en)\s+(?:noch\s+)?(?:material|werkzeug)(?:\s+(?:für|in|auf|bei|am|heute|morgen)(?![\p{L}]).*)?$/iu.test(s)) return `${s[0].toUpperCase()}${s.slice(1)}?`;   // SMART-1 25.12 : eine Frage ohne Fragezeichen ; « uns fehlt Material » bleibt eine Meldung
  if (/^welche\s+(?:leistungs)?nachweise\s+fehlen\s+(?:noch\s+)?(?:von|bei|in)\s+(?:meinem|unserem|dem)\s+team$/iu.test(s)) return "Welche Leistungsnachweise fehlen diese Woche?";
  if ((m = /^was\s+(?:hat|macht|steht)\b.*\b(diese|nächste)\s+woche\b.*\b(?:vor\s+sich|vor|an|geplant)$/iu.exec(s)) && mit(namen)) return `Was hat ${mit(namen)} ${m[1].toLowerCase()} Woche geplant?`;
  if ((m = /^(?:wessen|bei\s+wem\s+läuft\s+die|welche)\s+unterweisung(?:en)?\s+(?:läuft|laufen|muss|müssen)?\s*(?:im\s+(\p{L}+)\s+)?.*\b(?:ab|aus|neu)$/iu.exec(s)) && m[1]) return `Welche Unterweisungen laufen im ${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ab?`;
  if ((m = /^(?:kann|könnte|wer\s+kann|wer\s+könnte)\s+(?:jemand\s+|einer\s+)?(?:am\s+)?.*\bfür\s+(\p{L}+(?:\s+\p{Lu}[\p{L}-]+)?)\s+(?:am\s+)?(.*?)\s*(?:einspringen|übernehmen|aushelfen)(?:\s+am)?\s*(.*)$/iu.exec(s)) && mit(namen)) { const t = `${m[2]} ${m[3]}`.trim(); return /^(?:heute|morgen|übermorgen|(?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))$/iu.test(t) ? `Such einen Ersatz für ${mit(namen)} ${/tag$|woch$/iu.test(t) && !/^am\s/iu.test(t) ? "am " : ""}${t}` : null; }
  if (/^(?:(?:den|der|die|zeig\p{L}*(?:\s+mir)?(?:\s+den|\s+die)?)\s+)?(?:sicherungsplan|lageplan|sicherungsanweisung)\s.*$/iu.test(s) && mit(orte)) return `Zeig mir ${/anweisung/iu.test(s) ? "die Sicherungsanweisung" : /lageplan/iu.test(s) ? "den Lageplan" : "den Sicherungsplan"} von ${mit(orte)}`;
  return null;
}
