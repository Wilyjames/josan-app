// ============================================================
//  DER TEAMLEITER SPRICHT (MA-3, 26.12.2026, 60 Sätze wie auf der Baustelle). PUR. Gerufen von tlAuftrag1225.js, vor den Listen. Nach Ursachen, nicht nach Wortlaut :
//   · erst der Inhalt, dann die Bitte : « gleis drei is fertig sag das der einsatzleitung », « … mach ne erinnerung », « … schreib das auf », « … soll wer abholen » ;
//   · der Teamleiter spricht von sich selbst : « bin selber krank », « ich hab morgen arzt », « meine stunden von gestern fehlen » ;
//   · die Uhrzeit in Worten : « halb sechs », « viertel nach sieben » ;
//   · was hinter dem Verb noch kommt : « dass wir morgen fertig werden in Testdorf ».
//  → null · Text des klaren Satzes · { kopf, mehr, frage, chips }
// ============================================================
const STD = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 }, STW = Object.keys(STD).join("|");
const zwei = (n) => String(n).padStart(2, "0");
/** « halb sechs » → 05:30 ; « viertel nach sieben » → 07:15 ; « um neun », « 16 uhr », « 16:30 ». Ohne Uhrzeit : null. */
export function uhrAus(t) {
  const x = String(t).toLowerCase(), h = (w) => STD[w] || Number(w); let m;
  if ((m = new RegExp(`(?:^|\\s)halb\\s+(${STW}|\\d{1,2})(?![\\p{L}\\d])`, "u").exec(x))) return `${zwei((h(m[1]) + 23) % 24)}:30`;
  if ((m = new RegExp(`(?:^|\\s)(viertel|dreiviertel)\\s*(nach|vor)?\\s+(${STW}|\\d{1,2})(?![\\p{L}\\d])`, "u").exec(x))) { const n = h(m[3]); if (m[2] === "nach") return `${zwei(n)}:15`; if (m[2] === "vor" || m[1] === "dreiviertel") return `${zwei((n + 23) % 24)}:45`; return null; }
  if ((m = /(?:^|\s)(\d{1,2})[:.](\d\d)(?!\d|\.)/u.exec(x)) && Number(m[1]) < 24 && Number(m[2]) < 60) return `${zwei(m[1])}:${m[2]}`;
  if ((m = new RegExp(`(?:^|\\s)(?:um|gegen|auf)\\s+(${STW}|\\d{1,2})(?:\\s*uhr)?(?![\\p{L}\\d.:])`, "u").exec(x)) || (m = new RegExp(`(?:^|\\s)(${STW}|\\d{1,2})\\s*uhr(?!\\p{L})`, "u").exec(x))) { const n = h(m[1]); return n < 24 ? `${zwei(n)}:00` : null; } return null;
}
const VERB = "(?:ist|sind|war|waren|wird|werden|kommt|kommen|fehlt|fehlen|brauchen|braucht|hat|haben|muss|müssen|soll|sollen|kann|können|bleibt|bleiben|geht|gehen|beginnt|gilt|(?:an|ab|auf|aus|los|ein|mit|zurück)(?:fangen|fängt|fahren|fährt|kommen|kommt|fallen|fällt|gehen|geht|holen|holt|bringen|bringt))";
const NACH = new RegExp(`^(.+\\s${VERB})\\s+((?:in|auf|bei|nach|am|um|bis|ab|wegen|heute|morgen|übermorgen)(?:\\s.+)?)$`, "iu");
/** « wir morgen fertig werden in testdorf » → [« wir morgen fertig werden », « in testdorf »] ; ohne Nachfeld : null. */
export const nachfeld = (t) => { const m = NACH.exec(String(t).trim()); return m && m[1].split(/\s+/u).length > 2 ? [m[1], m[2]] : null; };

