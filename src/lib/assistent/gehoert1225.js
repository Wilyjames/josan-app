// ============================================================
//  JOSAN · WAS DAS MIKROFON VERHÖRT HAT (Z0, 25.12.2026 ; ordre du Chef : « il ne comprend presque rien »). PUR, ohne Netz, ohne KI.
//
//  Wer mit Akzent spricht, bekommt vom Mikrofon andere Wörter : « wer ist eute kran », « uhr laub von alba genehmigen », « am morgen arbeite »,
//  « welche rechnen sind hoffen ». Hier wird daraus der Satz, der gemeint war, EINMAL und VOR allen Lesern (Fragen, Aufträge, Telefon).
//   · ein Wort, das es im Deutschen nicht gibt, und nur eine Lesart hat (« eute », « nischt ») ;
//   · ein zerteiltes Wort der App (« tank belege », « leistung nach weis »), gleich im Klang, nicht nur ähnlich ;
//   · ein richtiges Wort am falschen Platz (« nacht schickt », « ist hoffen », « am » als Fragewort) nur, wenn die Nachbarn es beweisen.
//  Was nicht bewiesen ist, bleibt stehen. Der Text einer Nachricht (nach « : » oder in Anführungszeichen) wird nie geändert. Namen richtet namen1224.js.
// ============================================================
import { pfaelzisch } from "./pfaelzisch1225.js"; import { mundart as schriftForm } from "./mundart1225.js";
import { zahlWort } from "./namen1224.js";

const platt = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").toLowerCase();
/** Wie es klingt : kein h, v wie f, z und s gleich, harte und weiche Endung gleich, ch und ck gleich. `weich` : « isch » für « ich ». */
const klang = (s, weich = false) => platt(s).replace(/[^a-z0-9]/g, "").replace(/sch/g, weich ? "k" : "x").replace(/chs/g, "ks").replace(/ch|ck/g, "k").replace(/ph|v/g, "f").replace(/h/g, "").replace(/tz|z/g, "s").replace(/ie/g, "i").replace(/ai|ey|ay/g, "ei").replace(/dt/g, "t").replace(/(.)\1+/g, "$1").replace(/d$/, "t").replace(/b$/, "p").replace(/g$/, "k");

/** Die zusammengesetzten Wörter der App. Nach « = » : wie sie auch gesagt werden (ohne s in der Mitte, falsche Endung). */
const GANZ = `Urlaub|Urlaubs|Urlaubsantrag=urlaubantrag|Urlaubsanträge=urlaubantrage,urlaubsantrage|Urlaubstage=urlaubtage|Resturlaub|Krankmeldung|Krankmeldungen|Krankenschein|Krankschreibung|Abwesenheit
Tankbeleg|Tankbelege=tankebelege,tankbelegen,tankebeleg|Tankgeld|Tankanfrage|Tankanfragen|Kraftstoff|Kilometerstand|Baustelle|Baustellen|Fahrzeug|Fahrzeuge|Fahrgemeinschaft|Werkstatt=werkstadt|Führerschein|Führerscheine|Kastenwagen|Kennzeichen
Leistungsnachweis=leistungnachweis|Leistungsnachweise=leistungnachweise|Nachweis|Nachweise|Ausweis|Stundennachweis|Stundenzettel|Stundenlohn|Stundensatz|Überstunden=uberstunde|Lohnabrechnung|Lohnabrechnungen|Vorschuss|Umsatz=umsaz|Angebot|Zahlungseingang
Absperrgitter|Absperrbake|Warnleuchte|Warnleuchten|Handlampe|Handlampen|Warnweste|Warnwesten|Warnjacke|Handschuhe|Sicherheitsschuhe|Mietgerät|Mietmaterial|Aufgabe|Aufgaben|Unterkunft|Unterkünfte|Unterschrift
Nachtschicht=nachtschickt|Nachtschichten=nachtschickten|Frühschicht=fruhschickt|Spätschicht=spatschickt|Tagschicht=tagschickt|Doppelbelegung|Doppelbelegungen=doppelbelegen|Wochenplan|Einsatzplan|Wochenende|Feierabend|Treffpunkt|Arbeitszeit|Pausenzeit
Bahnübergang|Bahnübergangsposten|Sicherungsaufsicht=sicherungaufsicht|Sicherungsposten=sicherungposten|Bauleiter|Bauleitung|Teamleiter|Einsatzleiter|Einsatzleitung|Verwaltung|Geschäftsführung|Weihnachten=weihnacht|Feiertag|Feiertage
freigeben|freigegeben|genehmigen|ablehnen|aufräumen|eintragen|einplanen|austauschen|überfällig=uberfallik|unterschrieben|verschicken|anrufen|abgegeben|abgelaufen|gemacht|bestellen|angenommen
Unfall|Parkplatz|Tankstelle|Sprache|Türkisch|Polnisch|Rumänisch|Samstag|Dienstag|Donnerstag|Mittwoch|Kleinwagen
Telefonnummer|Telefonnummern|Handynummer|Auftragsnummer|Auftragsnummern|Personalnummer|Kontonummer|Notfallkontakt|Krankenkasse|Arbeitsvertrag|Arbeitsunfall|Probezeit|Lohnzettel|Führungszeugnis|Schuhgröße|Doppelbett|Doppelbetten
Jahresende=jahrende|Jahresumsatz|Umsatzziel|Monatsbericht|Wochenbericht|Quartalsbericht|Kraftstoffbericht|Geschäftsleitung|Tankkarte|Winterreifen|Ölwechsel|Fahrtenbuch|Lagerbestand|Mindestbestand|Kostenvoranschlag|Nachtzuschlag|Rundmail`.split(/[|\n]/);
const WORT = new Map(); let LANG = 2;
for (const z of GANZ) { const [w, auch] = z.trim().split("="); for (const a of [w, ...(auch ? auch.split(",") : [])]) for (const weich of [false, true]) if (!WORT.has(klang(a, weich))) WORT.set(klang(a, weich), w); }
LANG = 4;

