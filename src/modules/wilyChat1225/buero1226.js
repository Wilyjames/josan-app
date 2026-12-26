// 26.12.2026 · « WILY DAMIT BEAUFTRAGEN » IM BÜRO (ZWILLING-SMART-4 ; clé team:wily_aus_chat_1225) — was eine Kollegin im Büro schreibt oder diktiert, bevor der Satz zu Wily geht. PUR.
//  Gehört in der App mit dreißig Sätzen (scripts/wily-chat-1225/dreissig-buero2.json). Nur ganze, eindeutige Sätze ; alles andere bleibt, wie es geschrieben wurde, und Wily fragt selbst.
import { zahlWert } from "../assistent/voll1224/maFrage1225.js"; import { entfuellt } from "./gesagt.js";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), L = (x) => (Array.isArray(x) ? x : []), gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const wort = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), VOR = "(^|[^\\p{L}\\d])", RAND = "(?=$|[^\\p{L}\\d])";
const TAGNAME = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag", DATUM = "\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?", WANN = `(?:(?:am\\s+)?(?:${TAGNAME}|${DATUM})|heute|übermorgen|morgen)`, SCHILD = "\\p{Lu}{1,3}-\\p{Lu}{1,2}\\s?\\d{1,4}";
const ORD = "ersten|zweiten|dritten|vierten|fünften|sechsten|siebten|achten|neunten|zehnten|elften|zwölften", TAGWORT = "\\p{L}*(?:ersten|zweiten|dritten|vierten|fünften|sechsten|siebten|achten|neunten|zehnten|elften|zwölften|zehnten|zwanzigsten|dreißigsten|dreissigsten)";
/** « enno sandmark », « testdorf bü », « bus fünf », « bis zum dreißigsten zwölften » : so kommt es aus dem Diktat. Namen und Orte, wie sie eingetragen sind, die Zahl als Zahl. */
export function geschrieben(satz, W = {}) {
  let s = txt(satz); for (const n of [...L(W.personen), ...L(W.baustellen)].map(txt).filter((n) => n.length > 4 && n.includes(" ")).sort((a, b) => b.length - a.length)) s = s.replace(new RegExp(`${VOR}${wort(n)}${RAND}`, "giu"), (_, v) => `${v}${n}`);
  s = s.replace(new RegExp(`(^|\\s)(${TAGWORT})\\s+(${ORD})(?![\\p{L}])`, "giu"), (g, v, a, m) => { const t = zahlWert(a), n = zahlWert(m); return t && t <= 31 && n && n <= 12 ? `${v}${t}.${n}.` : g; });
  s = s.replace(/(^|\s)(bus|kombi|kastenwagen|kleinwagen|transporter|sprinter)\s+(\p{L}{3,}|\d{1,2})(?![\p{L}\d])/giu, (g, v, a, z) => { const n = /^\d/u.test(z) ? z : zahlWert(z); return n ? `${v}${gross(a.toLowerCase())} ${n}` : g; });
  return s.replace(new RegExp(`(^|\\s)(${TAGNAME})(?![\\p{L}])`, "gu"), (_, v, t) => `${v}${gross(t)}`);
}
const VERB = "ist|sind|hat|haben|kann|können|fehlt|fehlen|kommt|kommen|fährt|fahren|arbeitet|arbeiten|braucht|brauchen|gibt|war|steht|passt|reicht";
/** « ob die Baustelle X am Montag voll besetzt ist » → « Ist die Baustelle X am Montag voll besetzt? » ; « wie sieht es aus mit dem Bus 5, ist der wieder da » → « Ist der Bus 5 wieder da? ». */
function gefragt(s) {
  let m = new RegExp(`^ob\\s+([^.!?;:]+?)\\s+(${VERB})\\s*[?.!]*$`, "iu").exec(s); if (m && !/,/u.test(m[1])) return `${gross(m[2].toLowerCase())} ${m[1]}?`;
  m = new RegExp(`^(?:und\\s+)?(?:wie\\s+(?:sieht|schaut)\\s+(?:es|das)\\s+(?:(?:denn|eigentlich|jetzt)\\s+)*(?:aus\\s+)?mit|was\\s+(?:ist|macht)\\s+(?:(?:denn|eigentlich|jetzt)\\s+)*(?:mit)?)\\s+(dem|der|den|das|die)\\s+(.+?)(?:\\s+aus)?[\\s,?]+(${VERB})\\s+(?:der|die|das|er|sie|es)\\s+(.+?)[\\s?.!]*$`, "iu").exec(s);
  return m && m[2].split(" ").length < 5 ? `${gross(m[3].toLowerCase())} ${{ dem: "der", den: "der" }[m[1].toLowerCase()] || (m[1].toLowerCase() === "der" ? "die" : m[1].toLowerCase())} ${m[2]} ${m[4]}?` : s;
}
/** Was vor dem Namen des Absenders geschieht : das Füllwort, die Schreibweise, die Frage. */
export const gelesen = (satz, W) => { let s = geschrieben(satz, W || {}), vor; do { vor = s; s = gefragt(entfuellt(s)); } while (s !== vor); return s; };

