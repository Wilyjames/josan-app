// ============================================================
//  DIE GANZE SACHE (MA-3, 26.12.2026, Ordre von COORD : die Karte war richtig, ein Teil des Satzes fehlte darauf). PUR.
//  Nach Ursache, nicht nach Satz : das Füllwort vor « dass », der Text im Bautagebuch, die Stunden der anderen, die eigene Truppe, zwei Dinge,
//  mehrere Personen mit je einer Aufgabe (als Nachricht : ein Mitarbeiter hat keine Aufgabenliste), eine Frage im Nebensatz, « ich schick es dann selbst », das Ersatzauto, das Zimmer.
//  → null · der klare Satz einer Karte · { kopf, mehr, frage, chips } : eine Rückfrage
// ============================================================
import { berlinTag, anzeigeTag } from "../../../lib/dates.js"; import { ausNebensatz } from "../ausNebensatz1225.js"; import { wert } from "../../../lib/assistent/betragGesprochen1225.js"; import { euroGesagt } from "../../../lib/format.js";
const gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), chip = (text, frage = text) => ({ text, frage }), KLEIN = (s) => String(s || "").toLowerCase();
const TAGE = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], TAG = `heute|morgen|übermorgen|${TAGE.join("|")}|\\d{1,2}\\.\\s?\\d{1,2}\\.(?:\\d{4})?`;
const TRUPPE = "(?:truppe|trupp|kolonne|mannschaft|team|gruppe|partie|leute[n]?|jungs|schicht)", FUELL = "(?:(?:mal|bitte|doch|noch|schnell|kurz|halt|eben|ruhig|auch)\\s+)";
/** Zwei Aufträge in einem Satz : die teilt der Schirm (zusammen1224.js), hier bleibt alles, wie es ist. */
const ZWEITER = /[\s,](?:und|dann)\s+(?:dann\s+|bitte\s+)?(?:schreib|meld|trag|sag|schick|informier|mach|gib|stell|frag)(?:e|en)?\s/iu;
const WERKZEUG = "\\p{L}*(?:hammer|zangen?|bohrer|bohrmaschinen?|säge|schraubenschlüssel|schraubenzieher|schrauber|schaufeln?|schippe|besen|leiter|generator|aggregat|kompressor|pumpe|stopfer|flex|winkelschleifer|schienenheber|wagenheber|megafon|werkzeug|messgerät|spurmaß|gabel|kelle|eimer|schubkarre)";
const ZAHLWORT = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, einundzwanzig: 21, zweiundzwanzig: 22 }, STD = `(\\d{1,2}(?:[:.]\\d{2})?|${Object.keys(ZAHLWORT).join("|")})`;
const uhr = (w) => (/^\d/u.test(w) ? w.replace(".", ":") : String(ZAHLWORT[KLEIN(w)]));
/** Der Tag nach dem Wort : « bis Freitag » ist der nächste Freitag. */
function amTag(w, jetzt) {
  const heute = berlinTag(jetzt), k = KLEIN(w), d = new Date(`${heute}T12:00:00Z`), z = /^(\d{1,2})\.\s?(\d{1,2})\.(\d{4})?$/u.exec(k);
  if (z) { const j = Number(z[3] || heute.slice(0, 4)), iso = (y) => `${y}-${z[2].padStart(2, "0")}-${z[1].padStart(2, "0")}`; return iso(!z[3] && iso(j) < heute ? j + 1 : j); }
  d.setUTCDate(d.getUTCDate() + (k === "heute" ? 0 : k === "morgen" ? 1 : k === "übermorgen" ? 2 : (TAGE.indexOf(k) - d.getUTCDay() + 7) % 7 || 7)); return d.toISOString().slice(0, 10);
}
/** « am 28. » : der nächste 28. */
function tagImMonat(n, jetzt) { const h = berlinTag(jetzt); let [j, m] = h.split("-").map(Number); if (n < Number(h.slice(8))) { m += 1; if (m > 12) { m = 1; j += 1; } } return `${j}-${String(m).padStart(2, "0")}-${String(n).padStart(2, "0")}`; }
/** « dass wir ab neun Uhr nicht arbeiten konnten bis halb elf » → « Wir konnten ab neun Uhr nicht arbeiten bis halb elf ». */
function hauptsatz(t) {
  const ohne = t.replace(/^(?:dass|das)\s+/iu, ""), V = /\s+(hab|habe|haben|hat|hatte|hatten|bin|ist|sind|war|waren|kann|können|konnte|konnten|muss|müssen|musste|mussten|wird|werden|wurde|wurden|soll|sollen)$/iu, orte = [ohne.length]; if (ohne === t) return gross(t);
  for (const m of ohne.matchAll(/,?\s+(?:bis|seit|wegen|weil|ab|von|um)\s/giu)) orte.push(m.index);
  for (const i of orte.sort((a, b) => b - a)) { const vor = ohne.slice(0, i), v = V.exec(vor), s = v && /^(ich|wir|es|er|sie|(?:der|die|das|ein|eine|unser\p{L}*)\s+\p{L}+)\s+(.+)$/iu.exec(vor.replace(V, "")); if (s) return gross(`${s[1]} ${KLEIN(v[1]) === "hab" ? "habe" : KLEIN(v[1])} ${s[2]}${ohne.slice(i)}`); }
  return gross(ausNebensatz(`dass ${ohne}`));
}
const ABT = /^(?:Dispo\p{L}*|Einsatzleitung|Büro|Chef\p{L}*|Verwaltung|Lager|Material\p{L}*|Fuhrpark|Lohn\p{L}*|Buchhaltung|Team\p{L}*|Kollegen|Leuten|Kunden?|Geschäftsführung|Unterkunft|Sakra|Sipo|Fahrer|Truppe|Kolonne)\b/u;
/** « Bruno » → der volle Name, wenn nur einer so heißt. */
const wer = (wort, namen) => { const k = KLEIN(wort), l = namen.filter((n) => KLEIN(n) === k || KLEIN(n).split(/\s+/u).includes(k)); return l.length === 1 ? l[0] : null; };