const PSA = "\\bohne\\s+(?:helm|weste|warnweste|psa|gurt|schuhe|sicherheitsschuhe|brille|handschuhe)\\b", WANN = "(?:heute|morgen|übermorgen|(?:am\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))";
export function tlSprache(z, { stelle } = {}) {
  const { s, hat, R, ort, ortRe, wer, WER, vor, nach, heute, D, text, gross, abt, ABT_ALLE, TAG } = z; let m; const nimm = (x) => (m = R(x).exec(s));
  if (/:\s/u.test(s) || hat("^(?:wer|wann|wo|wie|warum|was|welche\\p{L}*)\\s")) return null;
  const an = (w, t, bis) => `Weise ${w} eine Aufgabe zu: ${t}, bis ${D(bis || heute)}`, dativ = (w) => abt(w).replace(/^die /u, "der ").replace(/^(?:den|das) /u, "dem "), spaeter = nach && nach >= heute ? nach : null;
  const kern = (t) => text(t.replace(/^(?:notier|merk|schreib)\p{L}*\s+(?:mal\s+|dir\s+)*/iu, "").replace(/\s+(?:und|bitte|kannst\s+du|also)$/iu, "").replace(/(^|\s)is(?=\s)/giu, "$1ist"));

  //  Erst der Inhalt, dann die Bitte
  if (nimm(`^(.{6,}?)[,.]?\\s+(?:bitte\\s+)?(?:sag|schreib|meld|gib|richt)\\p{L}*\\s+(?:das|es)\\s+(?:mal\\s+|bitte\\s+)*(?:an\\s+)?(?:der|dem|die|den|das)\\s+(${ABT_ALLE}|büro)(?:\\s+(?:bescheid|weiter|aus|mal|bitte))*$`)) return an(/büro/iu.test(m[2]) ? "der Einsatzleitung" : dativ(m[2]), kern(m[1]));
  if (nimm("^(.{6,}?)[,.]?\\s+(?:(?:mach|stell|leg)\\p{L}*\\s+(?:mir\\s+)?(?:da\\s+)?(?:mal\\s+|bitte\\s+)*(?:eine?|ne)\\s+erinnerung(?:\\s+(?:draus|dafür|an))?|erinner\\p{L}*\\s+mich(?:\\s+(?:dran|daran|bitte|mal))*)$")) {
    const u = uhrAus(m[1]), was = kern(m[1]), kurz = gross(was.replace(new RegExp(`(?:^|\\s)${WANN}(?!\\p{L})`, "iu"), " ").replace(new RegExp(`\\s+(?:um|gegen)\\s+(?:halb\\s+|viertel\\s+(?:nach|vor)\\s+)?(?:${STW}|\\d{1,2}(?:[:.]\\d\\d)?)(?:\\s*uhr)?(?![\\p{L}\\d])`, "iu"), " ").replace(/\s+/gu, " ").trim());
    if (u) return `Erinnere mich ${spaeter && spaeter > heute ? `am ${D(spaeter)}` : "heute"} um ${u} Uhr: ${kurz}`; return `Notier: ${was}`;
  }
  if (nimm("^(.{8,}?)[,.]?\\s+(?:bitte\\s+)?(?:schreib|notier|halt|trag)\\p{L}*\\s+(?:das|es)\\s+(?:mal\\s+|bitte\\s+)*(?:auf|fest|ein)$")) { const x = m[1]; if (ort && !wer && R(`${PSA}|(?:^|\\s)(?:absperrung\\p{L}*|zaun|bauzaun|gitter|absperrgitter|warnbake|bake|gerüst|geländer)\\s.*(?:offen|fehlt|kaputt|umgefallen|weg|lose|locker)`).test(x)) return `Erfasse eine Abweichung in ${ort}: ${kern(x.replace(R(`\\s+(?:in|auf|bei)\\s+${ortRe}`), ""))}`; if (!wer) return `Notier: ${kern(x)}`; }
  if (!wer && nimm("^(.{8,}?)[,.]?\\s+(?:soll|kann|muss|müsste|könnte)\\s+(?:mal\\s+|bitte\\s+)*(?:wer|jemand|einer)\\s+(abholen|holen|kommen|vorbeikommen|reparieren|richten|anschauen|wegräumen|aufräumen|bringen)$") && stelle) return an(/\b(?:lampen?|baken?|gitter|schilder|material|leuchten?|kabel|werkzeug|schrauben|schwellen|schienen|kisten?|palette\p{L}*)(?!\p{L})/iu.test(m[1]) ? "der Materialwirtschaft" : stelle(m[1]), `${kern(m[1])}. Bitte ${m[2]}`);

  //  « schreib alle Leut, wo morgen in Testdorf sind: … », « mach ne Aufgabe für Cleo bis Freitag, soll sie … »
  if (ort && nimm(`^(?:schreib|sag|schick)\\p{L}*\\s+(?:mal\\s+|bitte\\s+|an\\s+)*alle[nr]?\\s+(?:leuten?\\s+|jungs\\s+|kollegen\\s+)?[,]?\\s*(?:wo|die|welche)\\s+(?:(${WANN})\\s+)?(?:in|auf|bei)\\s+${ortRe}\\s+(?:sind|arbeiten|schaffen|eingeteilt\\s+sind)\\s*[,:]?\\s*(?:dass\\s+)?(.{5,})$`)) { const t = text(m[2].replace(/\sa$/iu, " an")); return m[1] && spaeter && spaeter > heute ? `Schick dem Team von ${ort} am ${D(spaeter)} eine Nachricht: ${t}` : `Gib dem Team in ${ort} Bescheid: ${t}`; }
  if (wer && nimm(`^(?:mach|leg|erstell)\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:eine?|ne)\\s+aufgabe\\s+(?:für|an)\\s+(?:${WER}\\s*)+\\s*(?:bis\\s+(?:zum\\s+)?${TAG})?[\\s,]+(?:soll\\s+(?:sie|er)|(?:sie|er)\\s+soll)\\s+(.{4,})$`)) return an(wer, text(m[1]), spaeter);

  //  Der Teamleiter spricht von sich
  if (!wer && nimm("^(?:ich\\s+)?bin\\s+(?:heute\\s+)?(?:selber|selbst|auch)\\s+krank(?:\\b.*)?$")) return "Frag die Verwaltung: Ich bin heute krank. Könnt ihr es eintragen?";
  if (!wer && !ort && nimm(`^ich\\s+(?:hab|habe)\\s+(?:(${WANN})\\s+)?(?:(?:einen|nen|n)\\s+)?(arzt|arzttermin|zahnarzt|zahnarzttermin|termin\\s+beim\\s+arzt|behördentermin)(?:\\s+(.*?))?[\\s,]+(?:und\\s+)?(?:ich\\s+)?komme?\\s+(?:erst\\s+)?später$`)) { const u = uhrAus(s), d = spaeter || heute; return `Frag die Einsatzleitung: Ich habe am ${D(d)}${u ? ` um ${u} Uhr` : ""} einen Arzttermin und komme später. Passt das?`; }
  if (!wer && nimm(`^meine\\s+(stunden|zeiten|ist-?zeiten)\\s+(?:von|vom)\\s+${TAG}\\s+(fehlen|stimmen\\s+nicht|sind\\s+falsch|sind\\s+nicht\\s+da)$`) && vor && vor <= heute) return `Frag die Lohnbuchhaltung: Meine ${gross(m[1].toLowerCase())} vom ${D(vor)} ${m[2].toLowerCase()}. Könnt ihr das prüfen?`;

  //  Wecker und Erinnerung mit der Uhrzeit in Worten
  if (!wer && nimm(`^(?:stell|mach)\\p{L}*\\s+(?:mir\\s+)?(?:mal\\s+|bitte\\s+)*(?:den|einen|nen)\\s+wecker\\s+(?:für\\s+|auf\\s+)?(.{2,40})$`)) { const u = uhrAus(` auf ${m[1]}`) || uhrAus(m[1]); if (u) return `Erinnere mich ${spaeter && spaeter > heute ? `am ${D(spaeter)}` : u > new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hour12: false }).format(z.jetzt) ? "heute" : "morgen"} um ${u} Uhr: Wecker`; }

  //  Eine Person : was sie will, was mit ihr sein soll, ihr antworten
  if (wer && nimm(`^(?:antwort\\p{L}*|schreib\\p{L}*\\s+(?:zurück\\s+)?(?:an\\s+)?)\\s*(?:dem\\s+|der\\s+)?(?:${WER}\\s*)+\\s*(?:zurück\\s*)?[,:]?\\s+(?:mit\\s+|dass\\s+)?(.{2,})$`) && /^antwort/iu.test(s)) return `Schick ${wer} eine Nachricht: ${text(m[1])}`;
  if (wer && spaeter && nimm(`^(?:der\\s+|die\\s+)?(?:${WER}\\s+)+(?:hat\\s+)?(?:(?:für\\s+)?${TAG}\\s+)?abgesagt(?:\\s+(?:für\\s+)?${TAG})?$`)) return an("der Einsatzleitung", `${wer} hat für den ${D(spaeter)} abgesagt, bitte ersetzen`);
  if (wer && nimm(`^(?:ich\\s+)?(?:will|möchte|hätte\\s+gern|brauche?)\\s+(?:den\\s+|die\\s+)?(?:${WER}\\s+)+(?:gern\\s+)?(?:in|bei|für)\\s+(?:meine[mnr]?|mir|unsere[mnr]?)(?:\\s+(?:team|truppe|kolonne|mannschaft))?(?:\\s+(?:haben|behalten|dabei\\s+haben))?$`)) return an("der Einsatzleitung", `${wer} bitte in mein Team einplanen`);
  if (wer && nimm(`^(?:kannst\\s+du\\s+|könnt\\s+ihr\\s+)?(?:den\\s+|die\\s+)?(?:${WER}\\s+)+(?:${TAG}\\s+)?woanders\\s+(?:hin\\s*schicken|einteilen|einplanen|einsetzen)(?:[\\s,]+(.*))?$`)) return an("der Einsatzleitung", `${wer}${spaeter ? ` am ${D(spaeter)}` : ""} bitte woanders einplanen${m[1] ? `. Grund: ${gross(m[1])}` : ""}`);
  if (wer && nimm(`^erinner\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:den\\s+|die\\s+)?(?:${WER}\\s+)+(?:mal\\s+|nochmal\\s+|noch\\s+mal\\s+|bitte\\s+)*(an\\s+.{4,})$`) && !hat("\\b(?:ln|leistungsnachweis\\p{L}*|krankmeldung|krankenschein)\\b")) return `Schick ${wer} eine Nachricht: Denk bitte ${m[1]}`;

  //  Woche und Plan
  if (!wer && !ort && nimm("^(?:wochen)?bericht\\s+(?:für\\s+)?(?:diese|die|der)\\s+woche\\s+(.{6,})$") && !hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:schicken|senden|zeigen|schreiben|öffnen)$")) return `Schreib den Wochenbericht: ${text(m[1])}`;
  if (!wer && nimm("^(?:schick|zeig|gib)\\p{L}*\\s+(?:mir\\s+)?(?:mal\\s+|bitte\\s+)*(?:den\\s+)?(?:wochen)?plan\\s+(?:von|für|der)\\s+(?:der\\s+|die\\s+)?(diese|nächste)[rn]?\\s+woche$")) return `Wer arbeitet ${m[1].toLowerCase()} Woche?`;
  if (nimm("^(?:vergiss|lösch|nimm)\\p{L}*\\s+(?:die\\s+)?letzte\\s+nachricht(?:\\s+zurück)?(?:[\\s,]+(?:die\\s+)?war\\s+falsch)?$")) return { kopf: "Eine gesendete Nachricht bleibt beim Empfänger.", frage: "Was soll ich tun?", chips: [{ text: "Letzten Auftrag zurücknehmen", frage: "Das war falsch, mach das wieder weg" }, { text: "Richtigstellung schreiben", frage: "Schreib eine Nachricht" }] };
  return null;
}
/** Zwei Namen im Satz : gemeint ist der erste, der andere steht im Grund (« enno morgen woanders hinschicken, der kann nicht mit linus »). */
export function tlZweiNamen(s, { namen, R, fest, tag, D, gross }) {
  const m = /^(?:kannst\s+du\s+|könnt\s+ihr\s+)?(?:den\s+|die\s+)?(\p{L}+(?:\s+\p{L}+)?)\s+.*?woanders\s+(?:hin\s*schicken|einteilen|einplanen|einsetzen)[\s,]*(.*)$/iu.exec(s); if (!m) return null;
  const l = namen.filter((n) => String(n).split(/\s+/u).some((w) => w.length > 2 && R(`(?:^|\\s)${fest(w)}(?!\\p{L})`).test(s.slice(0, s.search(/woanders/iu))))); if (l.length !== 1) return null;
  return { auftrag: `${l[0]}${tag ? ` am ${D(tag)}` : ""} bitte woanders einplanen${m[2] ? `. Grund: ${gross(m[2])}` : ""}` };
}
