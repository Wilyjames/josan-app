// 26.12.2026 · « WILY DAMIT BEAUFTRAGEN » IM FADEN EINES MITARBEITERS, IM BÜRO (ZWILLING-SMART-4 ; clé team:wily_aus_chat_1225) — was er dem Büro unter vier Augen schreibt, wird der Satz, den das Büro zu Wily sagen würde. PUR.
//  « Ich bin krank und kann am Montag nicht kommen » (Enno) → « Enno Sandmark ist am 28.12.2026 krank ». Gehört in der App mit dreißig Sätzen (scripts/wily-chat-1225/dreissig-direkt.json).
//  Nur ganze, eindeutige Sätze ; alles andere : null, dann gilt der allgemeine Weg (satz.js). Es bleibt ein Entwurf : nichts geschieht ohne das Ja des Büros.
import { anzeigeTag, dayDate, isoDay } from "../../lib/dates.js"; import { niemandVorOrt, weekEinsaetze } from "../../lib/woche.js";
import { tagVon } from "./fuerMich.js"; import { ihrSatz } from "./gesagt.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), L = (x) => (Array.isArray(x) ? x : []), klein = (x) => txt(x).toLowerCase(), wort = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), R = (s) => new RegExp(s, "iu");
const DATUM = "\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2}(?!\\d))?", WT = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag", TAG = `(?:heute|übermorgen|morgen|(?:am\\s+)?(?:${WT}|${DATUM}))`, FUELL = "(?:(?:bitte|leider|gern|gerne|auch|noch|mal|schon|vielleicht|eventuell|spontan|kurz|eigentlich|da|dann)\\s+)*";
const SCHILD = "\\p{Lu}{1,3}-\\p{Lu}{1,2}\\s?\\d{1,4}", WAGEN = "(?:auto|fahrzeug|wagen|bus|transporter)";