/** Der Schlusspunkt geht weg, der Punkt eines Datums (« bis zum 30.12. ») bleibt. */
export const ohnePunkt = (s) => { const t = txt(s).replace(/\s*[!?]+$/u, ""); return /\d{1,2}\.\d{1,2}\.$/u.test(t) ? t : t.replace(/\s*\.+$/u, ""); };
const einer = (t, namen) => { const l = L(namen).filter((n) => new RegExp(`${VOR}${wort(txt(n))}${RAND}`, "iu").test(t)); return l.length === 1 ? txt(l[0]) : null; };
const EINTRAG = /[\s,.;:–-]+(?:(?:kann|könnte|mag)\s+(?:das|es)\s+(?:(?:bitte|mal)\s+)*(?:wer|jemand|einer)\s+(?:(?:bitte|mal)\s+)*(?:eintragen|aufnehmen|erfassen|melden)|(?:trägt|nimmt|erfasst)\s+(?:das|es)\s+(?:(?:bitte|mal)\s+)*(?:wer|jemand|einer)(?:\s+(?:bitte|mal))?(?:\s+(?:ein|auf))?|(?:bitte\s+)(?:eintragen|aufnehmen|erfassen))\s*[?.!]*$/iu;
const SCHADEN = /gerissen|kaputt|defekt|gebrochen|verbeult|beule|delle|kratzer|schaden|zerbrochen|gesprungen|undicht|platt|abgebrochen|zerkratzt|steinschlag|leuchtet/iu;
/** Wie man im Büro bittet, zweiter Teil (der erste : alsAuftrag, satz.js). null : keiner dieser Sätze. */
export function bueroAuftrag(satz, W) {
  const t = ohnePunkt(satz); if (!W || !t) return null; const person = einer(t, W.personen), ort = einer(t, W.baustellen); let m;
  if (person && (m = new RegExp(`(?:^|\\s)(?:fällt|fehlt)\\s+(?:(?:uns|leider|da)\\s+)*(${WANN})(?:\\s+aus)?${RAND}`, "iu").exec(t)) && /(?:such|brauch|find|organisier|gibt\s+es|kann\s|wer\s).*(?:ersatz|vertretung)|(?:ersatz|vertretung)\s.*(?:such|find|gesucht|organisier|bitte)/iu.test(t) && !/(?:^|\s)(?:kein\p{L}*|nicht|schon|bereits|gefunden|erledigt)(?=$|[\s,.])/iu.test(t) && (t.match(new RegExp(`${VOR}${WANN}${RAND}`, "giu")) || []).length === 1) return `Such einen Ersatz für ${person} ${/^\d|^\p{L}+tag$|^mittwoch$/iu.test(m[1]) ? `am ${m[1]}` : m[1]}`;
  if (person && (m = new RegExp(`(?:^|\\s)(?:eine\\s+)?Erinnerung\\s+an\\s+(?:(?:den|die)\\s+)?${wort(person)}\\s+(?:wegen|für|zu|zur)\\s+(der|die|dem|den|das|des|ihrer|seiner)?\\s*(\\p{Lu}[\\p{L}-]*(?:\\s+\\p{L}+){0,4})(?:\\s+(?:schicken|senden|schreiben))?$`, "iu").exec(t))) { const w = m[2].replace(/\s+(?:schicken|senden|schreiben)$/iu, ""); return `Erinnere ${person} an ${/(?:ung|heit|keit|schaft|tion|frist|schicht)$/iu.test(w) ? "die" : { dem: "den", des: "den" }[(m[1] || "").toLowerCase()] || "die"} ${w}`; }
  if (person && (m = new RegExp(`^(?:(?:kannst|könntest|würdest)\\s+du|(?:könnt|könntet)\\s+ihr|(?:kann|könnte)\\s+(?:bitte\\s+)?(?:jemand|wer))\\s+(?:(?:bitte|mal|kurz)\\s+)*(?:(?:dem|der|den)\\s+)?${wort(person)}\\s+(?:(?:bitte|mal|kurz)\\s+)*(?:schreiben|sagen|ausrichten|mitteilen|bescheid\\s+(?:geben|sagen))[\\s,]+dass\\s+(?:er|sie)\\s+(.+?)\\s+(?:soll|sollte|muss|möge)$`, "iu").exec(t)) && !/(?:^|\s)(?:ihr\p{L}*|sein\p{L}*|er|sie|ihm|ihn|wir|uns|ich)(?=\s|$)/iu.test(m[1])) return `Schreib ${person}: Bitte ${m[1]}`;
  if (ort && !person && (m = new RegExp(`^(?:wir\\s+)?(?:brauchen|benötigen)\\s+(?:wir\\s+)?(?:(?:in|auf|für)\\s+)${wort(ort)}\\s+(?:(?:bis\\s+(?:zum\\s+)?(${DATUM}))\\s+)?(?:(?:noch|bitte|dringend)\\s+)*(\\d{1,4})\\s+(\\p{L}{4,})(?:\\s+bis\\s+(?:zum\\s+)?(${DATUM}))?$`, "iu").exec(t)) && !/^(?:leute|mann|personen|mitarbeiter|sakras?|sipos?|stunden|tage|autos?|fahrzeuge?|betten|zimmer|kollegen|helfer|plätze|wochen)$/iu.test(m[3])) return `Lege den Bedarf für ${ort} an: ${m[2]} ${gross(m[3])}${m[1] || m[4] ? ` bis ${m[1] || m[4]}` : ""}`;
  if (person && (m = new RegExp(`^${wort(person)}\\s+(?:ist|wohnt|schläft|kommt)\\s+(ab|vom|von)\\s+(?:dem\\s+)?(${DATUM})(?:\\s+bis\\s+(?:zum\\s+)?(${DATUM}))?\\s+(im|in\\s+der|in\\s+die|ins)\\s+((?:Haus|Hotel|Pension|Unterkunft|Wohnung)\\s+\\p{Lu}[^,.;:]*?)[\\s,]+(?:bitte\\s+)?(?:buchen|eintragen|unterbringen|bucht\\s+das\\s+(?:bitte\\s+)?(?:jemand|wer))$`, "iu").exec(t))) return `Bring ${person} ${m[3] ? `vom ${m[2]} bis ${m[3]}` : `ab ${m[2]}`} ${{ ins: "im", "in die": "in der" }[m[4].toLowerCase()] || m[4]} ${m[5]} unter`;
  if (!person && !ort && (m = new RegExp(`^(?:sind|haben\\s+wir)\\s+(?:(?:für|am)\\s+)?(${TAGNAME}|${DATUM}|heute|morgen|übermorgen)\\s+(?:alle|genug)\\s+(?:autos|fahrzeuge|wagen)(?:\\s+(?:da|bereit|verfügbar|einsatzbereit|fahrbereit))?$`, "iu").exec(t))) return `Welche Fahrzeuge sind ${/^\d|tag$|^mittwoch$/iu.test(m[1]) ? `am ${m[1]}` : m[1]} frei?`;
  if ((m = /^(?:der|ein|einen)\s+aushang\s[^:]*(?:muss|soll|sollte|kommt|müsste|noch|bitte)[^:]*schwarze[ns]?\s+brett[^:]*:\s*(.+)$/iu.exec(txt(satz)))) return `Häng ans Schwarze Brett: ${m[1]}`;
  if (new RegExp(SCHILD, "u").test(t) && SCHADEN.test(t) && EINTRAG.test(t)) return t.replace(EINTRAG, "");
  return null;
}

