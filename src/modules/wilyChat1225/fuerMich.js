// 26.12.2026 · « WILY DAMIT BEAUFTRAGEN » IN DER APP DER MITARBEITER (ZWILLING-SMART-4 ; clé team:wily_aus_chat_1225) — was jemand MIR schreibt, wird das, was ICH zu Wily sagen würde. PUR.
//  « Kannst du am Samstag arbeiten? » : das entscheidet die Person, nicht Wily → zwei Tasten. « Kannst du dem Büro sagen, dass … » → der Auftrag. « Kannst du mit mir tauschen? » (Alba) → « … mit Alba Testmann tauschen ».
//  Jede Fassung wurde in der App gehört (scripts/wily-chat-1225/dreissig-app.mjs). Was nicht ganz und eindeutig passt, bleibt stehen : null.
import { berlinTag, berlinTagPlus, anzeigeTag } from "../../lib/dates.js"; import { erstes } from "./satz.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), klein = (s) => s.toLowerCase();
const WT = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], NACH = { heute: 0, morgen: 1, übermorgen: 2 };
const TAG = "(heute|übermorgen|morgen|(?:am\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4}|\\d{2})?))", FUELL = "(?:(?:bitte|mal|noch|auch|vielleicht|eventuell|evtl\\.?|spontan|kurz|eigentlich)\\s+)*", R = (s) => new RegExp(s, "iu");
/** Der Tag als Datum. Ein Wochentag, der heute ist, meint den nächsten : für heute sagt man « heute ». Ein Datum ohne Jahr, das vorbei ist, liegt im nächsten Jahr. */
export function tagVon(wort, jetzt = new Date()) {
  const w = klein(txt(wort)).replace(/^am\s+/u, "").replace("sonnabend", "samstag"), heute = berlinTag(jetzt); if (w in NACH) return berlinTagPlus(heute, NACH[w]);
  const i = WT.indexOf(w); if (i >= 0) return berlinTagPlus(heute, ((i - new Date(`${heute}T12:00:00Z`).getUTCDay() + 7) % 7) || 7);
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})?$/u.exec(w); if (!m) return null; const z = (n) => String(n).padStart(2, "0"), J = Number(heute.slice(0, 4)), iso = (j) => `${j}-${z(m[2])}-${z(m[1])}`, da = (d) => { const x = new Date(`${d}T12:00:00Z`); return !Number.isNaN(x.getTime()) && x.toISOString().slice(0, 10) === d; };
  const d = m[3] ? iso(m[3].length === 2 ? `20${m[3]}` : m[3]) : iso(J) < heute ? iso(J + 1) : iso(J); return da(d) ? d : null;
}
/** Am Samstag geschrieben, « am Samstag » : der nächste, nicht heute (wie tagVon). Was schon war (« hast du am Samstag gearbeitet »), bleibt stehen. */
export function naechster(satz, jetzt = new Date()) {
  const heute = WT[new Date(`${berlinTag(jetzt)}T12:00:00Z`).getUTCDay()]; if (R("(?:^|\\s)(?:war\\p{L}*|gestern|letzte\\p{L}*|vorige\\p{L}*|(?:hast|habt|habe|hat)\\s.*\\sge\\p{L}+(?:t|en))(?=[\\s.!?]|$)").test(satz)) return satz;
  return satz.replace(R(`(^|\\s)(am)\\s+${heute}(?=[\\s,.!?]|$)`), (_, v, am) => `${v}${am} ${anzeigeTag(tagVon(heute, jetzt))}`);
}
const nennt = (iso) => `${gross(WT[new Date(`${iso}T12:00:00Z`).getUTCDay()])}, ${anzeigeTag(iso)}`;
/** « uns noch 4 Westen fehlen » → « Uns fehlen noch 4 Westen » ; « die Absperrung umgefallen ist » → « Die Absperrung ist umgefallen ». Nur diese Formen ; sonst null. */
export function hauptsatz(neben) {
  const t = txt(neben).replace(/[.!?]+$/u, ""), m = /^((?:uns|mir|hier|auf der baustelle)|(?:der|die|das|ein|eine|unser\p{L}*)(?:\s+\p{Ll}\p{L}*)?\s+\p{Lu}[\p{L}\d-]*(?:\s+(?:Nord|Süd|Ost|West|\d{1,4})(?=\s))?)\s+(?:(.+)\s+)?(ist|sind|war|hat|haben|wurde|fehlt|fehlen|klemmt|brennt|blinkt)$/u.exec(t);
  if (!m || /[,;:]/u.test(t) || /(^|\s)(?:ist|sind|hat|und|weil|wenn)(?=\s)/iu.test(m[2] || "")) return null; if (!m[2] && !/^(?:fehlt|fehlen|klemmt|brennt|blinkt)$/u.test(m[3])) return null;
  return gross(`${m[1]} ${m[3]}${m[2] ? ` ${m[2]}` : ""}`);
}
const DIR = /(^|\s)(?:du|dir|dich|dein\p{L}*|ich|mein\p{L}*)(?=\s|$)/iu, AUSHANG = [{ text: "Aushang ansehen", satz: "Zeig mir den Aushang" }, { text: "Ich habe ihn gelesen", satz: "Ich habe den Aushang gelesen", chat: "Den Aushang habe ich gelesen." }];
/** @returns { satz } (ein Auftrag) | { wahl: [{ text, satz, chat }] } (die Person entscheidet ; `chat` : die Antwort für den Kollegen, erst nach dem Ja ; `titel` : die Frage darüber) | null */
export function alsAuftragFuerMich(nachricht, { von = "", jetzt = new Date() } = {}) {
  const t = txt(nachricht).replace(/\s*[?.!]+$/u, ""); let m; if (!t || t.length > 300) return null;
  if ((m = R(`^(?:(?:kannst|könntest|magst|willst|würdest)\\s+du|wer\\s+(?:von\\s+euch\\s+)?(?:kann|könnte)|(?:kann|könnte)\\s+(?:jemand|wer|einer))\\s+${FUELL}${TAG}\\s+${FUELL}(?:arbeiten|einspringen|aushelfen|kommen|(?:eine|die)\\s+schicht\\s+(?:übernehmen|machen))(?:\\s+kommen)?$`).exec(t))) {
    const iso = tagVon(m[1], jetzt); if (!iso || iso < berlinTag(jetzt)) return null; const d = anzeigeTag(iso), n = nennt(iso);
    return { wahl: [{ text: `Ja, ich kann am ${n}`, satz: `Ich kann am ${d} arbeiten`, chat: `Ja, ich kann am ${n} arbeiten.` }, { text: "Nein, ich kann nicht", satz: `Ich bin am ${d} nicht verfügbar`, chat: `Nein, am ${n} kann ich nicht.` }] };
  }
  const kollege = /^\p{Lu}[\p{L}'-]+(?:\s+\p{Lu}[\p{L}'-]+)+$/u.test(txt(von)) ? txt(von) : "";
  if (kollege && ((m = R(`^(?:kannst|könntest|magst|willst|würdest|möchtest)\\s+du\\s+${FUELL}(?:(?:die|deine)\\s+schicht\\s+)?${TAG}\\s+${FUELL}(?:(?:die|deine)\\s+schicht\\s+)?mit\\s+mir\\s+tauschen$`).exec(t)) || (m = R(`^(?:kannst|könntest|magst|willst|würdest|möchtest)\\s+du\\s+${FUELL}mit\\s+mir\\s+(?:die\\s+schicht\\s+)?${TAG}\\s+tauschen$`).exec(t)))) { const iso = tagVon(m[1], jetzt); return iso ? { satz: `Ich möchte die Schicht am ${anzeigeTag(iso)} mit ${kollege} tauschen` } : null; }
  if ((m = R(`^(?:(?:kannst|könntest|würdest|magst)\\s+du\\s+${FUELL}(?:(?:dem|der)\\s+(?:büro|disposition|dispo|einsatzleitung|chef)\\s+)?${FUELL}(?:melden|sagen|schreiben|ausrichten|weitergeben|bescheid\\s+(?:geben|sagen))|(?:sag|melde|schreib)\\s+${FUELL}(?:dem|der)\\s+(?:büro|disposition|dispo|einsatzleitung)\\s*${FUELL}(?:bescheid)?)\\s*,?\\s+dass\\s+(.+)$`).exec(t))) { const ich = /^du\s+(.+)\s+(\p{L}+st)$/u.exec(m[1]), v = ich && erstes(ich[2]); if (v && !DIR.test(ich[1])) return { satz: `Schreib der Disposition: Ich ${v} ${ich[1]}` }; if (DIR.test(m[1])) return null; const h = hauptsatz(m[1]); return h ? { satz: /^(?:uns|hier)\s+(?:fehlt|fehlen)\s/iu.test(h) ? h : /(?:umgefallen|kaputt|defekt|beschädigt|gebrochen|gestohlen|geklaut|offen|gesperrt|überschwemmt|vereist|klemmt|brennt)$/iu.test(h) ? `Problem auf der Baustelle: ${h}` : `Schreib der Disposition: ${h}` } : { satz: `Sag dem Büro, dass ${m[1]}` }; }
  if ((m = R("^(.{6,}?)(?:,\\s*|\\s+)(?:(?:kann|könnte|mag)\\s+(?:das\\s+)?(?:bitte\\s+)?(?:jemand|einer|wer)(?:\\s+(?:das|bitte|mal))*\\s+(?:dem\\s+büro\\s+)?melden|wer\\s+meldet\\s+das|(?:bitte\\s+melden|melde\\s+das\\s+(?:mal\\s+)?bitte|kannst\\s+du\\s+das\\s+(?:bitte\\s+)?melden))$").exec(t))) return DIR.test(m[1]) ? null : { satz: m[1] };
  if ((m = R(`^((?:wir\\s+brauchen|uns\\s+(?:fehlt|fehlen))\\s.{3,}?),?\\s+(?:und\\s+)?(?:kannst|könntest|könnt|kann|könnte)\\s+(?:du|ihr|jemand|wer)\\s+(?:(?:das|die|es|sie|welche)\\s+)?${FUELL}(?:(?:dem|der)\\s+(?:büro|disposition|dispo)\\s+)?(?:weitergeben|weitersagen|melden|sagen|bestellen|nachbestellen|besorgen|organisieren|anfordern|mitbringen)$`).exec(t))) return DIR.test(m[1]) ? null : { satz: m[1] };   // « Uns fehlen noch 2 Funkgeräte, kannst du das weitergeben? »
  if ((m = R(`^wer\\s+von\\s+euch\\s+(?:ist|arbeitet|kommt)\\s+(?:.*\\s)?${TAG}(?:\\s.*)?$`).exec(t))) return { satz: `Wo arbeite ich ${/^(?:am\s|heute|morgen|übermorgen)/iu.test(m[1]) ? m[1] : `am ${m[1]}`}?` };   // alle sind gefragt : jeder sagt es für sich
  if ((m = R("^(?:bitte\\s+)?(?:nicht\\s+vergessen|vergiss\\s+(?:bitte\\s+)?nicht|vergesst\\s+(?:bitte\\s+)?nicht|denkt?\\s+(?:bitte\\s+)?(?:daran|dran))[\\s,]+(?:bitte\\s+)?(?:die|eure|deine)\\s+(?:ist-?zeiten|stunden)(?:\\s+(?:von|vom|für)\\s+(heute|gestern|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?))?\\s+(?:einzutragen|einzugeben|zu\\s+(?:melden|schicken|schreiben))$").exec(t))) return { satz: `Trag meine Stunden von ${m[1] || "heute"} ein` };
  if (R("^(?:bitte\\s+)?(?:alle\\s+)?(?:denkt?|vergesst|vergiss)\\s.*(?:unterweisung|einweisung)\\p{L}*(?:\\s.*)?$").test(t)) return { titel: "Das ist eine Erinnerung an dich.", hinweis: "Wily erledigt dafür nichts.", wahl: [] };
  if ((m = R("^(?:bitte\\s+)?(?:meldet?|sagt?|schreibt?)(?:\\s+(?:euch|bitte|bescheid|mir|es))*[\\s,]+(?:wenn|falls|ob)\\s+(?:(?:bei\\s+(?:euch|dir)|(?:auf|an)\\s+(?:eurer|deiner)\\s+baustelle|euch|dir)\\s+)?(?:noch\\s+|auch\\s+)?(\\p{L}[\\p{L}\\s-]{2,40}?)\\s+(fehlt|fehlen)(?:[\\s,:.].*)?$").exec(t))) return { titel: `Fehlt bei dir ${m[1]}?`, wahl: [{ text: "Ja, bei mir fehlt es", satz: `Uns ${m[2].toLowerCase()} ${m[1]}` }] };   // gefragt ist, was bei MIR fehlt, nicht was der andere von sich sagt
  if (R("^(?:(?:hast|habt)\\s+(?:du|ihr)\\s+(?:alle\\s+)?(?:schon\\s+)?(?:den|die)\\s+(?:neuen\\s+)?aush(?:ang|änge)\\s+(?:schon\\s+)?(?:gelesen|gesehen)|(?:bitte\\s+)?(?:lest|lies)\\s+(?:bitte\\s+)?(?:alle\\s+)?(?:den|die)\\s+(?:neuen\\s+)?aush(?:ang|änge)|bitte\\s+(?:alle\\s+)?(?:den|die)\\s+(?:neuen\\s+)?aush(?:ang|änge)\\s+lesen)$").test(t)) return { wahl: AUSHANG };
  if ((m = R(`^(?:wer\\s+braucht|brauchst\\s+du|braucht\\s+(?:jemand|wer|einer))\\s+${FUELL}(tankgeld|ein\\s+auto)\\s*(?:für\\s+|am\\s+)?${TAG}?$`).exec(t))) { const iso = m[2] ? tagVon(m[2], jetzt) : null; if (m[2] && !iso) return null; const auto = /auto/iu.test(m[1]); return { satz: auto ? `Ich brauche ${iso ? `am ${anzeigeTag(iso)} ` : ""}ein Auto` : `Ich brauche Tankgeld${iso ? ` für ${anzeigeTag(iso)}` : ""}` }; }
  return null;
}
