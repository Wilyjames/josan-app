// ============================================================
//  S2, 25.12.2026 (Z0 : 640 Fragen der Leitung, die niemand kannte ; die meisten Fehler nannten eine Sache, von der die App nichts weiß, und bekamen eine Antwort zu etwas anderem)
//  DAS WORT, DAS WILY NIRGENDS KENNT. « Ist das Fahrtenbuch vollständig? » : kein Leser, keine Regel und kein Satz im Satzbuch hat dieses Wort. Dann ist jede Antwort daneben, und Wily sagt es.
//  Keine Liste von Sachen, die fehlen : der Wortschatz ist, was die Leser selbst verstehen (Satzbuch, Wörterbuch, Regeln, Namen der Welt). Lernt Wily ein Wort dazu, schweigt diese Wache von allein. PUR.
// ============================================================
import { SATZBUCH } from "../../../lib/assistent/satzbuch1225.js"; import { BREIT, BUERO_WORTE, KEIN_NAME } from "../../../lib/assistent/woerterbuch1224.js"; import { MODUL_ZEILEN } from "../../../lib/assistent/regeln/index.js"; import { katalogTuer } from "../../../lib/assistent/wissen/fragen/tuer.js";   // A5 26.12 : der Katalog (1,6 MB) kommt nach Wilys Feld ; ein direkter Import holte ihn davor