/** Es gibt sie im Deutschen nicht, und sie haben nur eine Lesart. */
const FEST = new Map(Object.entries({ eute: "heute", oite: "heute", eut: "heute", misch: "mich", disch: "dich", nischt: "nicht", nisch: "nicht", nischts: "nichts", welsche: "welche", welscher: "welcher", welsches: "welches", welschen: "welchen", at: "hat", abe: "habe", aben: "haben",
  krang: "krank", kranck: "krank", tuf: "TÜV", tuff: "TÜV", tuev: "TÜV", tuv: "TÜV", sum: "zum", sur: "zur", surruck: "zurück", suruck: "zurück", undert: "hundert", swei: "zwei", swanzig: "zwanzig", swansig: "zwanzig", swolf: "zwölf", simmer: "Zimmer", zimer: "Zimmer", arbeid: "arbeitet",
  felt: "fehlt", felen: "fehlen", fele: "fehlen", butsche: "Budget", budsche: "Budget", budschet: "Budget", rechnunge: "Rechnungen", urlaup: "Urlaub", schischt: "Schicht", schischten: "Schichten", nuch: "noch",
  letscht: "letzte", letschte: "letzte", letschten: "letzten", letschd: "letzte", nagschd: "nächste", nagschde: "nächste", nachschd: "nächste", nachschde: "nächste", nagscht: "nächste", nagschte: "nächste", nachscht: "nächste", nachschte: "nächste", jestern: "gestern", hoit: "heute", mondag: "Montag", dienschdag: "Dienstag", dienschtag: "Dienstag", mittwuch: "Mittwoch", donnerschdag: "Donnerstag", donnerschtag: "Donnerstag", freidag: "Freitag", samschdag: "Samstag", samschtag: "Samstag", sonndag: "Sonntag", sonntach: "Sonntag", montach: "Montag", dienstach: "Dienstag", freitach: "Freitag", samstach: "Samstag", donnerstach: "Donnerstag" }));