/** Beide Profile. */
function beide(s, { drole }) {
  let m;
  //  « Schreib dem Enno mal dass ich … » : das Füllwort gehört nicht in die Nachricht
  if ((m = new RegExp(`^((?:schreib|sag|schick|gib|richte?|teil)\\p{L}*\\s+(?:bitte\\s+|mal\\s+)*(?:(?:dem|der|den|an|allen?)\\s+)?(?:\\p{L}+\\s+){0,2}?)${FUELL}+(?:bescheid\\s+)?,?\\s*(dass\\s+.{4,})$`, "iu").exec(s)) && !/\b(?:bescheid|aus|mit)\s*$/iu.test(m[1]) && !/^(?:schreib|sag|schick|gib|richte?|teil)\p{L}*\s*$/iu.test(m[1].replace(/\b(?:bitte|mal)\s+/giu, ""))) return `${m[1].trim()}, ${/^dass\s+(?:ich|wir)\s/iu.test(m[2]) && !/\b(?:allen?|leuten|team)\b/iu.test(m[1]) ? m[2].replace(/\bsein(e[nmrs]?)\b/gu, "dein$1") : m[2]}`;
  //  « Sag allen von meiner Truppe … » : der Empfänger ist mein Team
  if ((m = new RegExp(`^(?:bitte\\s+)?(?:sag|schreib|schick|gib|teil)\\p{L}*\\s+${FUELL}*(?:an\\s+)?(?:(?:allen?|jedem|den\\s+leuten|die\\s+leute)\\s+(?:von|aus|in|auf)\\s+(?:meine[rmn]|unsere[rmn]|der|dem)|meine[rmn]|unsere[rmn])\\s+${TRUPPE}(?:\\s+(?:bescheid|mit))?\\s*[,:]?\\s+(.{4,})$`, "iu").exec(s)) && !/^(?:(?:eine\s+|die\s+)?(?:nachricht|info|mail|adresse)\b|bescheid$|(?:in|auf|bei)\s+(?:der\s+|dem\s+)?\p{L})/iu.test(m[1]) && (drole || !/^\S+\s+(?:mein|unser)/iu.test(s))) return `Schreib meinem Team: ${/^dass\s/iu.test(m[1]) ? hauptsatz(m[1]) : gross(m[1])}`;
  return null;
}
/** Nur im eigenen Profil (Mitarbeiter, Sakra). */
function meins(s0, namen, jetzt) {
  const s = s0.replace(/^(\p{L}+\s+(?:(?:mal|bitte|dem|der|den|an)\s+){0,3})(\p{Ll}{3,})(?=\s)/u, (g, a, n) => (wer(n, namen) ? `${a}${gross(n)}` : g));
  let m; if ((m = new RegExp(`^(?:bitte\\s+)?(?:schreib|sag|schick)\\p{L}*\\s+${FUELL}*(?:(?:dem|der|den|an)\\s+)*(\\p{Lu}\\p{Ll}+(?:\\s+(?!Bescheid)\\p{Lu}[\\p{L}-]+)?)(?:\\s+[Bb]escheid)?\\s*,?\\s+${FUELL}*(dass\\s+(?:ich|wir|es|der|die|das)\\s+.{3,})$`, "u").exec(s.replace(/^\p{Lu}/u, KLEIN))) && !ABT.test(m[1]) && wer(m[1], namen) && !/\sund\s/iu.test(m[2])) return `Schreib ${m[1]}: ${hauptsatz(/^dass\s+(?:ich|wir)\s/u.test(m[2]) ? m[2].replace(/\bsein(e[nmrs]?)\b/gu, "dein$1") : m[2])}`;
  const BUCH = "(?:bau)?tagebuch";
  //  « Hammer fehlt », « Bohrmaschine geht nicht » : ein Problem auf der Baustelle, kein Kollege und kein Brief
  if (new RegExp(`^(?:(?:der|das)\\s+)?${WERKZEUG}\\s+(?:fehlt|fehlen|weg|(?:ist|is|sind)\\s+(?:weg|nicht\\s+da|verschwunden))(?:\\s+(?:hier|uns|mir|heute))?$|^(?:(?:der|die|das|unser\\p{L}*)\\s+)?${WERKZEUG}\\s+(?:geht|gehen|funktioniert|läuft|springt|will)\\s+(?:heute\\s+)?nicht(?:\\s+(?:mehr|richtig|an))*$`, "iu").test(s)) return `Problem auf der Baustelle: ${gross(s)}`;
  //  Einen Eintrag streichen oder ändern : das geht nur im Bautagebuch selbst
  if (new RegExp(`\\b${BUCH}`, "iu").test(s) && /(?:\b|\B(?=[äöüÄÖÜ]))(?:streich|lösch|loesch|änder|korrigier|berichtig)\p{L}*\b.*\b(?:eintrag|falsch\p{L}*|raus|weg)\b|\b(?:nimm|mach)\p{L}*\b.*\b(?:raus|weg)\b|\beintrag\b.*(?:\b|\B(?=[äöüÄÖÜ]))(?:streichen|löschen|ändern|korrigieren|falsch|raus|weg)\b/iu.test(s)) return { kopf: "Einen Eintrag im Bautagebuch ändere ich nicht.", mehr: ["Du änderst ihn selbst im Bautagebuch. Geht das nicht mehr, hilft das Büro."], frage: "Was soll ich tun?", chips: [chip("Bautagebuch öffnen", "Öffne das Bautagebuch"), chip("Büro Bescheid geben", `Mein Anliegen: ${gross(s)}`)] };
  //  « schreib ins Tagebuch dass wir … » : der Text kommt mit
  if ((m = new RegExp(`^(?:bitte\\s+)?(?:schreib|trag|notier|halt|setz|pack)\\p{L}*\\s+${FUELL}*(?:(?:ins|in\\s+das|in|im)\\s+)${BUCH}\\s+${FUELL}*(?:(?:ein|rein|fest|auf)\\s*)?[,:]?\\s*(dass\\s+.{6,})$`, "iu").exec(s))) return `Schreib ins Bautagebuch: ${hauptsatz(m[1])}`;
  if ((m = new RegExp(`^(?:bitte\\s+)?(?:schreib|trag|notier|halt)\\p{L}*\\s+${FUELL}*(.{8,}?)\\s+(?:ins|in\\s+das|im)\\s+${BUCH}(?:\\s+(?:ein|rein|fest))?$`, "iu").exec(s)) && !/^(?:das|es|was|alles|den\s+text)$/iu.test(m[1])) return `Schreib ins Bautagebuch: ${/^dass\s/iu.test(m[1]) ? hauptsatz(m[1].replace(/,$/u, "")) : gross(m[1])}`;
  if ((m = new RegExp(`^(?:bitte\\s+)?(?!(?:mach|setz|pack|schreib|trag|notier|halt|zeig|öffne|wo|wer|was|wann|wie|kann|muss|ich)\\b)(.{8,}?)[,]?\\s+(?:(?:das\\s+)?(?:kommt|muss|soll)\\s+)?(?:ins|in\\s+das|fürs?(?:\\s+das)?)\\s+${BUCH}(?:\\s+(?:bitte|eintragen|schreiben|rein|notieren))*$`, "iu").exec(s)) && !/\b(?:nicht|kein\p{L}*|hab\s+ich)\b.*\b(?:geschrieben|eingetragen)\b/iu.test(s)) return `Schreib ins Bautagebuch: ${gross(m[1].replace(/[,\s]+bitte$/iu, ""))}`;
  //  « hab vollgetankt, zweiundachtzig Euro vierzig, wohin mit dem Zettel » : der Beleg kommt auf die Karte, das Foto fragt sie selbst
  if (/\b(?:voll)?getankt\b/iu.test(s) && /\b(?:zettel|beleg|bon|quittung|kassenzettel|rechnung)\b/iu.test(s) && !/\b(?:nicht|verloren|falsch|schon|ohne|weg|zweimal|hat|haben|gib|gestern\s+geschickt)\b/iu.test(s)) { const x = /(\p{L}+|\d{1,4})(?:[.,](\d{1,2}))?\s*(?:€|euro)(?:\s*(?:und\s+)?(\p{L}+|\d{1,2})(?![\p{L}\d]))?/iu.exec(s) || /getankt\s+(?:für\s+)?(\d{1,3})[.,](\d{2})(?!\d)/iu.exec(s), e = x && wert(x[1]), c = x && (x[2] ? Number(x[2].padEnd(2, "0")) : x[3] ? wert(x[3]) : null); return `Lade meinen Tankbeleg hoch${e ? `: ${euroGesagt(`${e},${String(c && c < 100 ? c : 0).padStart(2, "0")}`)}` : ""}`; }
  //  « jeden Freitag um zwei einen Wecker » : Wily erinnert einmal, nicht jede Woche
  if ((m = new RegExp(`\\b(?:jede[nrs]?|immer)\\s+(?:am\\s+)?(tag|morgen|abend|woche|${TAGE.join("|")}|${TAGE.map((x) => `${x}s`).join("|")})\\b`, "iu").exec(s)) && /\b(?:weck\p{L}*|erinner\p{L}*|alarm|klingel\p{L}*)\b/iu.test(s) && !/\b(?:schicht\p{L}*|baustelle\p{L}*|nächsten\s+tag|plan)\b/iu.test(s)) {
    const w = KLEIN(m[1]).replace(/s$/u, ""), z = new RegExp(`\\bum\\s+(halb\\s+)?${STD}(?:\\s*uhr)?(?![\\p{L}\\d])`, "iu").exec(s), [h0, min] = z ? uhr(z[2]).split(":") : [], frueh = /\b(?:früh|morgens|morgen)\b/iu.test(s) || w === "morgen", h = z ? Number(h0) - (z[1] ? 1 : 0) : 0, h1 = z && h >= 1 && h <= 5 && !frueh && !/^\d/u.test(z[2]) ? h + 12 : h, iso = amTag(TAGE.includes(w) ? w : "morgen", jetzt);
    const was = gross((/\b(?:für|an|wegen)\s+(?:(?:die|den|das|meine[nr]?)\s+)?(.{3,60}?)(?=\s+(?:sonst|weil|damit)\b|[,.]|$)/iu.exec(s.replace(z ? z[0] : /(?!)/u, " ")) || [])[1] || "");
    return { kopf: "Ich erinnere dich einmal, nicht jede Woche.", mehr: ["Danach sagst du es mir wieder."], ...(z ? { frage: "Soll ich das nächste Mal erinnern?", chips: [chip(`Ja, am ${anzeigeTag(iso)}`, `Erinnere mich am ${anzeigeTag(iso)} um ${String(h1).padStart(2, "0")}:${z[1] ? "30" : min || "00"} Uhr${was ? `: ${was}` : ""}`)] } : { frage: "Um wie viel Uhr?", chips: [chip("06:00 Uhr", `Erinnere mich am ${anzeigeTag(iso)} um 06:00 Uhr${was ? `: ${was}` : ""}`), chip("18:00 Uhr", `Erinnere mich am ${anzeigeTag(iso)} um 18:00 Uhr${was ? `: ${was}` : ""}`)] }) };
  }
  //  « wer hat am 28. die Aufsicht, bin ich das oder Enno » : der Sakra dieses Tages
  if ((m = new RegExp(`^wer\\s+(?:hat|macht|ist)\\s+(?:denn\\s+|eigentlich\\s+)*(?:am\\s+)?(${TAG}|\\d{1,2}\\.?)?\\s*(?:denn\\s+)?(?:die\\s+)?(?:aufsicht|sicherungsaufsicht|sakra)\\b`, "iu").exec(s))) { const w = m[1] || "heute", d = /^\d{1,2}\.?$/u.test(w) ? tagImMonat(Number(w.replace(".", "")), jetzt) : amTag(w, jetzt); return `Bin ich am ${anzeigeTag(d)} Sakra?`; }
  //  « trag für mich und die zwei anderen … » : jeder meldet seine eigene Zeit
  if ((m = new RegExp(`\\b(?:für\\s+)?(?:mich|mir|ich)\\s+und\\s+(?:für\\s+)?((?:(?:die|den|der|meine[nr]?)\\s+)?(?:(?:zwei|drei|vier|fünf|\\d)\\s+)?(?:ander[enr]*|kollegen?|jungs|leute|rest|team|truppe)|(?:den\\s+|die\\s+)?\\p{L}{3,})\\b`, "iu").exec(s)) && /\b(?:trag|schreib|meld|notier|mach)\p{L}*\b/iu.test(s)) {
    const z = new RegExp(`(?:^|\\s)(?:von\\s+)?${STD}(?:\\s*uhr)?\\s*(?:bis|-|–)\\s*${STD}(?:\\s*uhr)?(?![\\p{L}\\d])`, "iu").exec(s), p = /\bohne\s+pause\b/iu.test(s) ? 0 : /\bpause\b/iu.test(s) ? (/\b(?:halbe|halbstündige|dreißig|30)\b/iu.test(s) ? 30 : /\b(?:dreiviertel|45|fünfundvierzig)\b/iu.test(s) ? 45 : /\b(?:ganze|eine\s+stunde|60)\b/iu.test(s) ? 60 : /\b(?:viertelstunde|15)\b/iu.test(s) ? 15 : null) : null;
    if (z) { const tag = (/\b(heute|gestern|vorgestern)\b/iu.exec(s) || [])[1] || "heute", von = uhr(z[1]), bis = uhr(z[2]); return { kopf: "Ich melde nur deine eigene Zeit.", mehr: [`${/^(?:den|der|die)\s+\p{Lu}/u.test(m[1]) && !/^(?:den|der|die)\s+(?:Ander|Kolleg|Jungs|Leute|Rest|Team|Truppe)/u.test(m[1]) ? m[1].replace(/^\S+\s+/u, "") : gross(m[1].replace(/^(?:den|meinen|meiner|der)\s+/iu, "die "))}: Jeder meldet seine Zeit selbst in seiner App.`], frage: "Was soll ich tun?", chips: [chip("Meine Zeit melden", `Melde meine Ist-Zeiten ${KLEIN(tag)} von ${von} bis ${bis} Uhr${p == null ? "" : p ? ` mit ${p} Minuten Pause` : " ohne Pause"}`), chip("Team erinnern", `Schreib meinem Team: Bitte meldet eure Ist-Zeiten für ${KLEIN(tag)}`)] }; }
  }
  //  « Handschuhe alle, Akku von der Lampe auch bald » : zwei Dinge, eine Bitte
  const teile = s.replace(/[\s,]+(?:was\s+(?:machen|tun|jetzt)|was\s+soll\s+ich\s+(?:machen|tun)|bitte)\s*\??$/iu, "").split(/\s*[,;]\s*|\s+und\s+/u).filter(Boolean);
  if (!/^[^:]{3,40}:\s/u.test(s) && teile.length > 1 && teile.length < 5 && teile.every((t) => /^(?:(?:der|die|das|den|mein\p{L}*|unser\p{L}*|auch)\s+)*\p{L}{3,}.*\b(?:alle|leer|aus|verbraucht|durch|kaputt|weg|fertig)$/iu.test(t) && t.split(/\s+/u).length < 9) && /(?:\b|\B(?=[äöüÄÖÜ]))(?:handschuh\p{L}*|akku\p{L}*|batterie\p{L}*|helm|weste|jacke|schuhe|brille|lampe\p{L}*|gehörschutz|stöpsel|maske\p{L}*|farbe|spray|diesel|öl|kabelbinder|schrauben?)\b/iu.test(s)) return `Mein Anliegen: ${gross(teile.join(", "))}`;
  return null;
}
/** Der Teamleiter. */
function leiter(s, { namen, jetzt }) {
  let m; const heute = berlinTag(jetzt), bis = (w) => anzeigeTag(w ? amTag(w, jetzt) : heute), brief = (n, was, w, zeit = "") => `Schick ${n} eine Nachricht: ${w ? `Deine Aufgabe bis ${bis(w)}${zeit ? `, ${gross(KLEIN(zeit))}` : ""}` : "Deine Aufgabe für heute"}: ${gross(was.trim())}`, an = (n, was, w) => `Weise ${n} eine Aufgabe zu: ${gross(was.trim().replace(/^(?:bitte|mal)\s+/iu, ""))}, bis ${bis(w)}`;
  //  « … ich schick es dann nachher » : das tut er selbst, es ist keine Nachricht
  const selbst = /^(.{8,}?)[,\s]+(?:und\s+)?ich\s+(?:schick|send|geb|mach|leit)\p{L}*(?:['’\s]+(?:e?s|n|ihn|sie|das|den|die))?\s+(?:dann|nachher|später|selbst|selber|weiter|raus|rum|ab)(?:\s+(?:dann|nachher|später|selbst|selber|weiter|raus|rum|ab))*$/iu.exec(s); if (selbst) return leiter(selbst[1], { namen, jetzt }) || selbst[1];
  if (/^(?:mach|schaff|stell|arbeit|bau|schreib)\p{L}*\s+(?:mir\s+|uns\s+|mal\s+|bitte\s+)*(?:den|der|de|einen|unseren)?\s*wochenbericht\b(?:\s+(?:mal\s+)?(?:zusammen|fertig|klar|bereit))?$/iu.test(s)) return { kopf: "Einen Wochenbericht schreibe ich nicht von selbst.", mehr: ["Ich zeige dir, was in der Woche im Plan steht und was an Stunden gemeldet ist."], frage: "Was brauchst du?", chips: [chip("Stunden meines Teams", "Wie viele Stunden hat mein Team diese Woche gearbeitet?"), chip("Wochenplan", "Wo arbeitet mein Team diese Woche?"), chip("Leistungsnachweise", "Welche Leistungsnachweise fehlen?")] };
  //  « Enno macht Material, Cleo macht Auto waschen, alles bis Montag » : jedem seine Aufgabe
  { const kopf = /^(?:teile?\s+(?:das\s+|die\s+arbeit\s+|die\s+aufgaben\s+)?auf|aufteilen|verteile?(?:\s+die\s+aufgaben)?|aufgaben(?:\s+verteilen)?)\s*[:,]\s*/iu, frist = new RegExp(`[,\\s]+(?:und\\s+)?(?:(?:alles|beides|das)\\s+)?bis\\s+(?:zum\\s+)?(${TAG})$`, "iu"), ende = frist.exec(s), l = s.replace(kopf, "").replace(ende && kopf.test(s) || (ende && /\b(?:alles|beides)\s+bis\b/iu.test(ende[0])) ? frist : /(?!)/u, "").split(/\s*[,;]\s*|\s+und\s+(?=\p{Lu}\p{Ll}+\s+(?:macht|soll|übernimmt|nimmt|kümmert)\b)/u);
    const x = l.map((t) => /^(?:der\s+|die\s+)?(\p{L}+)\s+(?:macht|soll|übernimmt|nimmt|kümmert\s+sich\s+um)\s+(.{3,})$/iu.exec(t)).map((t) => t && { n: wer(t[1], namen), was: /\skümmert\s/iu.test(t[0]) ? `um ${t[2]} kümmern` : /^\S+\s+\S+\s+macht|^\S+\s+macht/iu.test(t[0]) && /\b(?:sauber|fertig|leer|voll|klar|weg|zu)$/iu.test(t[2]) ? `${t[2]} machen` : t[2] });
    if (x.length > 1 && x.length < 5 && x.every((t) => t && t.n)) return x.map((t) => brief(t.n, t.was, ende && ende[1])).join(". Dann schick").replace(/schickSchick/gu, "schick"); }
  //  « Der Bruno soll bis morgen Mittag die Lampen zählen, gib ihm das mal »
  if ((m = new RegExp(`^(?:der\\s+|die\\s+)?(\\p{L}+)\\s+(?:soll|muss|müsste|sollte)\\s+(?:bitte\\s+|mal\\s+)*(?:bis\\s+(?:zum\\s+)?(${TAG})(\\s+(?:mittag|früh|abend|nachmittag|vormittag))?\\s+)?(.{5,}?)(?:\\s+bis\\s+(?:zum\\s+)?(${TAG})(\\s+(?:mittag|früh|abend|nachmittag|vormittag))?)?[,.]\\s*(?:bitte\\s+)?(?:gib|sag|schreib|weis|trag|leg)\\p{L}*\\s+(?:das\\s+)?(?:ihm|ihr|es|das)\\b[^,.]*$`, "iu").exec(s))) { const n = /\b(?:schein|krankmeldung|krankenschein|attest|bescheinigung|stunden|ist-?zeiten|zeiten|leistungsnachweis|nachweis|vertrag)\b/iu.test(m[4]) ? null : wer(m[1], namen), zeit = (m[3] || m[6] || "").trim(); if (n) return brief(n, m[4], m[2] || m[5], zeit); }
  //  « de Urlaub vum Falk, is der genehmigt oder hängt der bei mir » : eine Frage, keine Genehmigung
  if ((m = /\b[Uu]rlaub\p{L}*\s+(?:von|vom|der|des|für)\s+(?:der\s+|dem\s+|den\s+)?(\p{Lu}\p{Ll}+)\b(?!\s+\p{Lu}\p{Ll}).*\b(?:genehmigt|durch|bewilligt|freigegeben|offen|hängt|liegt)\b/u.exec(s)) && /\boder\b|\?|^(?:ist|is|hast|weißt|guck|schau)\b/iu.test(s) && !/^genehmig/iu.test(s)) return `Ist der Urlaub von ${wer(m[1], namen) || m[1]} genehmigt?`;
  //  Ein Ersatzauto holt der Fuhrpark, ein Zimmer die Unterkunft
  if (!/^(?:wo|wer|wann|wie|was|welche\p{L}*|gibt|haben|ist|hat)\b|\?$/iu.test(s) && !/:\s|\b(?:keiner|niemand)\s+mehr\b|\b(?:ist|steht)\s+(?:schon\s+)?(?:da|bereit)\b/iu.test(s)) {
    if (/\b(?:ersatz|leih|miet)(?:auto|wagen|bus|fahrzeug|kombi|sprinter)\b/iu.test(s) && /\b(?:brauch\p{L}*|kaputt|steht|defekt|liegen\p{L}*|streikt|benötig\p{L}*|her)\b/iu.test(s)) return an("dem Fuhrpark", s, null);
    if (/(?:\b|\B(?=[äöüÄÖÜ]))(?:zimmer|schlafplatz|unterkunft|bett|übernachtung)\b/iu.test(s) && /(?:\b|\B(?=[äöüÄÖÜ]))(?:schläft|schlafen|übernachte\p{L}*|pennt)\b.*\b(?:auto|wagen|bus|kombi|halle|container|baustelle|straße)\b/iu.test(s)) return an("der Unterkunft", s, null);
  }
  return null;
}
export function ganzeSache(roh, { drole = null, namen = [], jetzt = new Date() } = {}) {
  const s = String(roh || "").replace(/\s+/gu, " ").trim().replace(/[.!]+$/u, ""); if (s.length < 8 || s.length > 260 || ZWEITER.test(s)) return null;
  return drole ? beide(s, { drole }) || (drole === "teamleiter" ? leiter(s, { namen, jetzt }) : null) : meins(s, namen, jetzt) || beide(s, { drole });
}