const glatt = (t) => String(t == null ? "" : t).toLowerCase().normalize("NFC").replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue(?!r)/g, "ü"), worte = (t) => glatt(t).match(/[a-zäöüß]{3,}/gu) || [];
const stamm = (w) => w.replace(/(?:ern|en|er|es|em|e|n|s)$/u, "");
/** Alle Wörter in einem beliebigen Ding aus Text, Listen, Mustern. */
const tief = (x, aus = []) => { if (typeof x === "string" || x instanceof RegExp) aus.push(String(x)); else if (Array.isArray(x)) for (const y of x) tief(y, aus); else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) { aus.push(k); tief(v, aus); } return aus; };
/** Was in jedem Gespräch vorkommt und keine Sache der App ist : Zeit, Reihenfolge, Füllwörter, Verben. */
const ALLTAG = `verstoß verstöße miteinander aufeinander voneinander nacheinander nebeneinander durcheinander überstd überstunde nämlich normal verschieden privat beisammen kalender mitternacht nachmittag vormittag mittag nachmittags morgens abends nikolaus weihnacht weihnachtstag weihnachtsfeiertag feiertag karfreitag ostern pfingsten dreikönigstag advent adventssonntag vierzehn fünfzehn sechzehn
siebzehn achtzehn neunzehn zwanzig dreißig vierzig fünfzig sechzig hundert tausend wenigsten meisten nächsten letzten ersten frühesten spätesten weitesten längsten allererst allerlängst allermeist hinterm unterm überm vorm interesse interessieren erzähl erzählen schlagen schlägst vorschlag gefühl güterbahnhof hauptbahnhof bahnhof
strecke tunnel bahnübergang zeitplan eigentlich überhaupt vielleicht wahrscheinlich ungefähr mindestens höchstens insgesamt zusammen irgendwann irgendwo irgendwas irgendwer jemand niemand sowohl beziehungsweise zwischendurch momentan aktuell derzeit inzwischen bisher bislang sofort gleich danach vorher nachher später früher trotzdem deshalb deswegen außerdem
möglich nötig wichtig richtig falsch komisch schlimm schnell langsam einfach schwierig wirklich natürlich hoffentlich leider bestimmt sicher genau komplett vollständig fertig prozent durchschnitt schnitt anzahl summe hälfte drittel viertel dutzend paar minute sekunde stunde quartal halbjahr jahrzehnt himmel mensch menschen kollege kollegin
rauskäme rauskommt herauskäme durchspielen festschreiben reinkommt draufzahlen zumachen dichtmachen heißen bedeuten berechnen überweisen aufwärmen rumstehen drinsteht drinstehen passieren funktionieren brauchen benutzen verwenden anschauen angucken nachgucken nachschauen kümmern schaffen glauben denken meinen wissen merken vergessen sonnabend neujahr neujahrstag silvester heiligabend neulich kürzlich durchschnittlich durchschnittliche durchschnittlichen durchschnittlicher regelmäßig täglich wöchentlich monatlich jährlich stempel nachtdienst frühdienst spätdienst tagdienst`.split(/\s+/u);
const PARTIZIP = /^(?:ab|an|auf|aus|ein|zu|nach|vor|mit|rum|herum|rein|raus|rauf|runter|hin|her|heim|zurück|zusammen|davon|weg|über|unter|um|durch|los|fest|frei|fertig|krank|voll|nieder|weiter|vorbei|dazu|drin|hoch|dran|rom|rum\p{L}?)?ge\p{L}{2,}(?:t|en|n|te|ten|ter|tes|ene?[rnms]?)$/u, STEIGERUNG = /(?:igst|lichst|test|längst|größt|kürzt|höchst|kleinst|schlimmst|teuerst|billigst|neuest|ältest)(?:e[nrsm]?)?$/u, ZU_VERB = /^(?:ab|an|auf|aus|ein|nach|vor|mit|her|hin|raus|rein|weg|zurück|zusammen)zu\p{L}{3,}n$/u;
const ZAHLWORT = /(?:und(?:zwanzig|dreißig|vierzig|fünfzig|sechzig|siebzig|achtzig|neunzig)(?:st\p{L}*)?|zehnt?\p{L}{0,2}|hundert|tausend)$/u, ORT_END = /(?:bahnhof|straße|allee|hausen|heim|stadt|dorf|ingen|burg|berg|tal|bach)$/u;
/** « Januarwoche », « Dezembertag », « Freitagnacht » : eine Zeit, keine Sache. */
const ZEITWORT = /^(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|sonnabend|neujahr|silvester|weihnacht|oster|pfingst|feiertag)s?(?:woche|tag|nacht|abend|morgen|früh|mittag|wochenende|schicht|dienst|montag|sonntag|ferien)\p{L}{0,2}$/u;
/** Kleingeschrieben ist es nur dann eine Sache, wenn ein Begleiter davor steht (« das fahrtenbuch ») ; sonst ist es meist ein Verb oder ein Eigenschaftswort (« hingsteckt », « agschaut », « am vollsten »). */
const BEGLEITER = /^(?:die|der|den|dem|das|ein\p{L}*|kein\p{L}*|welche\p{L}*|unser\p{L}*|mein\p{L}*|viele|alle|für|von|mit|ohne|nach|zu[mr]?|im|am|wieviele?)$/u;
let WISSEN = null;
function wissen() {
  if (WISSEN) return WISSEN; const katalog = katalogTuer(); if (!katalog) return null; const alle = new Set(), je = new Map(); const dazu = (t) => { for (const w of worte(t)) { const s = stamm(w); if (s.length >= 3) alle.add(s); alle.add(w); } };
  dazu(SATZBUCH); for (const t of tief([BREIT, BUERO_WORTE, [...KEIN_NAME], MODUL_ZEILEN, ALLTAG])) dazu(t); for (const t of tief(katalog)) dazu(t);
  for (const w of alle) { const k = `${w[0]}${w.length}`; if (!je.has(k)) je.set(k, []); je.get(k).push(w); } WISSEN = { alle, je }; return WISSEN;
}
function abstand(a, b, max) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i += 1) { const c = [i]; let m = i; for (let j = 1; j <= b.length; j += 1) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > max) return 9; p = c; } return p[b.length]; }
const GEMERKT = new Map();
/** Kennt Wily dieses Wort, auch mit einem Tippfehler ? */
export function kenntWort(w0) {
  const w = glatt(w0); if (GEMERKT.has(w)) return GEMERKT.get(w); const W = wissen(); if (!W) return true;   // der Katalog ist noch unterwegs : mit halbem Wortschatz wird nichts behauptet
  const { alle, je } = W, s = stamm(w), max = s.length >= 9 ? 2 : 1; let ja = alle.has(w) || alle.has(s);
  for (let d = -max; !ja && d <= max; d += 1) for (const v of je.get(`${s[0]}${s.length + d}`) || []) if (abstand(s, v, max) <= max) { ja = true; break; } if (GEMERKT.size > 4000) GEMERKT.clear(); GEMERKT.set(w, ja); return ja;
}
/** Die Sache im Satz, die Wily nirgends kennt, so wie sie gesagt wurde ; sonst « ». `namen` : Personen, Orte, Häuser, Kunden, Artikel, Wagen. */
export function fremdesWort(satz, namen = [], schrift = null) {
  const klar = schrift ? new Set(worte(schrift)) : null;   // Z0 26.12 : steht das Wort im hochdeutschen Satz nicht mehr, hat Wily es verstanden (« Lohnkoschda »)
  const s = String(satz == null ? "" : satz), eigen = new Set(worte(namen.join(" ")).flatMap((w) => [w, stamm(w)])), W = [...s.matchAll(/[\p{L}]+/gu)].map((m) => m[0]);
  for (let i = 0; i < W.length; i += 1) {
    const g = W[i], w = glatt(g), gross = /^\p{Lu}/u.test(g) && i > 0, davor = i ? glatt(W[i - 1]) : ""; if (w.length < 7 || eigen.has(w) || eigen.has(stamm(w)) || PARTIZIP.test(w) || STEIGERUNG.test(w) || ZU_VERB.test(w) || ZAHLWORT.test(w) || ZEITWORT.test(w) || ORT_END.test(w) || (davor === "am" && /sten$/u.test(w)) || (klar && !klar.has(w))) continue; if (!gross && i && !BEGLEITER.test(davor)) continue;
    if ([...eigen].some((n) => n.length >= 5 && (w.includes(n) || (n[0] === w[0] && Math.abs(n.length - w.length) <= 2 && abstand(w, n, 2) <= 2)))) continue;   // « Musterstadter », « modelingen »
    if (!gross && /e?n$/u.test(w) && !/(?:ungen|schaften|heiten|keiten|ionen|stellen|karten|listen|ketten|zeiten|stunden|scheinen|ausweisen|büchern|plänen|kosten|gebühren|ferien|daten)$/u.test(w) && !BEGLEITER.test(davor)) continue;   // klein geschrieben und auf -en : meist ein Verb
    if (!gross && (/^(?:be|ver|er|ent|zer)\p{L}{3,}t$/u.test(w) || /(?:elt|ert)$/u.test(w))) continue; if (/^(?:zu|sich|wir|ich|sie|er|es|ihr)$/u.test(davor) && /(?:en|t|e)$/u.test(w) && !gross) continue; if (kenntWort(w) || (/sch[td]/u.test(w) && kenntWort(w.replace(/sch(?=[td])/gu, "s")))) continue; return g;   // « Lohnkoschda » : die Kosten
  }
  return "";
}
/** Spricht die Antwort doch davon ? Der Anfang oder das Ende des Wortes steht darin (« Mitfahrplatz » … « Platz im Auto »). */
export function sprichtDavon(antwort, wort) { const a = glatt(antwort), s = stamm(glatt(wort)); return a.includes(s.slice(0, 6)) || (s.length >= 9 && a.includes(s.slice(-5))); }
export const nichtsDazu = (wort) => `Zu „${String(wort).replace(/^./u, (c) => c.toLocaleUpperCase("de"))}“ finde ich in der App nichts.`;