/** Wo die Person an diesem Tag eingeplant ist, jede Baustelle einmal ; null : diese Woche ist nicht gelesen. */
export function orteVon(welt, name, iso) {
  const w = L(((welt || {}).data || {}).weeks).find((x) => x && Array.from({ length: 7 }, (_, t) => isoDay(dayDate(x.monday, t))).includes(iso)); if (!w || !name || !iso) return null;
  return [...new Set(weekEinsaetze(w).filter((e) => e && isoDay(dayDate(w.monday, e.tag)) === iso && klein(e.name) === klein(name) && !niemandVorOrt(e.status)).map((e) => txt(e.baustelle)).filter(Boolean))];
}
/** @returns { satz } | { wahl, titel, hinweis } | null */
export function vomMitarbeiter(nachricht, { name = "", woerter = null, orte = () => null, jetzt = new Date() } = {}) {
  const n = txt(name), W = woerter || {}, t = txt(nachricht).replace(/\s*[?!]+$/u, "").replace(/(\D)\s*\.+$/u, "$1"); if (!n || !t || t.length > 220) return null; let m;
  const am = (x) => { const d = x ? tagVon(x, jetzt) : null; return d ? anzeigeTag(d) : null; }, tage = [...t.matchAll(new RegExp(`(?:^|[\\s,])(${TAG})(?=$|[\\s,.;:])`, "giu"))].map((x) => x[1]), einTag = tage.length === 1 && !R(`(?:^|\\s)(?:bis|ab|seit|vom?|nach|vor)\\s+(?:zum\\s+)?${wort(tage[0])}`).test(t) ? am(tage[0]) : null;
  const zeit = (m = R(`(?:^|\\s)vo[mn]\\s+(${DATUM}|${WT})\\s*(?:bis|-|–)\\s*(?:zum\\s+|einschließlich\\s+)?(${DATUM}|${WT})(?=$|[\\s,.;:])`).exec(t)) && tage.length === 2 ? { von: am(m[1]), bis: am(m[2]) } : einTag ? { von: einTag, bis: einTag } : null, frist = zeit && zeit.von && zeit.bis ? zeit : null;
  const andere = L(W.personen).map(txt).filter((p) => p && klein(p) !== klein(n) && R(`(?:^|[^\\p{L}])${wort(p)}(?=$|[^\\p{L}])`).test(t)), anderer = andere.length === 1 ? andere[0] : null, nein = /(?:^|\s)(?:nicht\s+mehr|wieder\s+(?:gesund|da|fit)|kein\p{L}*|war)(?=\s|$)/iu.test(t);

  if (einTag && !anderer && !nein && R("(?:^|\\s)(?:tochter|sohn|kind|kinder|kleine[rn]?|frau|mann|mutter|vater|oma|opa)\\s(?:.*\\s)?(?:krank|fieber|krankenhaus)(?=$|[\\s,.])").test(t) && R("(?:zu\\s?hause|daheim|nicht\\s+(?:kommen|arbeiten)|frei|ausfallen|betreuen|aufpassen)(?=$|[\\s,.])").test(t)) return { satz: `${n} kann am ${einTag} nicht arbeiten` };   // krank ist das Kind, nicht er : keine Krankmeldung auf seinen Namen
  if (R(`(?:^|[\\s,])(?:ich\\s+bin|bin\\s+ich|bin)\\s+(?:${FUELL}(?:${TAG}\\s+)?)krank(?:geschrieben)?(?=$|[\\s,.])`).test(t) && !nein && !anderer && frist && !/\?\s*$/u.test(txt(nachricht)) && !/(?:^|\s)(?:geworden|gewesen|gemeldet|seit|letzte\p{L}*|vorige\p{L}*)(?=$|[\s,.])/iu.test(t)) return { satz: frist.von === frist.bis ? `${n} ist am ${frist.von} krank` : `${n} ist vom ${frist.von} bis ${frist.bis} krank` };
  if (R("(?:^|\\s)(?:beim|zum)\\s+(?:\\p{L}*arzt|doktor)(?=$|[\\s,.])|(?:^|\\s)arzttermin(?=$|[\\s,.])").test(t) && R("(?:^|\\s)ich(?=\\s)").test(t) && !anderer && !nein && einTag && !/\d\s*(?:uhr|:\d\d)|später|früher|nach\s+der|abend|nachmittag|vormittag|danach|vorher/iu.test(t)) return { satz: `${n} kann am ${einTag} nicht arbeiten` };   // warum, bleibt zwischen ihm und dem Büro
  if (R("^(?:(?:kann|könnte|darf|dürfte)\\s+ich|ich\\s+(?:möchte|will|würde|hätte|brauche|bräuchte))\\s(?:.*\\s)?urlaub(?:\\s+(?:haben|nehmen|machen|bekommen|kriegen|beantragen))?$").test(t) && frist && !anderer) return { satz: `${n} möchte vom ${frist.von} bis ${frist.bis} Urlaub` };
  if (anderer && einTag && !R(`(?:^|\\s)(?:${WAGEN}|fahrzeuge|autos|zimmer|bett)(?=\\s|$)`).test(t) && R(`^(?:ich\\s+(?:möchte|will|würde|wollte|muss)|(?:kann|könnte|darf)\\s+ich|können)\\s(?:.*\\s)?mit\\s+(?:de[mr]\\s+)?${wort(anderer)}(?:\\s.*)?\\s(?:die\\s+schicht\\s+)?tauschen$`).test(t)) return { satz: `Tausche die Schichten von ${n} und ${anderer} am ${einTag}` };
  if (anderer && (m = R(`^(?:(?:kannst|könntest|würdest)\\s+du\\s+${FUELL}(?:(?:dem|der)\\s+)?${wort(anderer)}\\s+${FUELL}(?:schreiben|sagen|ausrichten|mitteilen|bescheid\\s+(?:geben|sagen))|(?:sag|schreib|gib)\\s+${FUELL}(?:(?:dem|der)\\s+)?${wort(anderer)}(?:\\s+${FUELL}bescheid)?)[\\s,]+dass\\s+(.+)$`).exec(t))) { const s = ihrSatz(m[1], n, W.beugen || (() => null)); return s ? { satz: `Schreib ${anderer}: ${s}` } : null; }
  if (einTag && !anderer && R(`^ich\\s+(?:kann|könnte|würde)\\s+${FUELL}${TAG}\\s+${FUELL}(?:arbeiten|einspringen|aushelfen|kommen)(?:[\\s,]+(?:falls|wenn)\\s.*)?$`).test(t)) return { titel: `${n} kann am ${einTag} arbeiten.`, hinweis: "Eingeplant ist damit noch nichts. Das entscheidest du.", wahl: [{ text: "Offene Plätze ansehen", satz: `Welche Posten sind am ${einTag} noch offen?` }, { text: "Einplanen", satz: `Plane ${n} am ${einTag} ein` }] };
  if ((m = R(`^ich\\s+(?:ziehe|gehe|komme|schlafe|wohne|bin)\\s+(?:am|ab|vom|von)?\\s*(${DATUM}|${WT})\\s+(?:bis\\s+(?:zum\\s+)?(${DATUM}|${WT})\\s+)?(?:ins|im|in\\s+das|in\\s+die|in\\s+der)\\s+((?:Haus|Hotel|Pension|Unterkunft|Wohnung)\\s+\\p{L}[^,.;:]*?)(?:[\\s,]+bis\\s+(?:zum\\s+)?(${DATUM}|${WT}))?$`).exec(t.replace(/(\d{1,2}\.\d{1,2})$/u, "$1.")))) { const von = am(m[1]), bis = am(m[2] || m[4]), haus = m[3]; if (von && (bis || !(m[2] || m[4]))) return { satz: `Bring ${n} ${bis ? `vom ${von} bis ${bis}` : `ab ${von}`} ${/^(?:Haus|Hotel)\s/iu.test(haus) ? "im" : "in der"} ${haus} unter` }; }
  if (einTag && !anderer && (m = new RegExp(`(?:^|\\s)(${SCHILD})(?=$|[\\s,?])`, "u").exec(t)) && (R(`^ich\\s+(?:brauche|bräuchte)\\s.*(?:^|\\s)ein(?:en)?\\s+${WAGEN}[\\s,]+(?:geht|ist|kann\\s+ich|passt)\\s`).test(t) || R(`^(?:kann|könnte|darf)\\s+ich\\s.*\\s(?:haben|nehmen|bekommen|kriegen)$`).test(t))) return { satz: `Gib ${n} vom ${einTag} bis ${einTag} den ${m[1]}` };
  if (einTag && !anderer && R("^wer\\s+(?:ist|sind|arbeitet|kommt|steht)\\s.*(?:^|\\s)(?:mit|bei)\\s+mir(?=\\s|$)").test(t)) return { satz: `Mit wem arbeitet ${n} am ${einTag}?` };
  const fragt = R("^(?:w\\p{L}+|kannst|könntest|hast|schick\\p{L}*|gib|sag|ich\\s+brauche|ich\\s+bräuchte)\\s").test(t), an = /(?:^|\s)adresse(?=$|\s)/iu.test(t) && !/unterkunft|hotel|haus|meine|kunde|büro|neue/iu.test(t) ? "Wie ist die Adresse von" : /(?:^|\s)(?:ansprechpartner|bauleiter)\p{L}*(?=$|\s)/iu.test(t) ? "Wer ist der Ansprechpartner in" : null;
  if (an && fragt && einTag && !anderer && !L(W.baustellen).some((b) => klein(t).includes(klein(b)))) { const o = orte(n, tagVon(tage[0], jetzt)); if (Array.isArray(o)) return o.length === 1 ? { satz: `${an} ${o[0]}?` } : o.length ? null : { satz: `Hat ${n} am ${einTag} eine Schicht?` }; }   // erst wissen, wo er ist ; zwei Baustellen am selben Tag : Wily rät nicht
  if (!tage.length && !anderer && (m = R(`^(?:(?:uns|hier|mir)\\s+(?:fehlt|fehlen)|wir\\s+brauchen)\\s+${FUELL}(\\d{1,4}\\s+\\p{L}[\\p{L}-]*)\\s+(?:in|auf|bei|für)\\s+(.+)$`).exec(t)) && !/\s(?:leute|mann|personen|mitarbeiter|sakras?|büps?|s[ai]|sipos?|stunden|minuten|tage|autos?|fahrzeuge?|betten|euro)$/iu.test(m[1])) { const ort = L(W.baustellen).find((b) => klein(b) === klein(m[2])); if (ort) return { satz: `Weise der Materialwirtschaft eine Aufgabe zu: ${m[1]} ${/^1\s/u.test(m[1]) ? "fehlt" : "fehlen"} in ${ort}` }; }   // mit einem Tag ist es ein Bedarf (bedarf1226.js)
  return null;
}

