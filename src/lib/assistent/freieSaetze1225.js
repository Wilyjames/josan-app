// ============================================================
//  JOSAN · FREIE SÄTZE IM BÜRO (MA-1, 25.12.2026, nach den Sätzen von Z0). PUR, ohne Datum und ohne Daten.
//  Niemand sagt seine Frage wie im Katalog : « wo brennts montag », « hat der Dario den gelben Schein schon abgegeben oder nicht ».
//  Eine Zeile ist eine Frage : jede Gruppe muss im Satz stehen, egal wo ; steht ein Wort aus « nie » darin, gilt die Zeile nicht. Kein ganzer Satz steht hier.
//  Ein neues Wort für dieselbe Sache kommt in die Gruppe, nicht in eine neue Zeile.
// ============================================================
import { normalisieren } from "./lesehilfe.js";
import { mundart } from "./mundart1225.js";

const flach = (t) => ` ${normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss")).replace(/[^a-z0-9]+/g, " ").trim()} `;
const TAG = "heute|morgen|ubermorgen|gestern|vorgestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|wochenende|woche", WER = "wer|jemand|einer|irgendwer|irgendjemand|leute|welche", AUTO = "(?:bus|kombi|kasten|kastenwagen|kleinwagen|transporter|sprinter|wagen|auto|fahrzeug) \\d+";
const SCHEIN = "krankmeldung|krankmeldungen|krankenschein|krankschreibung|gelbe[nrs]? (?:schein|zettel)|attest|au|bescheinigung", KLEID = "(?:warn|regen|winter)?(?:jacken?|westen?|hosen?)|helme?|handschuhe?|stiefel|schuhe?|sicherheitsschuhe";
/** « Er hat sie abgegeben » ist eine Nachricht, « hat er sie abgegeben » eine Frage. */
const FRAGT = "^ (?:und |aber |also |hey |servus )?(?:hat|ist|sind|haben|wurde|kam|war)\\b|\\?|\\boder (?:nicht|noch nicht|wieder nicht|doch nicht)\\b|\\bob\\b";
const PERSON = "PERSON", KUNDE = "KUNDE", ORT = "ORT", HAUS = "HAUS";
/** [Frage, Gruppen, nie, { nur : Profile, dazu : Wort für den Leser, statt : [weg, neu], frage : nie ein Auftrag, vor : auch vor den genauen Regeln }] */
const ZEILEN = [
  // Plan
  ["plan-f31", ["brennt|brennts|brenzlig", `${TAG}|einsatz|plan|baustellen?`], "lampe|licht|feuer"],
  ["plan-f8", ["fahrern?", "urlaub|krank|abwesend"], "antrag|antrage|welcher|fehlt"],
  ["plan-f29", ["genug|genugend|ausreichend", "leute|mann|personal|personen"], "betten?|autos?|platze?|platz|wagen|projekt|projekte|auftrag"],
  ["plan-f16", [PERSON, "PERSON2", "zusammen|miteinander|gemeinsam", "gearbeitet|arbeiten|schicht|baustelle|eingeteilt|geplant"], "auto|wagen|zimmer|wohnen|fahren"],
  ["plan-f21", ["zweimal|doppelt|gleichzeitig|2 mal|zwei mal", "geplant|eingeplant|eingeteilt|verplant"], "auto|wagen|bett|betten"],
  ["plan-f20", ["fehlt|fehlen|ohne", "aufsicht|sicherungsaufsicht|sakra"], `unterschrift|${PERSON}`],
  ["plan-f10", ["plan|wochenplan|einsatzplan", "anders|geandert|verandert|umgestellt", "seit|was|gestern"], "trag|bitte andern|muss ich|neu machen", { frage: true }],
  ["plan-f22", [`${WER}|${PERSON}`, "angekommen|vor ort|anzumelden|eingestempelt", `heute|gerade|schon|baustelle`], "konto|passwort|app anmelden|kunde|bestellung|nachricht|paket", { frage: true }],
  ["plan-f3", ["bahnubergang|bahnubergangs?schein|bup", "kann|konnte|frei|verfugbar", TAG], "", { dazu: "BÜP" }],
  ["plan-f8", [PERSON, "krank|krankgeschrieben|gesund|gesundgeschrieben", "wie lange?|bis wann|ab wann|wann"], "stunden|tage war|oft"],
  ["plan-f40", [WER, "meisten|top|ersten funf|ersten drei|spitze", "geschrubbt|geackert|malocht|geschuftet|gerackert|geschafft|geschuftet"], "auto|sprit"],
  // Leute
  ["pers-f30", ["telefon|telefonnummer|handynummer|handynr|telefonnr|rufnummer|nummer|handy", PERSON], "schick\\w*|sende?|losch\\w*|auftrag|personalnummer|kennzeichen|konto|neue|andern|geandert|trag|eintragen|startpasswort|notfall|ans telefon|am telefon|ans handy", { dazu: "telefon", frage: true }],
  ["pers-f22", [PERSON, SCHEIN, "abgegeben|eingereicht|geschickt|gebracht|vorgelegt|da|angekommen|hochgeladen", FRAGT], "", { frage: true }],
  ["pers-f6", ["krankmeldung|krankmeldungen", "reingekommen|eingegangen|neue?|reinkommen|gekommen", "heute|gestern|schon|neue?"], `${PERSON}|schreib|trag`, { frage: true }],
  ["pers-f6", ["antrag|antrage|antragen", "liegt|liegen|offen|offene|wartet|warten"], `tank\\w*|kunde|${PERSON}|vorschuss|nachtrag`],
  ["lohn-f11", ["stundenzettel|stundennachweise?", "alle|vollstandig|komplett|fehlt|fehlen", "da|vorhanden|abgelegt|fehlt|fehlen"], PERSON, { nur: ["master", "chefin", "verwaltung"], frage: true }],
  ["pers-f32", [WER, "fehlt|gefehlt|ausgefallen", "ofter|oft|haufig|haufigsten"], "ln|unterschrift|leistungsnachweise?|auto"],
  ["pers-f30", ["adresse|adress|anschrift|wohnadresse", PERSON], "neue?|ander|andern|trag|geandert|baustelle|schick\\w*|sende?|raus|nemm|nimm|losch\\w*|jetzt|stimmt|unterkunft|haus", { dazu: "adresse", frage: true }],
  ["pers-f14", [PERSON, "darf|kann|ist", "sicherungsaufsicht|aufsicht|sakra|sicherungsposten|bup"], `${TAG}|eingeteilt|geplant|wo|wann|telefon`, { nur: ["einsatzleiter", "teamleiter"], frage: true }],   // die Nachweise sehen beide nicht, die Funktion schon
  ["pers-f31", [PERSON, "darf|kann|ist", "sicherungsaufsicht|aufsicht|sakra|sicherungsposten|bup"], `${TAG}|eingeteilt|geplant|wo|wann|telefon`, { frage: true }],
  ["pers-f15", [PERSON, "angefangen|eingetreten|eingestellt|dazugekommen|eintritt|eintrittsdatum", "wann|seit|datum|eintritt|eintrittsdatum"], "schicht|heute|gestern"],
  ["pers-f9", ["wie ?viele?", "angestellt|beschaftigt|festangestellt"], "kunde|teilzeit|minijob"],
  ["pers-f38", [KLEID, "xs|s|m|l|xl|xxl|xxxl|3xl|4xl|3[6-9]|4\\d|5\\d|grosse", "da|dahaben|haben|gibt|lager|vorratig|noch"], `bekommt|gib|${PERSON}|ausgeben|brauche`, { frage: true }],
  // Aufgaben, Meldungen
  ["koo-f20", ["aufgaben?|auftrage bekommen", PERSON, "fertig|erledigt|geschafft|abgehakt", FRAGT], "gib|weiter|haken", { statt: [/\b(?:seine[nrs]?|ihre[nrs]?|die|von|letzte[rn]?|diese[rn]?|woche)\b/giu, ""], frage: true }],
  ["kom-f20", [`${WER}|alle|keiner`, "nachricht|mitteilung|rundschreiben", "reagiert|gelesen|geantwortet|gesehen|bestatigt"], "kunde", { frage: true }],
  ["sys-f1", ["warteschlange|haengt fest|warteliste vom server"], "bett|betten"],
  ["sys-f20", [PERSON, "nachricht|nachrichten|benachrichtigung|benachrichtigungen|push|mitteilungen", "keine|nicht|nichts|abgeschaltet|ausgeschaltet", "kommt|kommen|bekommt|abgeschaltet|ausgeschaltet|eingestellt"], "kunde", { nur: ["master"], frage: true }],
  ["qm-f14", [`${WER}|was|etwas`, "gemeldet", "draussen|baustelle|baustellen|heute"], `krank|sich|angemeldet|${PERSON}`, { nur: ["qm"], frage: true }],
  ["koo-f21", [`${WER}|was|etwas`, "gemeldet", "draussen|baustelle|baustellen"], `krank|sich|angemeldet|${PERSON}`, { frage: true }],
  // Qualität
  ["qm-f15", ["kontrollieren|kontrolliert|kontrollen|kontrolle", "wo|welche|baustellen?", "nicht|fehlt|fehlen|noch"], "fuhrerschein|wirksamkeit|fuhrerscheine", { nur: ["qm", "chefin", "master"] }],
  ["qm-f9", ["audit", "wann|termin|datum"], "letzte[ns]?|war"],
  ["qm-f20", ["baustelle|baustellen", "schlecht\\w*|schlimm\\w*"], "marge|wetter|geld", { nur: ["qm"] }],
  // Projekte, Kunden, Geld
  ["pro-f3", ["projekte?n?|auftrage?n?", "ruder|uber (?:dem )?soll|uberzogen|uberschritten"], ""],
  ["pro-f20", ["wie lange?|bis wann|wann", "dauert|lauft|fertig|vorbei|beendet", ORT, "baustelle|noch"], `${PERSON}|schicht|pause|lohn|fahrt|urlaub|krank`],
  ["pro-f8", ["angebote?", "antwort|zusage|absage|ruckmeldung|draussen"], "schreib|erstell|neues|schick"],
  ["pro-f7", [KUNDE, "geplant|eingeplant|ansteht|vor"], "rechnung|stunden|mahnung"],
  ["wi-f10", [KUNDE, "limit|zahlungsziel|zahlungsmassig|kreditlimit"], ""],
  ["pro-f20", ["projekt\\w*|auftrag", "luft|spielraum|puffer", "stunden|stundenmassig|budget|noch"], "welche|resturlaub"],
  ["pro-f20", ["[ap] \\d{3,6}|9\\d{3}", "wann", "fertig|zu ende|ende|abgeschlossen|frist"], "", { statt: [/(^|\s)(?:die|der|das|projekt)?\s*(9\d{3})\b/iu, "$1P-$2"] }],
  // Fuhrpark, Fahrten
  ["fz-f23", [AUTO, "zuletzt|vorher|davor|als letzter?", "gehabt|hatte|gefahren|fuhr"], "", { vor: true }],
  ["fz-f6", ["schlussel|schlussels", AUTO, "wer|hat"], "ersatzschlussel|nachmachen", { vor: true }],
  ["fz-f13", ["werkstatt|reparatur|reparaturen", "kostet|kosten|gekostet|bezahlt|ausgegeben"], `voranschlag|${AUTO}`],
  ["fz-f4", [PERSON, "darf|durfte", "fahren|bus|kombi|auto|wagen"], "heute|morgen|urlaub"],
  ["fz-f8", [AUTO, "wo", "steht|parkt|abgestellt"], "wer"],
  ["fg-f21", ["zwei|2|mehrere", "selben|gleichen|demselben", "auto|wagen|bus|fahrzeug"], "zimmer|bett"],
  ["fg-f1", ["fahrt|fahren", TAG, "jemand|einer|irgendwer|uberhaupt"], `urlaub|krank|nicht|${AUTO}|${PERSON}`, { nur: ["fahrgemeinschaft"] }],
  ["fuel-f4", ["sprit|diesel|tanken|kraftstoff|benzin", "ausgegeben|gekostet", "woche|monat|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|jahr"], `${PERSON}|${AUTO}|vergleich|mehr|weniger|meisten`],
  // Unterkunft, Material
  ["unt-f2", [HAUS, "betten?|zimmer|platze?", "leere?|freie?n?|unbelegte?|ubrig"], "trag|buch", { frage: true }],
  ["unt-f3", [PERSON, "zimmer|bett|unterkunft|haus|wohnung", "raus|ausgezogen|abgereist|weg", FRAGT], "trag|schick", { frage: true }],
  ["mat-f25", ["bestellung|bestellt|bestellte", "gekommen|angekommen|geliefert|eingetroffen|da", FRAGT], "stiefel fur", { frage: true }],
].map(([id, muss, nie, o = {}]) => ({ id, muss: muss.map(re), nie: nie ? re(nie) : null, ...o }));
function re(q) { return /^\^|\\b/.test(q) ? new RegExp(q) : new RegExp(` (?:${q}) `); }