/** « isch » ist im Süden « ist » (« wann isch der Termin ») : « ich » nur neben einem Verb, das zu « ich » gehört. */
const VERB_ICH = /^(?:bin|hab|habe|abe|arbeite?|komme?|brauche?|will|rufe?|schlafe?|muss|mochte|soll|fahre?|gehe?|melde?|finde?|verstehe?|kriege?|bekomme?|wohne?|mache?|darf|kann)$/;
const ENGLISCH = /^(?:the|my|what|where|when|who|do|does|you|i|meet|start|today|tomorrow|we)$/;
/** Nach « wie viel » und « welche » steht die Mehrzahl. */
const MEHRZAHL = { rechnung: "Rechnungen", antrag: "Anträge", urlaubsantrag: "Urlaubsanträge", mahnung: "Mahnungen", aufgabe: "Aufgaben", projekt: "Projekte", bett: "Betten", beleg: "Belege", tankbeleg: "Tankbelege", nachweis: "Nachweise", leistungsnachweis: "Leistungsnachweise", stunde: "Stunden", tag: "Tage", kunde: "Kunden", fahrzeug: "Fahrzeuge", warnleuchte: "Warnleuchten", schicht: "Schichten", nachtschicht: "Nachtschichten" };
const TAG = /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)s?$/, WANN = /^(?:heute|morgen|ubermorgen|gestern|diese|dieser|nachste|letzte|kommende|woche|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|fruh|noch)$/;
const FRAGE = /^(?:wer|wen|wem|wessen|wo|wohin|woher|wann|was|wie|wieviel|warum|wieso|welche[rsnm]?|ist|sind|hat|haben|gibt|kann|darf)$/, ICH = /^(?:ich|wir|du|ihr|man)$/;
/** Was jemand tut oder ist : davor steht ein Fragewort, wenn sonst niemand da ist. */
const TUT = /^(?:arbeit(?:e|et|en)?|krank|frei|ist|is|hat|habe|fahr(?:e|t|en)?|fehl(?:t|e|en)?|komm(?:t|e|en)?|schlaf(?:t|e|en)?|wohn(?:t|e)?|mach(?:t|e)?|kann|noch|plant|geplant|eingeplant|muss|Urlaub)$/i;
const NACH_AM = /^(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|wochenende|abend|nachmittag|vormittag|mittag|anfang|ende|monatsende|ersten|zweiten|dritten|letzten|nachsten|meisten|besten|liebsten|bahnhof|gleis|telefon|lager|\d.*)$/;
const ZAHL = { ein: 1, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12 };
const ZEHNER = { zwa: 20, dre: 30, vie: 40, fun: 50, sec: 60, sie: 70, ach: 80, neu: 90 };
const MONAT = /^(?:januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember)$/;
/** Ein Tag des Monats in Worten, 1 bis 31. */
const tagZahl = (w) => { const z = zahlWort(w); return z !== null && z >= 1 && z <= 31 && !/^eine?$/.test(platt(w)) ? z : null; };