/** Im Chat einer Baustelle ist « hier », « bei uns », « die Baustelle » diese eine. Sätze, die sie nicht nennen und ohne sie nichts heißen, bekommen ihren Namen ; nennt der Satz eine Baustelle, bleibt er. */
export function hier(nachricht, { baustelle = "", woerter = null } = {}) {
  const s = txt(nachricht), t = s.replace(/\s*[?.!]+$/u, ""), o = txt(baustelle), B = L((woerter || {}).baustellen).map(txt); if (!o || !B.includes(o) || B.some((b) => klein(s).includes(klein(b)))) return nachricht; let m;
  const am = (R(`(?:^|\\s)(${TAG})(?=$|[\\s,?])`).exec(t) || [])[1], wann = am ? ` ${/^(?:am\s|heute|morgen|übermorgen)/iu.test(am) ? am : `am ${am}`}` : "";
  if (R("^wer\\s+(?:kommt|ist|arbeitet)\\s.*(?:alles|dabei|mit)(?:\\s|$)").test(t) && !/(?:^|\s)(?:krank|frei|mir)(?=\s|$)/iu.test(t)) return `Wer arbeitet${wann} auf ${o}?`;
  if (/(?:^|\s)treffpunkt(?=\s|$)/iu.test(t) && /^wo(?=\s)/iu.test(t)) return `Wo ist${wann} der Treffpunkt auf ${o}?`;
  if (R("^wann\\s.*(?:feierabend|schluss)(?:\\s|$)").test(t)) return `Bis wann geht die Schicht${wann} auf ${o}?`;
  if (R("^wer\\s+(?:hat|macht|ist)\\s.*aufsicht(?:\\s|$)").test(t)) return `Wer hat${wann} die Aufsicht auf ${o}?`;
  if (R("^wie\\s+(?:lange?)\\s+(?:geht|läuft|dauert)\\s+(?:die|unsere|diese)\\s+baustelle").test(t)) return `Wie lange geht die Baustelle ${o} noch?`;
  if (R("^wie\\s+wird\\s.*wetter").test(t)) return `Wie wird das Wetter${wann} auf ${o}?`;
  if (R("^wer\\s+ist\\s+.*(?:ansprechpartner|bauleiter)\\p{L}*$").test(t)) return `Wer ist der Ansprechpartner in ${o}?`;
  if (R("^(?:welches|was\\s+für)\\s+material\\s+(?:liegt|ist|haben\\s+wir|steht)").test(t)) return `Welches Material ist auf ${o}?`;
  if (R("^wo(?:hin)?\\s+müssen\\s+wir(?:\\s|$)").test(t)) return `Wie ist die Adresse von ${o}?`;
  if ((m = R("^((?:hier|uns|mir)\\s+(?:fehlt|fehlen)\\s.+?\\d{1,4}\\s+\\p{L}[\\p{L}\\s-]*?)(?:\\s+(?:hier|auf\\s+der\\s+baustelle))?$").exec(t))) return `${m[1]} in ${o}`;
  if (R("(?:^|\\s)(?:absperrung|zaun|bauzaun|schranke|beleuchtung|beschilderung|zugang)(?:\\s.*)?\\s(?:kaputt|umgefallen|offen|defekt|beschädigt|weg)$").test(t) && !/\?/u.test(s)) return `Erfass eine Abweichung zu ${o}: ${t}`;
  return R("(?:^|\\s)hier(?=\\s|$)").test(t) ? s.replace(/(^|\s)hier(?=\s|[?.!,]|$)/iu, (_, v) => `${v}${v ? "auf" : "Auf"} ${o}`) : nachricht;
}