const TERMIN = new RegExp(`^(?:hab(?:e)?\\s+ich|wann\\s+(?:hab(?:e)?\\s+ich|ist\\s+mein))(?=\\s).*(?:^|\\s)(?:termin\\p{L}*|besprechung\\p{L}*|meeting)(?!\\p{L})`, "iu");
/** « ich komme später », « ich nehme Montag Urlaub » : die Kollegin meint sich selbst. Steht sie nicht in der Liste der Mitarbeiter (das Büro hat dort keine Schichten), trägt Wily nichts ein und sagt warum ; er fragt nicht nach einer Baustelle und nimmt niemand anderen. */
const SELBST = /(?:^|\s)(?:ich|mir|mein\p{L}*)(?=\s|[,.!?]|$).*(?:später|verspät|urlaub|frei\s+(?:nehmen|haben)|krank|homeoffice|früher\s+(?:weg|gehen|los)|(?:komme?|bin)\s.*nicht|arzt)|(?:urlaub|homeoffice|frei).*(?:^|\s)ich(?=\s|[,.!?]|$)/iu;
export function vomBuero(satz, { von = "", woerter = null } = {}) {
  const s = txt(satz), name = txt(von); if (!name || !woerter || !L(woerter.personen).length || L(woerter.personen).some((p) => txt(p).toLowerCase() === name.toLowerCase())) return null;
  if (einer(s, woerter.personen)) return null; if (TERMIN.test(s)) return { titel: `${name} fragt hier nach den eigenen Terminen.`, hinweis: "Dieser Name steht nicht in der Liste der Mitarbeiter. Darum findet Wily dazu nichts." };
  if (!SELBST.test(s)) return null;
  return { titel: `${name} schreibt hier von sich.`, hinweis: "Dieser Name steht nicht in der Liste der Mitarbeiter. Darum trägt Wily dafür nichts ein." };
}
