// ============================================================
// LOTS-RESTES 26.12.2026 — WO EINE REGEL DIE FALSCHE KARTE ÖFFNETE. Von MA-1 (c4/wily-trainiert-1225, d034b20f720) nur die Ursachen, die auf dem Zug 63 noch da waren, und ihre Nachbarn.
// « Dario hört um 12 auf » öffnete « Person entfernen », « die Schicht wieder rein, war raus » nahm die Person aus dem Plan, « komm nicht aus dem Bett » meldete die Unterkunft,
// « schreib dem Auftraggeber schriftlich » ging an die Leute auf der Baustelle. Hier steht je Ursache ein Satz, den die richtige Karte sicher liest. Fehlt eine Angabe, sagt die Regel nichts. PUR.
// ============================================================
import { txt } from "../handelnBueroHilfe.js"; import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

const E = "(?![\\p{L}\\d])", TAG = "((?:am\\s+)?(?:heute|vorgestern|gestern|übermorgen|morgen|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|sonnabend|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?))";
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), hat = (s, re) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${re})${E}`, "iu").test(s);
const STUNDE = { ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 }, SW = Object.keys(STUNDE).join("|");
/** « 12 », « 12.30 », « elf », « halb zwei » → « 12 », « 12:30 », « 11 », « 1:30 » */
const uhr = (w) => { const h = /^halb\s+(.+)$/iu.exec(w), n = (x) => STUNDE[x.toLowerCase()] ?? Number(x); return h ? `${n(h[1]) - 1 || 12}:30` : /^\d/u.test(w) ? w.replace(".", ":") : String(n(w)); };
const UM = new RegExp(`(?:^|\\s)um\\s+((?:halb\\s+)?(?:\\d{1,2}(?:[:.]\\d\\d)?|${SW}))(?:\\s*uhr)?${E}`, "iu"), ENDE = "schluss|feierabend|fertig";
/** « hört um 12 auf », « um 11 hört er auf », « macht heute um 11 Schluss », « will um zwölf aufhören » : das Ende des Tages, nie das Ende in der Firma. */
const FRUEHER = `h(?:ö|oe|öh)re?n?t?\\s(?:.*\\s)?auf|aufhör\\p{L}*|auf\\s?zu\\s?hören|(?:macht?|machen|ist)\\s(?:.*\\s)?(?:${ENDE})|(?:${ENDE})\\s+(?:machen|sein)`;
const FIRMA = "bei\\s+uns|firma|betrieb|kündig\\p{L}*|gekündigt|austritt|vertrag|letzter";
/** Die Schicht war weg und soll wieder da sein. */
const WAR_WEG = "(?:war|ist|wurde)\\s+(?:.{1,20}\\s)?(?:raus|weg|gelöscht)|gelöschte?n?|raus(?:genommen|geflogen|gerutscht)|(?:nicht|net|ned|nit)\\s+(?:mehr\\s+)?(?:lösch\\p{L}*|raus|weg)|aus\\s+versehen", WIEDER = "(?:wieder|zurück)\\s+(?:rein|ein|(?:ein|rein)(?:setz|plan|trag|nehm|stell)\\p{L}*|her|herstell\\p{L}*|in\\s+(?:den|die)\\s+(?:\\p{L}*plan|schicht))|wieder(?:rein|herstell\\p{L}*)|zurück(?:hol\\p{L}*)?", SACHE = "wohnung|unterkunft|pension|hotel|zimmer|bett|haus|auto|wagen|fahrzeug|bus|kombi|gruppe|chat|beleg|vorschuss|abzug|urlaub|krank\\p{L}*|lager|material|aufgabe|schlüssel|projekt|nachweis|fahrt|dokument|foto|datei";

/** Eine Uhrzeit und « hört auf » : jemand geht früher nach Hause. Auch für die Türen, die « Person entfernen » öffnen (auftragTafel1225.js, amtZu1225.js, gegenteil1225.js). */
export const tagesEnde = (roh) => { const s = txt(roh).replace(/[\s.!]+$/u, ""); return UM.test(s) && hat(s, FRUEHER) && !hat(s, FIRMA); };

/** z = { namen, drole }. Rückgabe : der sichere Satz, eine Rückfrage { kopf, mehr, frage, chips } oder null. */
export function ohneGefahr(roh, { namen = [], drole = "" } = {}) {
  const s = txt(roh).replace(/[\s.!]+$/u, ""); if (!drole || !s || s.length > 260 || s.startsWith("⇢") || /\?$/u.test(s)) return null; let m;
  const k = s.toLowerCase(), da = [...new Set(namen.map(txt).filter(Boolean).filter((n) => { const f = n.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "."), v = f.split(/\s+/u)[0]; return hat(k, `(?:${f}|${v}s?)`); }))], wer = da.length === 1 ? da[0] : "", tag = (new RegExp(`(?:^|\\s)${TAG}${E}`, "iu").exec(s) || [])[1] || "", am = tag && !/^(?:am|heute|gestern|vorgestern|morgen|übermorgen)/iu.test(tag) ? `am ${tag}` : tag;

  // Plan : Feierabend ist nicht das Ende in der Firma ; zurückholen ist nicht herausnehmen
  if (tagesEnde(s) && wer && (m = UM.exec(s))) { const u = uhr(m[1]), satz = `${wer} arbeitet ${am || "heute"} nur bis ${u} Uhr`; return /\s(?:und|dann|danach)\s/iu.test(s) ? { kopf: `${wer} hört um ${u} Uhr auf.`, mehr: ["Den Rest sag mir bitte danach einzeln."], frage: "Soll ich zuerst das Ende im Plan ändern?", chips: [{ text: `Nur bis ${u} Uhr`, frage: satz }] } : satz; }
  if (wer && !hat(s, SACHE) && hat(s, WIEDER) && !hat(s, "wieder\\s+(?:raus|weg|löschen)") && (hat(s, WAR_WEG) || (hat(s, "schicht") && hat(s, "wieder\\s+(?:rein|her\\p{L}*)|zurück\\p{L}*"))) && !hat(s, "tausch\\p{L}*|zurück(?:geben|ziehen|nehmen|stellen|setzen)")) return `Hol die Schicht von ${wer}${am ? ` ${am}` : ""} wieder zurück`;
  // Urlaub : die Änderung ist ein eigener Antrag
  if (wer && !/^lehn/iu.test(s) && hat(s, "(?:geänderte|verschobene)\\p{L}*\\s(?:.{0,20}\\s)?urlaub\\p{L}*") && hat(s, "ablehn\\p{L}*|abgelehnt|lehn\\p{L}*\\s.*ab|geht\\s+nicht")) return `Lehne die Änderung des Urlaubs von ${wer} ab`;
  // Nachrichten : der Kreis der Empfänger bleibt, wie er gesagt ist
  if ((m = /^(?:ich\s+(?:will|möchte|würde)\s+)?(?:schreib\p{L}*\s+)?(?:den\s+)?allen\s+(?:leuten\s+)?(?:im|in\s+der|in\s+dem|in)\s+(\p{L}*(?:haus|wohnung|pension|blick|unterkunft|hotel)(?:\s+(?:probe|modell|muster|\p{Lu}\p{L}+))?)[\s,:]+(\S.+?)(?:\s+wünschen)?(?:[\s,]+(?:schick|schreib)\s+das\s+raus)?$/iu.exec(s)) && !hat(s, "plan|einteil\\p{L}*")) return `Schreib allen in ${/haus|wohnung|pension|hotel/iu.test(m[1]) ? "" : "Haus "}${gross(m[1])}: ${gross(m[2])}`;
  if ((m = /^(?:sag|schreib|gib|meld)\p{L}*\s+(?:an\s+)?allen?\s+(?:unseren?\s+)?vorarbeitern?[\s,:]+(?:dass?\s+)?(\S.{4,})$/iu.exec(s))) return `Schreib allen Vorarbeitern: ${gross(m[1].replace(/^(?:sie|se)\s+(?:sollen\s+)?(.+?)(?:\s+(?:sollen|solle))?$/iu, "Bitte $1").replace(/^(?:sie|se)\s+solle\s+/iu, "Bitte "))}`;
  if ((m = /^(?:sag|schreib|meld|teil)\p{L}*\s+(?:dem|der|den)\s+(?:besteller|auftraggeber)\s+(?:(?:von|in|für)\s+(\p{L}[\p{L}\s]*?)\s+)?(?:offiziell|schriftlich|förmlich)?[\s,:]*(?:mit[\s,]+)?dass\s+(\S.+)$/iu.exec(s)) && hat(s, "offiziell|schriftlich|förmlich")) return `Bereite eine Meldung an den Auftraggeber${m[1] ? ` für ${gross(m[1])}` : ""} vor: Wir teilen Ihnen mit, dass ${m[2]}`;
  if (hat(s, "(?:das|problem|ärger)\\s+(?:mit|bei)\\s+(?:der|die)\\s+(?:tour|fahrt|mitfahrt)") && hat(s, "erledigt|gelöst|geklärt|behoben") && (m = /(?:tour|fahrt)\s+nach\s+(\p{L}+)/iu.exec(s))) return `Das Problem mit der Fahrt nach ${gross(m[1])} ist gelöst`;
  // Qualität : bewerten ist nicht anlegen
  if ((m = /^(?:der\s+|die\s+)?(?:mangel|abweichung)\s+(?:in\s+)?(\p{L}[\p{L}\s-]*?)\s+(?:ist\s+)?(nicht\s+wesen\p{L}*|unwesentlich|wesen\p{L}*)$/iu.exec(s))) return `Bewerte die Abweichung in ${gross(m[1])} als ${/^(?:nicht|un)/iu.test(m[2]) ? "nicht wesentlich" : "wesentlich"}`;
  return null;
}

// ---- App des Mitarbeiters --------------------------------------------------------------------------------------------------
const WT = { montag: 1, dienstag: 2, mittwoch: 3, donnerstag: 4, freitag: 5, samstag: 6, sonnabend: 6, sonntag: 0 }, MON = ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"], NAH = { heute: 0, morgen: 1, übermorgen: 2 };
const naechster = (wort, ab) => berlinTagPlus(ab, (WT[wort] - new Date(`${ab}T12:00:00Z`).getUTCDay() + 7) % 7), de = (iso) => iso.split("-").reverse().join(".");
/** Die genannten Tage einer Krankmeldung : « freitag und samstag », « von Montag bis Mittwoch », « heute und morgen ». Getrennte Tage : null, die Karte fragt. */
function krankTage(s, h) {
  const w = [...s.toLowerCase().replace(/heute\s+(?:morgen|früh|nacht)/gu, "heute").matchAll(/(?:^|[^\p{L}])(übermorgen|heute|morgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)(?!\p{L})/gu)].map((x) => x[1]); if (!w.length) return [h, h];
  const T = []; for (const x of w) T.push(x in NAH ? berlinTagPlus(h, NAH[x]) : naechster(x, T.length ? T.at(-1) : h)); if (T.length === 1) return [T[0], T[0]];
  const bis = /(?:^|\s)bis(?:\s|$)/iu.test(s); return bis && T.length === 2 ? T : T.every((t, i) => !i || t === berlinTagPlus(T[i - 1], 1)) ? [T[0], T.at(-1)] : null;
}
const ORDNUNG = { erst: 1, zweit: 2, dritt: 3, viert: 4, fünft: 5, sechst: 6, siebt: 7, acht: 8, neunt: 9, zehnt: 10, elft: 11, zwölft: 12, dreizehnt: 13, vierzehnt: 14, fünfzehnt: 15, sechzehnt: 16, siebzehnt: 17, achtzehnt: 18, neunzehnt: 19, zwanzigst: 20 };
const ZIFFER = { null: 0, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9 };
const KOERPER = "(?:kreuz|rücken|buckel|schulter|knie|nacken|hals|haxn|bandscheibe|hexenschuss|kopf|bauch|magen)\\p{L}*", WEH = "verrissen|verrenkt|verhoben|gezerrt|kaputt|hexenschuss|tut\\s+(?:mir\\s+)?weh|weh|schmerz\\p{L}*|\\p{L}*schmerzen", KRANK = "erkältet|erkältung|fieber|grippe|migräne|durchfall|übel|schwindelig|krank";
/** Rückgabe : der sichere Satz, { lohn : true } für die Frage nach dem Lohn bei Krankheit, oder null. */
export function maOhneGefahr(roh, { jetzt = new Date() } = {}) {
  const s = txt(roh).replace(/[\s.!]+$/u, ""); if (!s || s.length > 260 || s.startsWith("⇢")) return null; const frage = /\?$/u.test(s) || /^(?:krieg|bekomm|zahl|wird|werd|kann|gibt)/iu.test(s); let m;
  if (frage && hat(s, "lohn|geld|gehalt|bezahlt") && hat(s, "wenn|falls|bei|obwohl") && (hat(s, "krank\\p{L}*") || (hat(s, "bett") && hat(s, "lieg\\p{L}*"))) && hat(s, "krieg\\p{L}*|bekomm\\p{L}*|weiter\\p{L}*|zahl\\p{L}*|werd\\p{L}*|wird") && !hat(s, "krankengeld|krankenkasse|wann|wie\\s?viel|abgezogen")) return { lohn: true };
  if (/\?$/u.test(s)) return null;
  //  « komm nicht aus dem Bett » ist eine Krankmeldung ; ein Unfall, ein Kollege und ein kaputtes Bett sind es nicht
  if (((hat(s, KOERPER) && hat(s, WEH)) || hat(s, KRANK)) && (hat(s, "fall\\p{L}*\\s(?:.*\\s)?aus|ausfall\\p{L}*") || (hat(s, "bett") && hat(s, "kaum|nicht|net|ned|nimmer|lieg\\p{L}*"))) && !hat(s, "matratze|pension|unterkunft|zimmer|kolleg\\p{L}*|unfall|arbeitsunfall|gestürzt|gestolpert|(?:bei|auf)\\s+der\\s+(?:arbeit|baustelle)|nicht\\s+(?:mehr\\s+)?krank|bin\\s+wieder\\s+(?:gesund|fit)")) { const t = krankTage(s, berlinTag(jetzt)); return t ? (t[0] === t[1] ? `Ich bin am ${de(t[0])} krank` : `Ich bin vom ${de(t[0])} bis ${de(t[1])} krank`) : "Ich bin krank"; }
  if (hat(s, "heirat\\p{L}*|hochzeit|taufe|beerdigung|geburtstag|umzug|einschulung") && hat(s, "(?:muss|möchte|will|brauch\\p{L}*|bin)\\s(?:.*\\s)?(?:weg|frei|nicht\\s+da|urlaub)") && (m = new RegExp(`(?:^|\\s)(?:(\\d{1,2})\\.|(${Object.keys(ORDNUNG).join("|")})e[nrs]?)\\s*(${MON.join("|")})(?!\\p{L})`, "iu").exec(s))) {
    const h = berlinTag(jetzt), mo = MON.indexOf(m[3].toLowerCase()) + 1, tag = m[1] ? Number(m[1]) : ORDNUNG[m[2].toLowerCase()], iso = (j) => `${j}-${String(mo).padStart(2, "0")}-${String(tag).padStart(2, "0")}`, j = Number(h.slice(0, 4)), bis = iso(j) >= h ? iso(j) : iso(j + 1);
    const v = /(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|tag)\s+(?:davor|vorher|zuvor)/iu.exec(s); let von = bis; if (v) { if (v[1].toLowerCase() === "tag") von = berlinTagPlus(bis, -1); else { const z = (new Date(`${bis}T12:00:00Z`).getUTCDay() - WT[v[1].toLowerCase()] + 7) % 7 || 7; if (z <= 3) von = berlinTagPlus(bis, -z); else return null; } }
    const grund = gross((/(hochzeit|heirat|taufe|beerdigung|geburtstag|umzug|einschulung)/iu.exec(s) || ["", ""])[1].toLowerCase()).replace(/^Heirat$/u, "Hochzeit"); return `Ich möchte Urlaub ${von === bis ? `am ${de(bis)}` : `vom ${de(von)} bis ${de(bis)}`}, ${grund}`; }
  if (hat(s, "(?:handy|telefon)?nummer") && hat(s, "neue?|geändert|jetzt")) { const w = s.toLowerCase().split(/[^\p{L}\d]+/u).filter(Boolean), z = w.map((x) => (x in ZIFFER ? String(ZIFFER[x]) : /^\d+$/u.test(x) ? x : null)), a = z.findIndex((x) => x !== null), e = z.length - 1 - [...z].reverse().findIndex((x) => x !== null); if (a >= 0 && w.some((x) => x in ZIFFER)) { const mitte = w.slice(a, e + 1), nr = z.slice(a, e + 1).filter((x) => x !== null).join(""); if (nr.length >= 7 && nr.length <= 15 && /^0/u.test(nr) && mitte.every((x, i) => z[a + i] !== null || /^(?:dann|und|danach|komma|strich)$/u.test(x))) return `Meine neue Telefonnummer ist ${nr}`; } }
  return null;
}