const teile = (l) => new Set((l || []).flatMap((n) => flach(n).trim().split(" ")).filter((w) => w.length > 2 && !/^\d+$/.test(w)));
/** Der flache Satz ; wer, welcher Kunde und welches Haus darin stehen, steht als Zeichen am Ende. Ein Wort aus dem Namen eines Hauses (« Pension Probe ») ist keine Person. */
function zeichen(text, woerter) {
  let f = flach(text); const w = woerter || {}, ganz = (l) => (l || []).some((n) => { const k = flach(n); return k.trim().length > 3 && f.includes(k); });
  const haus = ganz(w.haeuser), kunde = ganz(w.kunden) || (w.kunden || []).some((n) => /^kunde /i.test(n) && f.includes(flach(n).replace(" kunde ", " kunden "))), weg = new Set([...(haus ? teile(w.haeuser) : []), ...teile(w.baustellen), ...(kunde ? teile(w.kunden) : [])]);
  const leute = teile(w.personen), da = new Set(f.trim().split(" ").map((x) => (leute.has(x) ? x : x.endsWith("s") && leute.has(x.slice(0, -1)) ? x.slice(0, -1) : "")).filter((x) => x && !weg.has(x)));
  const wen = (w.personen || []).filter((n) => flach(n).trim().split(" ").some((x) => da.has(x)));
  if (/\?/.test(String(text))) f += "? "; if (wen.length) f += `${PERSON} `; if (da.size > 1 && wen.length > 1) f += "PERSON2 "; if (kunde) f += `${KUNDE} `; if (haus) f += `${HAUS} `; if ([...teile(w.baustellen)].some((x) => x.length > 4 && !/^(?:bahnhof|strecke|tunnel|gleis|brucke|baustelle)$/.test(x) && f.includes(` ${x} `))) f += `${ORT} `;
  return f;
}
const passt = (z, f) => z.muss.every((r) => r.test(f)) && !(z.nie && z.nie.test(f));
/** → « ⇢Frage Satz » oder null. */
export function freieFrage(text, woerter = null, drole = null, nurVor = false) {
  const t = String(text == null ? "" : text).trim(); if (!drole || t.length < 6 || t.length > 260 || t.startsWith("⇢")) return null;
  const f = zeichen(t, woerter), z = ZEILEN.find((x) => (!nurVor || x.vor) && (!x.nur || x.nur.includes(drole)) && passt(x, f)); if (!z) return null;
  return `⇢${z.id} ${z.dazu ? `${z.dazu} ` : ""}${z.statt ? t.replace(z.statt[0], z.statt[1]).replace(/\s+/g, " ").trim() : t}`;
}
/** Diese Sätze klingen für den Leser der Aufträge wie einer (« bestellung … gekommen oder nicht » bestellte nach) : sie fragen nur. Ohne die Namen gelesen : jedes Wort darf der Name sein. */
export const istFreieFrage = (text) => { const f = `${zeichen(mundart(text), null)}${/\?/.test(String(text)) ? "" : ""}${PERSON} `; return ZEILEN.some((z) => z.frage && z.muss.every((r) => r.test(f)) && !(z.nie && z.nie.test(f.replace(PERSON, "")))); };

const TAGNAME = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|heute|morgen|übermorgen|gestern", MONATE = "januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember", NEIN = "(?:ne+|nein|nö|äh+|ah na|na|quatsch|falsch|sorry|halt|moment|stopp)";
const BESSER = [TAGNAME, MONATE].map((l) => new RegExp(`\\b(${l})\\b([^,.?!]{0,30}?)[,.]?\\s+(?:${NEIN}[,.]?\\s+)+(?:(?:warte|quatsch|doch|nicht|am|den|im|ich mein(?:e|te)?)[,.]?\\s+)*(${l})\\b(?:,?\\s+(?:mein(?:e|te)? ich|natürlich))?`, "giu"));
/** Wer sich verbessert, meint das Letzte : « am Montag draußen, ne, Dienstag mein ich » → « am Dienstag draußen ». */
export const verbessert = (text) => BESSER.reduce((t, r) => t.replace(r, "$3$2"), String(text == null ? "" : text));
