// JOSAN · BERLINISCH FÜRS BÜRO (A6, 25.12.2026) : « bruno wieda jesund ab montach » → « bruno wieder gesund ab montag ». Aus dem Bericht wily-fehler/passage3-train43 :
// die Regeln für Aufträge und Fragen lesen Hochdeutsch ; ein Wort im Dialekt hielten sie für einen Personennamen. Hier wird nur das Wort übersetzt, nie der Sinn.
// PUR. Namen (Personen, Orte) bleiben, wie sie sind ; ohne ein deutliches Dialektwort kommt der Satz unverändert zurück.
const WORT = {
  ick: "ich", icke: "ich", ooch: "auch", wat: "was", dit: "das", det: "das", allet: "alles", uff: "auf", uffn: "auf den", uffm: "auf dem", nu: "nun", nüscht: "nichts", nischt: "nichts", keena: "keiner", keene: "keine", keen: "kein", eena: "einer", eene: "eine", zwee: "zwei",
  wieda: "wieder", jarnich: "gar nicht", jar: "gar", nich: "nicht", imma: "immer", ihrn: "ihren", ihrm: "ihrem", meen: "mein", meene: "meine", seen: "sein", seene: "seine", ooge: "auge", kieken: "schauen", kiek: "schau", loofen: "laufen", looft: "läuft", koofen: "kaufen", koof: "kauf", jekooft: "gekauft",
  jibts: "gibt es", jibt: "gibt", jib: "gib", jeben: "geben", jebn: "geben", jeht: "geht", jehts: "geht es", jeh: "geh", jehn: "gehen", jing: "ging", jut: "gut", jute: "gute", jutschreibn: "gutschreiben", jutschreiben: "gutschreiben", jleich: "gleich", janz: "ganz", janze: "ganze", jeld: "geld", jenau: "genau", jern: "gern", jerne: "gerne", jestern: "gestern", morjen: "morgen", übamorjen: "übermorgen",
  un: "und", is: "ist", isn: "ist", jetz: "jetzt", ne: "eine", nen: "einen", tach: "tag", de: "den", grösse: "größe", jrösse: "größe",
  rin: "rein", rinn: "rein", rinjeben: "eintragen", drann: "dran", ufgabe: "aufgabe", ufgaben: "aufgaben", stundn: "stunden", halbn: "halben", nächstn: "nächsten", drittn: "dritten", zweetn: "zweiten", erstn: "ersten", bestn: "besten", wissn: "wissen", ansetzn: "ansetzen", legn: "legen", sagn: "sagen", schreibn: "schreiben",
  jesund: "gesund", frohet: "frohes", schönet: "schönes", neuet: "neues", altet: "altes", lieba: "lieber", nochma: "nochmal", een: "ein", eenen: "einen", aba: "aber", isses: "ist es", zeuchnis: "zeugnis", zeuchnisse: "zeugnisse", freitach: "freitag", wa: "wir", jekricht: "bekommen", kricht: "bekommt", krichst: "bekommst",
};
/** Diese allein sagen noch nichts : ein Name, ein Kürzel oder ein Wort, das es auch im Hochdeutschen gibt. */
const ZU_KURZ = new Set(["ran", "wa", "een", "eena", "eene", "seen", "rin", "un", "is", "isn", "jetz", "ne", "nen", "tach", "de", "grösse", "koof", "jern", "nich", "nu", "aba"]);
const MUSTER = /^(?:\p{L}*(?:stach|ntach|itach|tachs|zich|trach)|j[lr]\p{L}{2,}|\p{L}+überjang|\p{L}*zeuchnis\p{L}*)$/u, JE = /^(?:ab|an|aus|ein|um|zu|auf|vor|weg|frei|nach|zurück)?je(?!d|man|mal|tz|weil|n|w|ans|ep|gl|her|s|v)\p{L}{2,}$/u;
const klar = (w) => (WORT[w] && !ZU_KURZ.has(w)) || MUSTER.test(w) || JE.test(w);
const vorne = (alt, neu) => (/^\p{Lu}/u.test(alt) ? neu[0].toUpperCase() + neu.slice(1) : neu);
function einWort(w) {
  const k = w.toLowerCase(); if (WORT[k]) return vorne(w, WORT[k]); let x = k;
  if (/(?:mon|diens|donners|frei|sams|sonn|mit|vormit|nachmit|feier|wochen)t?ach(?:s)?$/u.test(x)) x = x.replace(/tach(s?)$/u, "tag$1");
  x = x.replace(/^(antr|vertr|betr|auftr)ach$/u, "$1ag").replace(/zich$/u, "zig").replace(/^wech$/u, "weg").replace(/ündicht$/u, "ündigt").replace(/ledicht$/u, "ledigt").replace(/überjang$/u, "übergang").replace(/^j(?=[lr])/u, "g");
  if (JE.test(x) || /^jesundh/u.test(x)) x = x.replace(/^((?:ab|an|aus|ein|um|zu|auf|vor|weg|frei|nach|zurück)?)je(?=\p{L}{2,})/u, "$1ge");
  x = x.replace(/gejeb(e?n)$/u, "gegeben");
  if (/(?:geb|bestell|schreib|leg|setz|trag|hol|schick|mach|schmeiß|lösch|brauch|streich|liefer|räum|häng|sprech|nehm|ruf|prüf)n$/u.test(x)) x = x.replace(/n$/u, "en");
  if (/^(?:warnleucht|liegn)/u.test(x)) x = x.replace(/leuchtn$/u, "leuchten").replace(/^liegn$/u, "liegen");
  return x === k ? w : vorne(w, x);
}
/** Le même texte en allemand courant ; `namen` : les mots à laisser (personnes, lieux). */
export function hochdeutsch(satz, namen = []) {
  const s = String(satz || ""), fest = new Set((namen || []).flatMap((n) => String(n || "").toLowerCase().split(/[^\p{L}]+/u)).filter(Boolean));
  if (!(s.match(/\p{L}+/gu) || []).some((w) => !fest.has(w.toLowerCase()) && klar(w.toLowerCase()))) return s;
  return s.replace(/\p{L}+/gu, (w) => (fest.has(w.toLowerCase()) ? w : einWort(w))).replace(/(^|\s)(schreib|sag|zeig|ruf|schieb|meld|kiek|schau|antworte?|ihm|ihr|mir) ma(?=\s)/giu, "$1$2 mal").replace(/(^|[\s,])eine (?=(?:wart(?:e|et)?|moment|halt|quatsch|stopp|doch|lieber|besser|falsch)(?!\p{L}))/giu, "$1ne ").replace(/\s+/gu, " ").trim();
}