/** → der Satz, wie er gemeint war (derselbe Text, wenn nichts bewiesen ist). `bezug` : das Gespräch hat schon eine Person, « er » bleibt dann « er ». */
/** MA-3 26.12 : vier Tafeln kannten je einen Teil der Mundart, keine stand vor allen Lesern. Jetzt wird jeder deutsche Satz EINMAL Schriftdeutsch, hier (im Büro nicht : `draussen` false, seine Tafeln lesen die Mundart selbst). Ein Satz einer anderen Sprache und der Text hinter « : » bleiben. */
const NICHT_DEUTSCH = /(?:^|\s)(?:the|my|if|who|what|where|when|with|about|today|tomorrow|please|can't|don't|je|j'ai|mon|les|une|pour|avec|sunt|pentru|este|unde|cand|când|mâine|jest|nie|gdzie|kiedy|jutro|hoy|puedo|donde|cuando|mañana|bir|için|nerede|yarın|bugün|sono|quando|domani|che)(?=[\s?!.,]|$)/iu;
const EINDEUTIG = /(?:^|\s)(?:ich|isch|ick|i|nicht|ned|net|der|die|das|dit|de|und|un|mit|auf|uff|für|wer|wo|wann|wie|was|ist|is|hat|hod|hab|bin|kann|muss|mir|ma|von|vo|vom|am|im|in|zum|heute?|heit|heid|morgen|[\p{L}]*tag)(?=[\s?!.,]|$)/iu;
/** Was erst im ganzen Satz stimmt : « ist net kumma » ist « gekommen », « han i » ist « habe ich », « halb Stunde » ist « halbe Stunde ». */
const feiner = (s0, alt) => { const s = s0.replace(/((?:^|\s)(?:um|ab|bis|halb|viertel\s+(?:nach|vor)|dreiviertel)\s)elfe(?!\p{L})/giu, "$1elf"); return feinerRest(s, alt); };   // « elfe » allein kann ein Name sein
const feinerRest = (s, alt) => (/k[ue]mm?[ae]|komma(?=\s|$)/iu.test(alt) ? s.replace(/((?:^|\s)(?:ist|bin|sind|war|waren)\s(?:(?:(?!\s(?:kann|konnte|muss|will|soll|darf|können|müssen|wollen|möchte)\s)[^,.]){0,40}\s)?)kommen(?=\s*(?:$|[,.!?]))/iu, "$1gekommen") : s).replace(/(^|\s)haben ich(?=\s|$)/giu, "$1habe ich").replace(new RegExp(`((?:^|\\s)${ZW})\\s(?:ge)?kommen\\s(?=${ZW}(?:\\s|$))`, "giu"), "$1 Komma ").replace(/(^|\s)halb Stunde/gu, "$1halbe Stunde").replace(/(^|\s)brauchen wa(?=\s|$)/giu, "$1brauchen wir").replace(/(^|\s)noch a (?=\p{Lu})/gu, "$1noch ein ").replace(/(^|\s)(kein\p{L}*) an (?=\p{Lu})/gu, "$1$2 einen ").replace(/(^|\s)woischt du(?=\s|$)/giu, "$1weißt du").replace(/(^|\s)mitwoch(?=\s|$)/giu, "$1Mittwoch");
/** MA-3 26.12 : was die Tafeln einzeln falsch lesen : « inner Werkstatt », « san hi », « gehn a aus ». */
const vorTafel = (s) => s.replace(/(^|\s)(is|ist|isch|steht|stehen|bin|liegt|war|hängt)\s+inner(?=\s+\p{L}{4,})/giu, "$1$2 in der").replace(/(^|\s)(san|is|isch|sind|ist|sin)\s+hi(?=\s*(?:$|[,.!?]|(?:und|un|ond|aber)\s))/giu, "$1$2 kaputt").replace(/(^|\s)(gehn|gengan|gehen|geht|is|ist|san|sind)\s+a\s+(?=(?:aus|kaputt|leer|alle|weg|nimmer|ned|net|nicht|krank)(?!\p{L}))/giu, "$1$2 auch ").replace(/(^|\s)kloan([aer]*)(?=\s)/giu, (g, v, e) => `${v}${/r$/iu.test(e) ? "Kleiner" : "Kleine"}`).replace(/(^|\s)fi[ae][bw]a(?!\p{L})/giu, "$1Fieber").replace(/(^|\s)(erinner|erinnere|weck|hol|nimm)\s+mi(?=\s)/giu, "$1$2 mich").replace(/(^|\s)um\s+(oans|zwoa|dreie|viere|fünfe|fümfe|sechse|siebene|achte|neune|zehne|elfe|zwölfe)(?=\s*(?:$|[,.!?]|(?!uhr)\p{Ll}))/giu, (g, v, w) => `${v}um ${{ oans: "eins", zwoa: "zwei", fümfe: "fünf" }[w.toLowerCase()] || w.toLowerCase().slice(0, -1)}`).replace(/(^|\s)oruaf[ae]?n?(?!\p{L})|(^|\s)oruf[ae]n?(?!\p{L})/giu, (g, x, y) => `${x || y || ""}anrufen`).replace(/(^|\s)(?:auf|uf|uff)(?:ge)?daucht(?!\p{L})/giu, "$1aufgetaucht").replace(/(^|\s)ei(?:n)?gst[eaä]mpel?[dt](?!\p{L})/giu, "$1eingestempelt").replace(/(^|\s)(er|sie|der|die)\s+a\s+(?=(?:ned|net|nicht|nich|nimmer)(?!\p{L}))/giu, "$1$2 auch ");
const ZW = "(?:\\d+|null|eins?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|\\p{L}*(?:zehn|zig|hundert))";
export function mundartEinmal(text, namen = []) {
  const t = String(text == null ? "" : text); if (NICHT_DEUTSCH.test(t) || !EINDEUTIG.test(t) || t.length > 300) return t;
  const m = /:\s+(?=\S)|["„“«]/u.exec(t), i = m ? m.index : t.length; const s = schriftForm(vorTafel(t.slice(0, i)), { namen }); return `${feiner(s, t)}${t.slice(i)}`;
}
export function gehoertRichten(text, { bezug = false, namen = [], draussen = false } = {}) {
  const roh = (draussen ? mundartEinmal : (s) => s)(pfaelzisch(text, namen), namen).replace(/(^|[^\p{L}\p{N}])(mon|diens?t?|donner|donners|frei|sams|sonn)[ -]tag(?![\p{L}])/giu, (g, v, a, i, alles) => (/^frei$/i.test(a) && /\b(?:ein|einen|kein|keinen|mein|meinen)\s*$/iu.test(alles.slice(0, i + v.length)) ? g : `${v}${{ m: "Mon", d: /^di/i.test(a) ? "Diens" : "Donners", f: "Frei", s: /^sa/i.test(a) ? "Sams" : "Sonn" }[a[0].toLowerCase()]}tag`));   /* MA-1 25.12 : « am donners tag » wurde heute */ if (!roh.trim() || roh.length > 300) return roh;
  const inhalt = /:\s+(?=\S)|["„“«]/u.exec(roh), grenze = inhalt ? inhalt.index : roh.length, kopf = roh.slice(0, grenze), rest = roh.slice(grenze);
  let T = kopf.split(/(\s+)/).filter((x) => x !== "").reduce((l, x) => { if (/^\s+$/.test(x)) { if (l.length) l[l.length - 1].nach = " "; } else { const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/su.exec(x); l.push({ vor: m[1], w: m[2], hin: m[3], nach: "", f: platt(m[2]) }); } return l; }, []);
  if (!T.length) return roh; let neu = false;
  const setz = (i, w) => { if (T[i] && T[i].w !== w) { T[i] = { ...T[i], w, f: platt(w), meins: true }; neu = true; } }, f = (i) => (T[i] ? T[i].f : "");

  // 1 · Ein Wort, das es nicht gibt.
  T.forEach((t, i) => { const w = FEST.get(t.f); if (!w || platt(w) === t.f) return; if (t.f === "sur" && !/^(?:arbeit|baustelle|schicht)/.test(f(i + 1))) return; if (t.f === "at" && T.some((x) => ENGLISCH.test(x.f))) return; setz(i, w); });
  T.forEach((t, i) => { if (t.f === "isch" && T.length < 14 && (VERB_ICH.test(f(i + 1)) || (VERB_ICH.test(f(i - 1)) && !/^(?:arbeit|komm|kann)$/.test(f(i - 1))))) setz(i, "ich"); });
  // 2 · Ein zerteiltes Wort der App, vom längsten zum kürzesten.
  for (let n = Math.min(LANG, T.length); n >= 2; n--) for (let i = 0; i + n <= T.length; i++) {
    const l = T.slice(i, i + n); if (l.slice(0, -1).some((t) => t.hin) || l.slice(1).some((t) => t.vor) || l.some((t) => !t.w || /^\p{Lu}{2,}$/u.test(t.w))) continue;
    const s = l.map((t) => t.w).join(""), w = s.length > 5 ? WORT.get(klang(s)) || WORT.get(klang(s, true)) : null; if (!w || l.some((t) => WORT.get(klang(t.w)) === w)) continue;
    T.splice(i, n, { vor: l[0].vor, w, hin: l[n - 1].hin, nach: l[n - 1].nach, f: platt(w), meins: true }); neu = true;
  }
  // 2b · Ein Name in zwei Stücken : « alba test mann » → « alba Testmann », nur wenn der andere Teil desselben Namens daneben steht (Z0 25.12).
  const teile = namen.map((n) => String(n).split(/\s+/).filter((w) => /^\p{L}{3,}/u.test(w))).filter((l) => l.length > 1);
  if (teile.length) for (let i = 0; i + 1 < T.length; i++) {
    if (T[i].hin || T[i + 1].vor || !f(i) || !f(i + 1)) continue; const s = f(i) + f(i + 1);
    const l = teile.find((n) => n.some((w, j) => platt(w) === s && n.some((v, k) => k !== j && ((platt(v) === f(i - 1) && !T[i - 1].hin) || (platt(v) === f(i + 2) && !T[i + 1].hin)))));
    if (l) { T.splice(i, 2, { vor: T[i].vor, w: l.find((w) => platt(w) === s), hin: T[i + 1].hin, nach: T[i + 1].nach, f: s, meins: true }); neu = true; }
  }
  // 3 · « wie fiel », « wie och », und die Zahl nach dem Wagen (« Kastenwagen ein », « kleine wagen sieben »).
  T.forEach((t, i) => {
    if (t.f === "wo" && i && !T[i - 1].hin && !t.hin.includes("?") && /^(?:(?:ue|u)?ber)?(?:naechste|nachste|nechste|naxte|kommende|diese|letzte|vorige)[rn]?$/.test(f(i - 1)) && !/^(?:ist|sind|war|waren|ich|wir|er|sie|es|man|der|die|das|gibt|hat|haben|kann|muss|liegt|steht|wohnt|noch)$/.test(f(i + 1))) setz(i, "Woche");   // Z0 25.12 : « wer hat nächste wo urlaub »
    if (t.f === "wie" && /^(?:fiel|fil|vil|fill|viehl|fiele)$/.test(f(i + 1))) setz(i + 1, "viel"); if (t.f === "wie" && /^(?:och|oh|ohch)$/.test(f(i + 1))) setz(i + 1, "hoch");
    if (/^kleine?$/.test(t.f) && f(i + 1) === "wagen" && ZAHL[f(i + 2)]) { T.splice(i, 2, { ...T[i + 1], vor: t.vor, w: "Kleinwagen", f: "kleinwagen" }); neu = true; }
  });
  T.forEach((t, i) => { if (/^(?:kastenwagen|kleinwagen|kombi|bus)$/.test(t.f) && ZAHL[f(i + 1)] && !(f(i + 1) === "ein" && f(i + 2) && !WANN.test(f(i + 2)))) setz(i + 1, String(ZAHL[f(i + 1)])); if (t.f === "doppel" && /^(?:gebucht|geplant|eingeplant|belegt)$/.test(f(i + 1))) setz(i, "doppelt"); });
  const eins = (i, n, w) => { T.splice(i, n, { ...T[i + n - 1], vor: T[i].vor, w, f: platt(w), meins: true }); neu = true; };
  for (let i = 0; i + 2 < T.length; i++) if (ZAHL[f(i)] > 0 && ZAHL[f(i)] < 10 && f(i + 1) === "und" && /^(?:zwan|drei|vier|funf|sech|sieb|acht|neun)[zs]+ig(?:st(?:er|en|e|a))?$/.test(f(i + 2))) eins(i, 3, `${ZEHNER[f(i + 2).slice(0, 3)] + ZAHL[f(i)]}${/ig$/.test(f(i + 2)) ? "" : "."}`);   // « swei und vierzig » → 42
  for (let i = 0; i + 1 < T.length; i++) { const z = ZAHL[f(i)]; if (z > 0 && z < 10 && f(i + 1) === "hundert") eins(i, 2, String(z * 100)); else if (z > 2 && z < 10 && f(i + 1) === "zehn" && /^(?:euro|uhr)$/.test(f(i + 2))) eins(i, 2, String(10 + z)); else if (f(i) === "g" && /^(?:25|funfundzwanzig)$/.test(f(i + 1))) eins(i, 2, "G25"); }
  // « von vier bis acht januar » → « vom 4. januar bis 8. januar » ; « bis neunzehn februar » → « bis 19. februar » ; « letzte monat » → « letzten Monat ».
  T.forEach((t, i) => {
    if (MONAT.test(t.f) && i && tagZahl(f(i - 1)) && !T[i - 1].hin && (i === 1 || /^(?:bis|vo[nm]|am|ab|seit|und|den|zum|fur)$/.test(f(i - 2)))) { const m = t.w, z = tagZahl(f(i - 1)); if (f(i - 2) === "bis" && /^vo[nm]$/.test(f(i - 4)) && tagZahl(f(i - 3))) { setz(i - 4, "vom"); setz(i - 3, `${tagZahl(f(i - 3))}. ${m}`); } else if (f(i - 2) === "von") setz(i - 2, "vom"); setz(i - 1, `${z}.`); }
    if (t.f === "monat" && /^(?:diese|letzte|nachste|vorige)$/.test(f(i - 1))) setz(i - 1, `${T[i - 1].w}n`); if (t.f === "jahr" && /^(?:diese|letzte|nachste|voriges?)$/.test(f(i - 1)) && !/s$/.test(f(i - 1))) setz(i - 1, `${T[i - 1].w}s`);
  });
  // MA-1 25.12 · Wer Deutsch lernt, stellt « ich » vor das Verb : « wieviel stunden ich habe », « wo ich muss arbeiten », « wieviel urlaub mir bleibt ».
  if (/^(?:wie|wieviele?|wann|wo|wohin|was|welche[rsnm]?|warum|mit)$/.test(f(0)) && !/^(?:sag|sagt|weisst)$/.test(f(0))) for (let i = 1; i + 1 < T.length; i++) if (f(i) === "ich" && /^(?:habe?|muss|bin|arbeite|kann|soll|fahre?|bekomme|kriege?|darf)$/.test(f(i + 1)) && !T.slice(0, i).some((t) => t.hin || /^(?:habe?|muss|bin|arbeite|kann|soll|ist|sind|hat|kommt|geht)$/.test(t.f)) && !T[i].hin) { const a = T[i].w, b = T[i + 1].w; setz(i, b); setz(i + 1, a); break; }
  if (/^wie/.test(f(0)) && f(T.length - 1) === "bleibt" && f(T.length - 2) === "mir") { const n = T.length; setz(n - 2, "habe"); setz(n - 1, "ich"); T[n - 1].nach = " "; T.push({ vor: "", w: "noch", hin: T[n - 1].hin, nach: "", f: "noch" }); T[n - 1].hin = ""; }
  T.forEach((t, i) => { if (t.f === "woch" && /^(?:letzte|nachste|diese|kommende|ganze|die|de|d|der|dr)$/.test(f(i - 1))) setz(i, "Woche"); if (/^ville?$/.test(t.f) && f(i - 1) === "wie") setz(i, /(?:en|er|e)$/.test(f(i + 1)) ? "viele" : "viel"); });
  T.forEach((t, i) => { if (t.f === "ick" && !T.some((x) => x.f === "ich")) setz(i, "ich"); });
  // 4 · Ein richtiges Wort am falschen Platz : die Nachbarn beweisen es.
  const hat = (re) => T.some((t) => re.test(t.f));
  T.forEach((t, i) => {
    const v = f(i - 1), d = f(i + 1);
    if (/^schickt(?:en)?$/.test(t.f) && (/^(?:nacht|fruh|spat|tag|keine?|meine?|deine?|eine|neue|nachste|welche|die|der|von|an)$/.test(v) || TAG.test(v))) { const w = t.f === "schickt" ? "Schicht" : "Schichten"; if (/^(?:nacht|fruh|spat|tag)$/.test(v)) { setz(i - 1, `${v === "fruh" ? "Früh" : v === "spat" ? "Spät" : v === "tag" ? "Tag" : "Nacht"}${w.toLowerCase()}`); T[i].weg = true; neu = true; } else setz(i, w); }
    if (t.f === "hoffen" && !hat(/^wir$/)) setz(i, "offen");
    if (t.f === "kran" && !(v === "wegen" && hat(/^(?:verzoger\w*|gewartet|warte\w*|gestanden|stillstand|minuten?|stunden?|gesperrt|spater|baustelle)$/)) && !/^(?:der|den|dem|des|ein|einen|einem|eines|mit|beim|am|zum|fur|auto|mobiler?|welcher|grosser?|ohne|pro)$/.test(v) && !hat(/^(?:lager|miet\w*|bestell\w*|tonnen|liefer\w*|aufgaben?|termin)$/) && !/^(?:pruf\w*|pruef\w*|abhol\w*|abbau\w*|aufbau\w*|wart\w*|bestell\w*|repar\w*|reinig\w*)$/.test(d) && !/^(?:brauch\w*|kein|keinen|neuer?|neuen)$/.test(v) && !(!v && /^(?:komm\w*|kaputt|defekt|steht|fahrt|fahr\w*|geht|ist|fehlt|fallt|dreht|weg|in|auf|nach|fur)$/.test(d))) setz(i, "krank");   // MA-3 25.12 : « Kran kommt Donnerstag », « Kran kaputt » : vorn im Satz ist es der Kran
    if (t.f === "unterschreibe" && v === "nicht") setz(i, "unterschrieben");
    if (t.f === "bezahl" && !hat(ICH)) setz(i, "bezahlt");
  });
  T.forEach((t, i) => { if (t.f === "rechnen" && (/^(?:welche|die|offene[nr]?|alle|viele?)$/.test(f(i - 1)) || (/^(?:schreib|mach|erstell)e?$/.test(f(i - 1)) && f(i + 1) === "fur") || /^(?:schreiben|schicken)$/.test(f(i + 1)))) setz(i, /^(?:schreib|mach|erstell)e?$/.test(f(i - 1)) ? "Rechnung" : "Rechnungen"); });
  T = T.filter((t) => !t.weg);
  // 5 · Das Fragewort am Anfang : « am morgen arbeite », « wär arbeit am montag », « er ist frei am samstag », « wohl schläft dario ».
  const frei1 = !T.slice(1).some((t) => FRAGE.test(t.f) && !/^(?:ist|sind|hat|haben|kann|darf|gibt)$/.test(t.f)) && !hat(ICH), rest1 = T.slice(1, 5).some((t) => TUT.test(t.f)), name = T.slice(1).some((t) => !t.meins && /^\p{Lu}/u.test(t.w) && !WORT.has(klang(t.w)) && !TAG.test(t.f) && !TUT.test(t.f));
  if (T.length > 1 && frei1 && rest1 && !name) {
    const a = f(0), b = f(1);
    if (a === "am" && !NACH_AM.test(b)) setz(0, "wer"); else if (/^(?:war|wehr|ver|wea)$/.test(a) && (a !== "war" || /ä/i.test(T[0].w.normalize("NFC"))) && !/^(?:es|das|dann|schon)$/.test(b)) setz(0, "wer");
    else if (a === "er" && !bezug && /^(?:ist|hat|arbeit(?:e|et)?|fahrt|kommt)$/.test(b) && !hat(/^(?:im|in|auf|bei|und)$/)) setz(0, "wer");
  }
  if (f(0) === "wohl" && /^(?:arbeit|ist|sind|schlaf|wohn|steh|bin|muss)/.test(f(1))) setz(0, "wo");
  // 6 · Die Endung, die niemand gehört hat. Nur im kurzen Satz : im langen steht das Wort oft anders.
  const w0 = f(0), viele = /^(?:welche|wieviele?)$/.test(w0) || (w0 === "wie" && /^viele?$/.test(f(1))) || hat(/^(?:belege|leute|nachweise|tankbelege|leistungsnachweise)$/);
  if (T.length <= 9) T.forEach((t, i) => {
    const v = f(i - 1), nah = /^(?:viele?|wieviele?|welche|alle|offene)$/.test(v);
    if (nah && MEHRZAHL[t.f] && !(v === "welche" && /^(?:ist|war|wird|wurde|hat|muss|soll|kann|darf|fehlt|steht|liegt|wartet|kommt|geht|läuft|lauft|endet|gehört|gehort|beginnt|dauert)$/.test(f(i + 1)))) setz(i, MEHRZAHL[t.f]);   /* « welche Rechnung ist am längsten offen » fragt nach einer (S2 26.12) */ if (t.f === "tag" && f(i + 1) === "urlaub" && !/^(?:ein|einen|1|halbe[nr]?|diese[nr]?|der|den)$/.test(v)) setz(i, "Tage"); if (/^tankbelege?$/.test(t.f) && /^(?:der|ein|einen|den)$/.test(v)) setz(i, "Tankbeleg");
    if (/^fehle?$/.test(t.f) && !hat(ICH)) setz(i, viele ? "fehlen" : "fehlt");
    if (!hat(ICH) && (t.f === "arbeite" || (t.f === "arbeit" && (/^(?:wer|wo|wann)$/.test(w0) || f(i + 1) === "wo") && !/^(?:die|der|keine|meine|viel|eine|zur|bei|fur|nach|unser)$/.test(v)))) setz(i, viele && w0 !== "wer" ? "arbeiten" : "arbeitet");
    if (/^schlaf(?:e|t)?$/.test(t.f) && !/ä/i.test(t.w) && !hat(ICH) && !/^woll/.test(v)) setz(i, hat(/^leute$/) ? "schlafen" : "schläft");
    if (w0 === "wer" && /^fahre?$/.test(t.f)) setz(i, "fährt"); if (viele && t.f === "laufe") setz(i, "laufen"); if (w0 === "welche" && i === 2 && t.f === "ist" && Object.values(MEHRZAHL).includes(T[1].w)) setz(i, "sind");
  });
  return neu ? T.map((t) => `${t.vor}${t.w}${t.hin}${t.nach}`).join("") + rest : roh;
}
