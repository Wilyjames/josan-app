// ============================================================
//  JOSAN · UNE PHRASE → UNE QUESTION DU CATALOGUE ET SES CASES (S1-FRAGEN, 23.12.2026 ; V5 §6). PUR.
//  erkennen(text, { woerter, jetzt, ma, vorher }) → null | { id, zeit, person, baustelle, kunde, fahrzeug, artikel, haus, auftrag, offen, verstanden }
//   · la phrase du catalogue elle-même (six langues) est reconnue mot pour mot (KATALOG_SAETZE, donné par l'appelant) ;
//   · sinon par les idées de begriffe.js ; les noms de la maison sont retirés d'abord, pour qu'un chantier « Bahnhof Ruhe » ne parle pas de repos ;
//   · une suite (« und am Samstag? ») reprend la question d'avant avec la case nouvelle ;
//   · un ordre (« Fordere … an ») n'est jamais pris pour une question : null.
//  Rien n'est inventé : deux personnes possibles → `offen`, et la réponse demande laquelle.
// ============================================================
import { normalisieren, datumAus, kwAus, monatVon, relativesDatum } from "../../lesehilfe.js";
import { zeitAus, fastGleich, VERBEN } from "../../grammatik.js";
import { zeitLuecken } from "./zeitStueck1225.js";
import { berlinTag, berlinTagPlus, isoWeek, isoJahr } from "../../../dates.js";
import { deutscheFeiertage } from "../../../lohn.js";
import { spanneLesen } from "./zeitSpanne1224.js";
import { BEGRIFFE, MUSTER } from "./begriffe.js";

export const flach = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss"));
export const teile = (t) => flach(t).split(/[^a-z0-9]+/).filter(Boolean);
const NUR_ZEIT_UND_ALLE = /^(?:(?:am|im|in|für|fuer|der|die|das|den|dem|unser|unsere|diese[rsnm]?|nächste[rsnm]?|kommende[rsnm]?|noch|schon|denn|auch|wirklich|heute|morgen|übermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag|wochenende|woche|monat|alle[sn]?|jede[rsn]?|überall|soweit)(?:\s+|$))+$/iu;
const mittag = (iso) => { const [j, m, d] = iso.split("-").map(Number); return new Date(j, m - 1, d, 12); };

// ------------------------------------------------------------ les idées
const FERTIG = Object.entries(BEGRIFFE).map(([id, roh]) => [id, roh.split(/\s+/).filter(Boolean).map((w) => {
  const genau = w.startsWith("="), kern = teile(w.replace(/^=/, "").replace(/_/g, " "));
  return { genau, kern };
}).filter((x) => x.kern.length)]);
const trifftWort = (wort, stamm, genau, streng) => wort === stamm || (!genau && ((stamm.length >= 3 && wort.startsWith(stamm)) || (!streng && stamm.length >= 7 && fastGleich(wort, stamm)) || (!streng && stamm.length >= 6 && wort.indexOf(stamm) >= 3)));   // « Korrekturmassnahme » : la fin d'un mot composé compte aussi
/** Deux mots qui trompent : « qu'est-ce qui » n'est pas « qui », et « Ist » (les heures réelles, avec sa majuscule) n'est pas le verbe « ist ». */
const klar = (t) => String(t == null ? "" : t).replace(/qu['’ ]est[- ]ce qu(?=i\b|e\b|['’ ](?!un))/gi, "quoi ").replace(/\bquoi (i|e)\b/g, "quoi")
  .replace(/(\S\s+)Ist(?=\b)(?![- ]?[Zz]eit)/g, "$1Istzeit");
/** Les idées d'une phrase : Map idée → poids (la longueur du mot trouvé). */
export function ideen(worte, { streng = false } = {}) {
  const best = new Array(FERTIG.length).fill(0), nimm = (k, n) => { if (n > best[k]) best[k] = n; };
  for (let i = 0; i < worte.length; i++) {
    for (const [k, n] of einzeln(worte[i], streng)) nimm(k, n);
    if (i + 1 < worte.length) for (const [k, f, n] of MEHR.get(worte[i]) || []) if (n > best[k] && i + f.kern.length <= worte.length && f.kern.every((x, j) => (j === f.kern.length - 1 ? trifftWort(worte[i + j], x, f.genau, streng) : worte[i + j] === x))) nimm(k, n);
  }
  const m = new Map(); FERTIG.forEach(([id], k) => { if (best[k]) m.set(id, best[k]); }); return m;
}
// Z2 26.12 (Tempo) : dieselben Wörter kommen je Satz und im ganzen Katalog hunderte Male vorbei. Welche Ideen EIN Wort trifft, hängt nur vom Wort ab : einmal gerechnet, dann gemerkt (voll : geleert). Formen aus mehreren Wörtern liegen unter ihrem ersten Wort, das genau stimmen muss.
const EINE = FERTIG.flatMap(([, formen], k) => formen.filter((f) => f.kern.length === 1).map((f) => [k, f.kern[0], f.genau])), MEHR = new Map();
FERTIG.forEach(([, formen], k) => { for (const f of formen) if (f.kern.length > 1) { const l = MEHR.get(f.kern[0]) || []; l.push([k, f, f.kern.join("").length]); MEHR.set(f.kern[0], l); } });
const EINZELN = [new Map(), new Map()];
function einzeln(wort, streng) {
  const m = EINZELN[streng ? 1 : 0]; let e = m.get(wort); if (e) return e;
  const je = new Map(); for (const [k, stamm, genau] of EINE) if (stamm.length > (je.get(k) || 0) && trifftWort(wort, stamm, genau, streng)) je.set(k, stamm.length);
  e = [...je]; if (m.size >= 5000) m.clear(); m.set(wort, e); return e;
}
const REGELN = Object.entries(MUSTER).flatMap(([id, zeilen]) => zeilen.map((z) => {
  const w = z.split(/\s+/).filter(Boolean);
  return { id, soll: w.filter((x) => !x.startsWith("!")).map((x) => x.split("|")), nie: w.filter((x) => x.startsWith("!")).map((x) => x.slice(1)) };
}));
/** Chaque nom d'idée d'une règle existe (le banc le tient). */
export const musterFehler = () => REGELN.flatMap((r) => [...r.soll.flat(), ...r.nie].filter((x) => !BEGRIFFE[x]).map((x) => `${r.id}: ${x}`));

function besteRegel(worte, ma) {
  const da = ideen(worte);
  let best = null;
  for (const r of REGELN) {
    if (r.id.startsWith("ma-") !== !!ma) continue;
    if (r.nie.some((x) => da.has(x))) continue;
    let gewicht = 0, alle = true;
    for (const s of r.soll) { const g = Math.max(...s.map((x) => da.get(x) || 0)); if (!g) { alle = false; break; } gewicht += Math.min(g, 12); }
    if (!alle) continue;
    const punkte = r.soll.length * 100 + gewicht;
    if (!best || punkte > best.punkte) best = { id: r.id, punkte };
  }
  return best;
}

/** Les mots de question et de temps : seuls, ils ne disent rien du sujet. */
const LEER = new Set(["jemand", "haben", "da", "bleibt", "losgehen", "waslos", "zeig", "moechte", "koennte", "alles", "passt", "funktioniert", "bringen", "zwischen", "sitzt", "zuerst", "wiekommt", "wiegross", "rechnenmit", "bereit", "freietage", "stehtum", "sindwir", "hinterher", "wer", "wo", "wann", "wieviel", "warum", "kann", "nicht", "heute", "morgen", "gestern", "woche", "monat", "vonwem", "fehlt", "meine", "meins", "baustelle", "person", "wasist", "wasda", "kommt", "komplett", "gegen", "hatgeraet", "braucht", "wenig", "viele", "offen", "letzter", "stehtwo", "laeuft", "machen", "andere", "fueruns", "system", "josan"]);
/** « Was passiert, wenn … » est une hypothèse, pas une question du catalogue. */
export const waereWenn = (t) => /^(was ware wenn|was passiert wenn|wenn|et si|what if)\b/.test(teile(t).join(" "));
/** « Max Muster morgen einplanen », « Max Muster yarın planla » : l'ordre est au bout. Un ordre ne reçoit pas de question à la place. */
const AM_ENDE = new Set(["einplanen", "einteilen", ...Object.values(VERBEN).flatMap((e) => e.tr || []).map((w) => teile(w).join(" ")).filter((w) => w.length >= 5 && !w.includes(" "))]);
const endetAlsAuftrag = (t) => { const w = teile(t); return !/\?\s*$/.test(String(t)) && AM_ENDE.has(w[w.length - 1]) && !w.some((x) => ["wer", "wen", "kim", "wann", "kac", "hangi", "nasil", "neden"].includes(x)); };
/** « Meintest du … ? » : les questions les plus proches (au plus `max`), quand aucune n'est sûre. Un sujet doit être dit ; sinon rien. */
export function naechste(text, { ma = false, max = 3 } = {}) {
  if (istAuftrag(text) || endetAlsAuftrag(text) || waereWenn(text)) return [];
  const da = ideen(teile(klar(text))), je = new Map();
  if (![...da.keys()].some((x) => !LEER.has(x))) return [];
  for (const r of REGELN) {
    if (r.id.startsWith("ma-") !== !!ma) continue;
    const ja = r.soll.filter((s) => s.some((x) => da.has(x))), thema = ja.filter((s) => s.some((x) => da.has(x) && !LEER.has(x)));
    if (!thema.length || ja.length / r.soll.length < 0.5) continue;
    const p = thema.length * 2 + ja.length / r.soll.length + ja.length * 0.1 - (r.nie.some((x) => da.has(x)) ? 0.5 : 0);
    if (!je.has(r.id) || je.get(r.id) < p) je.set(r.id, p);
  }
  return [...je].sort((a, b) => b[1] - a[1]).slice(0, max).map(([id]) => id);
}

// ------------------------------------------------------------ un ordre n'est pas une question
const FRAGE_VERBEN = new Set(["wer", "was_fehlt", "zeig", "pruefe", "vergleiche", "erklaere", "such"]);
const BEFEHL = new Set(Object.entries(VERBEN).filter(([id]) => !FRAGE_VERBEN.has(id)).flatMap(([, e]) => Object.values(e).flat()).map((w) => teile(w).join(" ")).filter((w) => w.length >= 4 && !w.includes(" ")));
/** Des ordres de tous les jours que le livre des ordres ne connaît pas (encore) : jamais une question non plus. */
for (const w of ["schick", "schicke", "sende", "sag", "sage", "schreib", "schreibe", "setz", "setze", "trag", "trage", "leg", "lege", "verschiebe", "losche", "buche", "erinnere", "drucke", "offne", "envoie", "send", "wyslij", "gonder", "trimite"]) BEFEHL.add(w);
const KEIN_BEFEHL = new Set(["fragen", "plan", "demande", "record", "close", "report"]);   // aussi des noms : « Plan gegen Ist », « Fragen ohne Antwort »
export function istAuftrag(text) {
  if (/\?\s*$/.test(String(text || ""))) return false;
  const erstes = teile(text).filter((w) => !["bitte", "please", "lutfen", "prosze", "josan", "wily", "willy"].includes(w))[0] || "";
  return !KEIN_BEFEHL.has(erstes) && BEFEHL.has(erstes);
}

// ------------------------------------------------------------ les noms de la maison
const FUELL = new Set(["der", "die", "das", "den", "von", "und", "bei", "les", "des", "the", "and", "bahnhof", "baustelle", "strecke", "gleis", "haus", "nord", "sud", "sued", "west", "ost", "bruecke", "brucke", "tunnel", "strasse", "bis", "mit", "fur", "fuer", "aus", "auf", "ohne", "oder", "ein", "eine", "pro", "nach", "zur", "zum", "neu", "klein", "gross"]);
const HAUS_VOR = new Set(["pension", "hotel", "wohnung", "ferienwohnung", "unterkunft", "hostel", "apartment"]);
/** Le nom de la liste dit par la phrase : tous ses mots, sinon UN mot qui n'appartient qu'à lui. → { wert, worte } | { mehrere } | null */
export function nameFinden(worte, liste, { teil = true, sicher = null } = {}) {
  const roh = [...new Set((liste || []).map((x) => String(x || "").trim()).filter(Boolean))], ohne = (w) => w.replace(/\([^)]*\)/g, " ").trim(), jeKern = new Map();
  for (const w of roh) { const k = teile(ohne(w)).join(" "); jeKern.set(k, (jeKern.get(k) || 0) + 1); }
  // « Bus 5 (Reserve) » se dit « Bus 5 » ; deux noms qui ne diffèrent que par la parenthèse la gardent.
  const namen = roh.map((wert) => { const k = teile(ohne(wert)); return { wert, t: k.length && jeKern.get(k.join(" ")) === 1 ? k : teile(wert) }; }).filter((x) => x.t.length);
  const sitzt = (w) => worte.find((x) => x === w || (w.length >= 5 && (x === `${w}s` || x === `${w}n` || fastGleich(x, w))));
  const voll = namen.filter((n) => n.t.every(sitzt)).sort((a, b) => b.t.join("").length - a.t.join("").length);
  if (voll.length) return { wert: voll[0].wert, worte: voll[0].t.map(sitzt) };
  if (!teil) return null;
  const treffer = new Map();
  for (const n of namen) for (const w of n.t) {
    if ((w.length < 3 && !(sicher && sicher.has(w))) || /^\d+$/.test(w) || FUELL.has(w)) continue;
    const x = worte.find((y) => y === w || (w.length >= 4 && y === `${w}s`)); if (!x) continue;
    if (!treffer.has(n.wert)) treffer.set(n.wert, { wert: n.wert, worte: [] });
    treffer.get(n.wert).worte.push(x);
  }
  if (treffer.size === 1) return [...treffer.values()][0];
  if (treffer.size > 1) return { mehrere: [...treffer.keys()].sort(), worte: [...new Set([...treffer.values()].flatMap((x) => x.worte))] };
  return null;
}

/** Z1 25.12 : « Kombi 9 » gibt es nicht, und die Antwort nannte still Kombi 3, den einzigen mit demselben Wort. Hier kommt der gesagte Name zurück, den kein Fahrzeug trägt. Eine Zahl mit einer Einheit (« Kombi 4 Tage ») ist keine Nummer. */
const FZ_ART = "kastenwagen|kleinwagen|kombi|bus|transporter|sprinter|pritsche|bulli|caddy|lkw|pkw", FZ_NR = new RegExp(`(?:^|[^\\p{L}])(${FZ_ART})\\s*(\\d{1,3})(?![\\d.,:/%])(?!\\s*(?:tage?n?|wochen?|monate?n?|stunden|std|uhr|km|kilometer|liter|l|euro|€|leute|personen|mann|mal|sitze|plätze|fahrten|übergaben)(?!\\p{L}))`, "giu");
export function fremdeNummer(text, fahrzeuge) {
  const namen = (fahrzeuge || []).map((n) => flach(n)), l = [...String(text || "").matchAll(FZ_NR)]; if (!namen.length || !l.length) return "";
  const kennt = (m) => namen.some((n) => new RegExp(`(?:^|[^a-z0-9])${m[1].toLowerCase()} ?0*${+m[2]}(?![0-9])`).test(n) || new RegExp(`[a-z]{1,2} ?${m[2]}[eh]?$`).test(n));
  return l.some(kennt) ? "" : `${l.at(-1)[1].replace(/^./u, (c) => c.toUpperCase())} ${l.at(-1)[2]}`;
}

// ------------------------------------------------------------ le temps
const RE = {
  naechste: /\b(nachste[nrs]? woche|kommende[nr]? woche|semaine prochaine|next week|gelecek hafta|onumuzdeki hafta|przyszl\w+ tygodni\w*|nastepn\w+ tygodni\w*|saptamana viitoare)\b/,
  letzte: /\b(letzte[nr]? woche|vergangene[nr]? woche|semaine derniere|last week|gecen hafta|zeszl\w+ tygodni\w*|ubiegl\w+ tygodni\w*|saptamana trecuta)\b/,
  diese: /\b(diese[rn]? woche|dies woche|(?:hat|in|war|ist|was|schon|jemand|wer)(?: \w+)? die woche|die woche$|cette semaine|this week|bu hafta|tym tygodniu|saptamana aceasta|saptamana asta)\b/,
  naechsterMonat: /\b(nachste[nr] monat|mois prochain|next month|gelecek ay|przyszlym miesiacu|luna viitoare)\b/,
  letzterMonat: /\b(letzte[nr] monat|mois dernier|last month|gecen ay|zeszlym miesiacu|luna trecuta)\b/,
  dieserMonat: /\b(diese[nmr] monat|ce mois|this month|bu ay|tym miesiacu|luna aceasta|luna asta)\b/,
  gestern: /\b(gestern|hier|yesterday|dun|dunden|wczoraj|ieri)\b/,
  tage: /\b(\d{1,3})\s*(?:tag|tage|tagen|jours?|days?|gun|dni|zile)\b/,
};
/** Les jours de fête qui ne bougent pas, et les périodes de tous les jours : « an Weihnachten » était lu comme aujourd'hui. Mois, jour, nombre de jours. */
const FEST = [
  [/\b(heilig(?:er |en )?abend|weihnachtsabend|reveillon de noel|christmas eve|wigili\w*|noel arifesi|ajunul craciunului)\b/, 12, 24, 1],
  [/\bzwischen (den jahren|weihnachten und neujahr)\b/, 12, 27, 5], [/\b(ersten?r? (weihnachts)?feiertag|erster weihnachtstag)\b/, 12, 25, 1], [/\b(zweiten?r? (weihnachts)?feiertag|zweiter weihnachtstag)\b/, 12, 26, 1],
  [/\b(silvester|sylvester|saint sylvestre|st sylvestre|new year ?s eve|sylwest\w*|yilbasi gecesi|revelion)\b/, 12, 31, 1],
  [/\b(neujahr|jour de l ?an|nouvel an|new year|nowy rok|nowym roku|yilbasi|anul nou)\b/, 1, 1, 1],
  [/\b(weihnachten|weihnachtstage?n?|weihnachtsfeiertage?n?|noel|christmas|xmas|boze narodzenie|swieta|swietach|craciun)\b/, 12, 25, 2],
  [/\b(tag der arbeit|erste[nr]? mai)\b/, 5, 1, 1],
  [/\btag der (deutschen )?einheit\b/, 10, 3, 1],
];
/** Der nächste gesetzliche Feiertag ab heute, mit den Feiertagen, die direkt daneben liegen (auch gestern, wenn heute der zweite ist). */
const feiertagNah = (heute) => { const j = +heute.slice(0, 4), F = new Set([...deutscheFeiertage(j), ...deutscheFeiertage(j + 1)]); let von = [...F].filter((t) => t >= heute).sort()[0]; if (!von) return null; while (F.has(berlinTagPlus(von, -1))) von = berlinTagPlus(von, -1); let tage = 1; while (F.has(berlinTagPlus(von, tage))) tage++; return { von, tage }; };
/** Aussi des prénoms : « Arbeitet Noel morgen? ». */
const FESTNAME = /^(noel|silvester|sylvester|craciun)$/;
const WOCHENENDE = /\b(wochenende|week[- ]?end|hafta sonu|weekend\w*)\b/;
/** Une phrase au passé (allemand) : son jour de la semaine est derrière nous. */
/** S1 25.12 (Z0) : « LN Probeheim am Dienstag unterschrieben? » meint den Dienstag, der war ; ein Nachweis entsteht nach der Schicht. */
const LN_TAG = /\b(?:ln|lns|leistungsnachweise?s?)\b|\b(?:fehl\w*|da)\b.*\b(?:nachweis|stundenzettel|arbeitszettel)\b|\b(?:nachweis|stundenzettel|arbeitszettel)\b.*\b(?:fehl\w*|da)\b/;
export const VORBEI = /\bstimmt\b.*\b(stunden|zeiten|zettel)\b|\b(hat|hast|haben|gibt|gab|sind|ist)\b.*\bschon (?:n?en |eine?n? |der |den |die |alle )?(?:ln|lns|leistungsnachweise?)\b|\b(letzte[nrs]?|vergangene[nrs]?) (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)\b|\b(war|waren|hatte|hatten)\b|\b(hat|haben|ist|sind)\b.*\b(unterschrieben|gearbeitet|gefahren|gefehlt|ausgefallen|gekommen|gewesen|abgesagt|getankt|gemacht|passiert|ausgegeben|bekommen|verdient|eingegangen|geschlafen|angekommen|eingereicht|reingekommen|gearbeitet|geandert|geloscht|gestempelt|hoch ?geladen|jetankt|jearbeitet|jewesen|gwesen|gschafft|gefahrn|abgegeben|erfasst|bezahlt|uberwiesen|angerufen|geschickt)\b|\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag) (gearbeitet|gefahren|angekommen)\b|\bvon (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag) (angekommen|da|drin)\b/;
const montagVon = (iso) => { const d = mittag(iso); return berlinTagPlus(iso, -((d.getDay() + 6) % 7)); };
const wocheAus = (montag) => { const d = mittag(montag); return { montag, sonntag: berlinTagPlus(montag, 6), kw: isoWeek(d), jahr: isoJahr(d) }; };
/** L'année non dite : celle qui met le jour le plus près d'aujourd'hui ; la réponse écrit toujours la date entière. */
const dmj = (iso) => iso.split("-").reverse().join(".");
function naheJahr(monat, tag, heute) {
  const j = +heute.slice(0, 4), z = (x) => String(x).padStart(2, "0");
  return [j - 1, j, j + 1].map((y) => `${y}-${z(monat)}-${z(tag)}`).sort((a, b) => Math.abs(mittag(a) - mittag(heute)) - Math.abs(mittag(b) - mittag(heute)))[0];
}
function kwMontag(kw, jahr, heute) {
  const j = jahr || +heute.slice(0, 4);
  const von = (y) => { const d = mittag(`${y}-01-04`); return berlinTagPlus(montagVon(berlinTag(d)), (kw - 1) * 7); };
  return jahr ? von(j) : [j - 1, j, j + 1].map(von).sort((a, b) => Math.abs(mittag(a) - mittag(heute)) - Math.abs(mittag(b) - mittag(heute)))[0];
}
/** « heute und morgen », dans les six langues (pas « heute Morgen », qui est ce matin). Texte sans accent, minuscule. */
export const HEUTE_UND_MORGEN = /\b(heute|aujourd'?hui|aujourd hui|today|bugun|dzis|dzisiaj|azi|astazi)\s*(und|et|and|ve|i|si|,|\+|&|\/)\s*(morgen|demain|tomorrow|yarin|jutro|maine)\b/;
/** « Sonntag am 20. », « vom 12. » : ein Tag ohne Monat ; derselbe Wochentag, sonst der nächste an heute (vorbei : der letzte). */
const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"];
function nurTag(text, n, heute) {
  const m = /\b(?:am|vom|der|den|dem|seit|ab) (\d{1,2})\.(?!\s*(?:\d|jan|feb|m[aä]r|apr|mai|jun|jul|aug|sep|okt|nov|dez|quartal|kw|woche|bis))/i.exec(text), t = m ? +m[1] : 0; if (t < 1 || t > 31) return null;
  const [j, mo] = heute.split("-").map(Number), wt = WT.findIndex((w) => n.includes(w)), l = [-1, 0, 1].map((v) => new Date(j, mo - 1 + v, t, 12)).filter((d) => d.getDate() === t), iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
  const gut = l.filter((d) => wt >= 0 && (d.getDay() + 6) % 7 === wt), wahl = (gut.length ? gut : l.filter((d) => (VORBEI.test(n) ? iso(d) <= heute : iso(d) >= heute))).sort((a, b) => Math.abs(a - mittag(heute)) - Math.abs(b - mittag(heute)))[0];
  return wahl ? { roh: m[0].toLowerCase(), tag: t, monat: wahl.getMonth() + 1, jahr: wahl.getFullYear() } : null;
}
export function zeitLesen(text, jetzt) {
  text = String(text == null ? "" : text).replace(/(^|[^\p{L}])hätte(n|st|t)?(?=$|[^\p{L}])/giu, "$1haben");   // MA-1 25.12 : « wie viele Betten hätten wir am Montag » fragt nach vorn, « hatten » nach hinten
  const n = flach(text), heute = berlinTag(jetzt ? new Date(jetzt) : new Date());
  const z = { heute, tag: null, woche: wocheAus(montagVon(heute)), monat: heute.slice(0, 7), monate: [], tage: null, genannt: null, spur: null };
  const g = zeitAus(text, jetzt) || {}; z.spur = g.spur || null;
  const mt = RE.tage.exec(n); if (mt) z.tage = +mt[1];
  const kw = kwAus(text), d = datumAus(text) || (/\b(?:ersten?r?|zweiten?r?|1|2) ?(?:weihnachts)?(?:feiertag|weihnachtstag)\b/.test(n) ? null : nurTag(String(text), n, heute));
  for (const w of n.replace(/\bmai (am|are|putin|des|multe|mult)\b/g, " ").split(/[^a-z]+/)) { const m = w === "mar" || w === "dec" ? null : monatVon(w); if (m && !(d && d.roh.includes(w))) z.monate.push(m); }
  const jahr = (/\b(20\d{2})\b/.exec(n) || [])[1];
  const gewesen = (ym) => (ym > heute.slice(0, 7) && /\b(?:war|waren|hatte|hatten|gab)\b/.test(n) ? `${+ym.slice(0, 4) - 1}${ym.slice(4)}` : ym);   // A1 26.12 (Z0) : « wie viele Ausfälle hatten wir im Januar » fragt nach dem Januar, der war
  z.monate = [...new Set(z.monate)].map((m) => (jahr ? `${jahr}-${String(m).padStart(2, "0")}` : gewesen(naheJahr(m, 15, heute).slice(0, 7))));
  const setzeTag = (iso) => { z.tag = iso; z.woche = wocheAus(montagVon(iso)); z.monat = iso.slice(0, 7); z.genannt = "tag"; };
  const neu = zeitLuecken(n, heute);   // MA-1 25.12
  if (neu && neu.monat) { z.monat = neu.monat; z.monate = [neu.monat]; z.genannt = "monat"; return z; }
  const sp = neu || spanneLesen(n, heute, VORBEI.test(n));   // von wann bis wann : zuerst, sonst blieb von zwei Tagen einer
  if (sp && sp.tag) { setzeTag(sp.tag); return z; }
  if (sp && sp.montag) { z.woche = wocheAus(sp.montag); z.monat = sp.montag.slice(0, 7); z.genannt = "woche"; return z; }
  if (sp && sp.jahr) { z.jahrSpanne = sp; return z; }   // ein Jahr : viele Leser lesen es selbst ; die anderen bekommen es aus zeitraum()
  if (sp) { setzeTag(sp.von); if (!sp.ab && !sp.seit) z.tag = null; z.genannt = "spanne"; z.spanne = sp; return z; }
  if (RE.naechste.test(n)) { z.woche = wocheAus(berlinTagPlus(z.woche.montag, 7)); z.genannt = "woche"; }
  else if (RE.letzte.test(n)) { z.woche = wocheAus(berlinTagPlus(z.woche.montag, -7)); z.genannt = "woche"; }
  else if (kw != null) { z.woche = wocheAus(kwMontag(kw, jahr ? +jahr : null, heute)); z.genannt = "woche"; }
  else if (RE.diese.test(n)) z.genannt = "woche";
  const fest = d ? null : FEST.find(([re]) => re.test(n.replace(/['’]/g, " "))), setzeSpanne = (von, tage, wort) => { const bis = berlinTagPlus(von, tage - 1); setzeTag(von); z.tag = null; z.genannt = "spanne"; z.spanne = { von, bis, wort: `${wort} (${dmj(von)} ${tage === 2 ? "und" : "bis"} ${dmj(bis)})` }; };
  // « am Feiertag », « an den Feiertagen » : der nächste gesetzliche Feiertag und die gleich daneben (25. und 26.12.), nicht die ganze Woche. Ein genannter Monat bleibt der Monat.
  const ft = !d && !fest && !z.monate.length && !z.genannt && /\b(am|an|der|den|die|dem|uber) (nachsten? |kommenden? )?feiertage?n?\b/.test(n) && !/\b(viele|viel|oft|nach|jeder|jeden|alle)\b/.test(n) ? feiertagNah(heute) : null;
  if (ft) { if (ft.tage === 1) setzeTag(ft.von); else setzeSpanne(ft.von, ft.tage, "Feiertage"); }
  else if (fest) { const von = naheJahr(fest[1], fest[2], heute); if (fest[3] === 1) setzeTag(von); else setzeSpanne(von, fest[3], fest[3] === 2 ? "Weihnachten" : "Zwischen den Jahren"); }
  else if (!d && WOCHENENDE.test(n) && !(z.monate.length && !/\b(am|dieses|letztes|nachstes|nachsten|vom) wochenende\b/.test(n)) && !Number.isInteger(g.wochentag)) {
    let sa = berlinTagPlus(z.woche.montag, 5); if (z.genannt !== "woche") { if (/\b(nachste[ns]?|kommende[ns]?|prochain|next)\b/.test(n)) sa = berlinTagPlus(sa, 7); else if (/\b(letzte[ns]?|vergangene[ns]?|dernier|last)\b/.test(n) || (VORBEI.test(n) && sa > heute)) sa = berlinTagPlus(sa, -7); }
    setzeSpanne(sa, 2, "Wochenende");
  } else if (d) setzeTag(d.jahr ? `${d.jahr}-${String(d.monat).padStart(2, "0")}-${String(d.tag).padStart(2, "0")}` : naheJahr(d.monat, d.tag, heute));
  else if (RE.gestern.test(n)) setzeTag(berlinTagPlus(heute, -1));
  else if (relativesDatum(text, jetzt)) setzeTag(relativesDatum(text, jetzt));
  else if (/\bquartal|\bhalbjahr/.test(n)) {   // « im letzten Quartal » wurde diese Woche, ohne ein Wort (24.12.)
    const M = +heute.slice(5, 7), halb = /\bhalbjahr/.test(n), genannt = +(/\b(20[2-3]\d)\b/.exec(n) || [])[1] || 0, spaeter = !genannt && /\b(?:1|erste[ns]?|zweite[ns]?|2) (?:quartal|halbjahr)/.test(n) && /\b(?:lauft|laufen|auslauf\w*|ablauf\w*|endet|enden|gekundigt|kundig\w*|fallig\w*|ansteh\w*|steht an|stehen an|geplant\w*|kommt|kommen|beginnt|beginnen|brauchen|frei|ende (?:im|in))\b/.test(n) && !/\b(?:war|waren|hatten|wurde|wurden|gelaufen|lief|liefen)\b/.test(n), J = genannt || +heute.slice(0, 4) + (spaeter && (/\b(?:1|erste[ns]?) /.test(n) ? 1 : 2) * (halb ? 6 : 3) < M ? 1 : 0), l = halb ? 6 : 3, wort = (/(\w+)\.? ?(?:quartal|halbjahr)/.exec(n) || [])[1] || "", nr = { ersten: 1, erstes: 1, zweiten: 2, zweites: 2, dritten: 3, drittes: 3, vierten: 4, viertes: 4 }[wort] || (/^[1-4]$/.test(wort) ? +wort : 0) || Math.ceil(M / l) + (/letzt|vorig|vergangen/.test(wort) ? -1 : /nachst|kommend/.test(wort) ? 1 : 0), tag1 = (q) => new Date(Date.UTC(J, (q - 1) * l, 1, 12)), von = tag1(nr), bis = new Date(tag1(nr + 1) - 864e5);
    setzeSpanne(von.toISOString().slice(0, 10), Math.round((bis - von) / 864e5) + 1, `${(nr - 1 + 12 / l) % (12 / l) + 1}. ${halb ? "Halbjahr" : "Quartal"} ${von.getUTCFullYear()}`);
  }
  else if (Number.isInteger(g.wochentag)) {
    // Un jour de la semaine : dans la semaine dite ; sans semaine dite, le prochain (aujourd'hui compris).
    let iso = berlinTagPlus(z.woche.montag, g.wochentag); if (z.genannt !== "woche") { if (VORBEI.test(n) || (LN_TAG.test(n) && !/\b(?:nachste|kommende|morgen|wird|werden|vorbereit\w*|brauch\w*|muss|mussen)[nrsm]?\b/.test(n) && iso !== heute)) iso = iso >= heute ? berlinTagPlus(iso, -7) : iso; else if (iso < heute || (iso === heute && /\bnachste[nrsm]? (?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)\b/.test(n))) iso = berlinTagPlus(iso, 7); }   // « Wer hat am Sonntag gearbeitet? » : le dimanche passé
    setzeTag(iso);
  } else if (!z.genannt) {
    if (RE.naechsterMonat.test(n) || RE.letzterMonat.test(n)) { const [j, m] = heute.split("-").map(Number), x = new Date(j, m - 1 + (RE.letzterMonat.test(n) ? -1 : 1), 15, 12); z.monat = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`; z.genannt = "monat"; }
    else if (z.monate.length) { z.monat = z.monate[0]; z.genannt = "monat"; }
    else if (RE.dieserMonat.test(n)) z.genannt = "monat";
  }
  return z;
}

// ------------------------------------------------------------ la phrase entière
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const ZEIT_TEIL = new Set(["ende", "anfang", "anfange", "mitte", "bis", "seit", "monat", "monats", "jahres"]);
const SUITE = /^(und|et|and|ve|si|i|a|was ist mit|et pour|what about|peki|co z|dar)\b/;
const ORT_VOR = new Set(["auf", "in", "bei", "fur", "von", "nach", "sur", "a", "pour", "at", "on", "for", "na", "w", "dla", "pe", "la", "pentru", "icin", "baustelle", "chantier", "site"]);
const RUECKBLICK = /^(ma-f5|ma-f13|lohn-|wi-|fuel-f4|fz-f5|pers-f7)/;
/** idée dite → la catégorie de coûts de la Statistik (kostenKategorien.js). */
const KOSTENART = [["tank", "kraftstoff"], ["haus", "unterkunft"], ["psa", "psa_kleidung"], ["schulung", "ausbildung"], ["material", "material"], ["fahrzeug", "kfz"]];
const satzNorm = (t) => teile(t).join(" ");
let index = null;
function katalogTreffer(text, saetze, ma) {
  if (!saetze) return null;
  if (!index || index.quelle !== saetze) index = { quelle: saetze, m: new Map(saetze.map(([id, s]) => [satzNorm(s), id])) };
  const id = index.m.get(satzNorm(text)); return id && id.startsWith("ma-") === !!ma ? id : null;
}
/** gesprochen.js a reconnu la tournure : « ⇢pers-f2 Reste » nomme la question, le reste porte les noms et le temps. La bulle garde la phrase de la personne. */
export const FIRMA = /(?:^|\s)(?:für|von|vom|bei|beim|mit|zu|der|die|den)\s+(?:(?:der|die|den|dem)\s+)?((?:[\p{Lu}\d][\p{L}\d&.-]*\s+){1,3}(?:AG|GmbH|KG|SE|OHG|UG|mbH))(?=\s|$|[?!.,])/u;
const ZIEL_MARKE = /^⇢([a-z]+-f\d+)\s*([\s\S]*)$/;
export function erkennen(roh, { woerter = {}, jetzt = null, ma = false, vorher = null, saetze = null, namen = null } = {}) {
  const marke = ZIEL_MARKE.exec(String(roh == null ? "" : roh)), text = marke ? marke[2] : roh;
  const alleWorte = teile(klar(text)); if (!alleWorte.length && !marke) return null;
  const wort = marke ? null : katalogTreffer(text, saetze, ma);
  if (!wort && !marke && (istAuftrag(text) || waereWenn(text))) return null;
  // « Hat Jan … » : à la place d'un nom, « Jan » n'est pas janvier. Les noms de la maison dits en entier non plus (« Jan Probe »).
  const nn = new Set(namen || []); const voll = nameFinden(alleWorte, woerter.personen, { teil: false }); if (voll) voll.worte.forEach((w) => nn.add(w));
  const zeit = zeitLesen(nn.size ? String(text).replace(/[\p{L}]+/gu, (m) => (nn.has(flach(m)) && (monatVon(flach(m)) || FESTNAME.test(flach(m))) ? " " : m)) : text, jetzt);
  const f = { zeit, person: null, baustelle: null, kunde: null, fahrzeug: null, artikel: null, haus: null, auftrag: null, offen: null, verstanden: [], text: String(text) };
  const nr = /\ba[- ]?(\d{3,6})\b/i.exec(String(text)); if (nr) { f.auftrag = `A-${nr[1]}`; f.verstanden.push({ feld: "auftrag", wert: f.auftrag, text: nr[0] }); }
  let rest = [...alleWorte]; const weg = new Set(); let idee;
  if (wort) idee = { id: wort };
  else {
    // Les noms d'abord, du plus long au plus court ; un mot pris par l'un n'est plus à l'autre.
    // Deux tours : les noms dits en entier, puis un mot seul (« Beispiel Ben » n'est pas le chantier « Gleis Beispiel »).
    const felder = [["baustelle", woerter.baustellen, true], ["kunde", woerter.kunden, false], ["person", woerter.personen, true], ["fahrzeug", woerter.fahrzeuge, true], ["artikel", woerter.artikel, true], ["haus", woerter.haeuser, false]];
    for (const runde of [false, true]) for (const [feld, liste, teil] of felder) {
      if (f[feld] || (runde && !teil)) continue;
      const x = nameFinden(rest, liste, { teil: runde, sicher: feld === "person" ? nn : null }); if (!x) continue;
      // « in der Pension Probe » : après le mot de la maison, un seul mot n'est jamais une personne (les maisons ne sont peut-être pas encore lues).
      if (runde && feld === "person" && x.worte.every((w) => HAUS_VOR.has(rest[rest.indexOf(w) - 1]))) continue;
      // Un mot seul qui est à la fois un chantier et un nom de famille : c'est le chantier après « auf, in, bei … », sinon la personne.
      if (runde && feld === "baustelle" && !ORT_VOR.has(rest[rest.indexOf(x.worte[0]) - 1]) && nameFinden(x.worte, woerter.personen, { teil: true })) continue;
      // Un seul mot, et c'est un mot du métier (« Plan », « Nacht ») : ce n'est pas un nom.
      if (x.worte.length === 1 && !(feld === "person" && nn.has(x.worte[0])) && !(liste || []).some((l) => teile(l).length === 1 && teile(l)[0] === x.worte[0]) && ideen(x.worte, { streng: true }).size) continue;
      if (feld === "person" && runde && x.worte.every((w) => monatVon(w) && !nn.has(w))) continue;   // « von Jan bis März » : des mois
      if (x.mehrere) { if (feld === "person" || feld === "baustelle") f.offen = f.offen || { feld, namen: x.mehrere, worte: x.worte }; }
      else { f[feld] = x.wert; f.verstanden.push({ feld: feld === "baustelle" ? "ort" : feld, wert: x.wert, text: x.worte.join(" ") }); }
      x.worte.forEach((w) => weg.add(w)); rest = rest.filter((w) => !x.worte.includes(w));
    }
    // Ce que la case nommée dit déjà : « Bahnhof Muster » vaut l'idée baustelle, une personne nommée vaut l'idée person.
    const dazu = [...rest, ...(f.baustelle ? ["baustelle"] : []), ...(f.person || (f.offen && f.offen.feld === "person") ? ["person"] : []), ...(f.fahrzeug ? ["fahrzeug"] : []), ...(f.artikel ? ["material"] : []), ...(f.auftrag ? ["auftrag"] : []), ...(f.kunde ? ["kunde"] : [])];
    idee = marke ? { id: marke[1] } : besteRegel(dazu, ma) || (weg.size ? besteRegel(alleWorte, ma) : null)
      || (zeit.genannt && dazu.some((w) => ZEIT_TEIL.has(w)) ? besteRegel(dazu.filter((w) => !ZEIT_TEIL.has(w)), ma) : null);   // « bis Ende Januar » : « Ende » gehört zum Datum, nicht zur Frage
    const nurCase = f.person || f.baustelle || f.kunde || f.fahrzeug || f.auftrag || zeit.genannt || f.offen;
    // Trois mots avec un sujet à eux (« Wer fährt morgen? ») sont une nouvelle question, pas la suite de la précédente.
    const eigen = !!idee && [...ideen(alleWorte)].some((i) => !LEER.has(i));
    // « Kopfzahl Modellingen Montag? » nach « wo ist Piet am Dienstag » : ein Wort, das Wily nicht kennt, ist eine eigene Sache, nicht die alte Frage mit anderem Ort (Z0 26.12, in der gebauten App gesehen).
    const fremd = rest.some((w) => w.length > 4 && !ZEIT_TEIL.has(w) && !/^(?:nochmal|bitte|genau|jetzt|gerade|dann|danach|davor|denn|auch|baustelle|strecke|person|kollegen?|kollegin|herrn?|sonst|lieber|sondern|doch|statt|meine?|meinte|wieder)$/.test(w) && !zeitLesen(w, jetzt).genannt && !ideen([w]).size);
    if (!marke && vorher && vorher.id && nurCase && (SUITE.test(flach(text).trim()) || (alleWorte.length <= 3 && !eigen && !fremd)) && (!idee || rest.length <= 4) && !(f.fahrzeug && !f.person && vorher.person && !vorher.fahrzeug)) {   // S2 25.12 : « was ist mit dem Kombi 3 » nach « Urlaub von Enno » ist etwas Neues
      const alt = vorher; idee = { id: alt.id };
      for (const k of ["person", "baustelle", "kunde", "fahrzeug", "artikel", "haus", "auftrag"]) if (!f[k] && alt[k]) f[k] = alt[k];
      if (!zeit.genannt && alt.zeit) f.zeit = { ...alt.zeit, heute: zeit.heute };
      f.suite = true; f.vorText = alt.text || "";   // « als Sakra », « zurück » : ce que la question d'avant disait hors de ses cases
    }
  }
  if (!idee) return null;
  const genannt = marke && /〔([^〕]*)〕/.exec(text);
  const nummer = genannt && !f.fahrzeug && /^\d{2,4}$/.test(genannt[1].trim()) ? (woerter.fahrzeuge || []).filter((k) => new RegExp(`[a-zäöü]{1,2} ?${genannt[1].trim()}[eh]?$`, "i").test(k)) : [];   // « der 103er » : das eine Kennzeichen mit dieser Nummer
  const ding = genannt && !f.artikel && !f.fahrzeug ? teile(genannt[1]) : [], dinge = ding.length ? (woerter.artikel || []).filter((n) => { const k = teile(n); return ding.every((w) => k.includes(w)); }) : [];   // MA-2 : « wer hat ein GSM-R » : le seul article qui porte ces mots
  if (dinge.length === 1) { f.artikel = dinge[0]; f.verstanden.push({ feld: "artikel", wert: dinge[0], text: genannt[1].trim() }); }
  if (!genannt && !f.fahrzeug && /^(?:fz|fm)/.test(String(idee.id))) { const n = /(?:^|\s)(?:der|den|dem|dr|die|das|des|am|im|beim|vom|mitm?)\s+(\d{3})(?:er)?(?![\d.,:])(?!\s*(?:km|kilometer|euro|€|liter|stunden|leute|tage))|^(\d{3})(?:er)?\s*,/iu.exec(String(text)), zahl = n && (n[1] || n[2]), k = zahl ? (woerter.fahrzeuge || []).filter((x) => new RegExp(`[a-zäöü]{1,2} ?${zahl}[eh]?$`, "i").test(x)) : []; if (k.length === 1) { f.fahrzeug = k[0]; f.verstanden.push({ feld: "fahrzeug", wert: k[0], text: zahl }); } }   // S2 25.12 : « wer hat den Kratzer am 106er gemacht », « 102, wem gehört der »
  if (nummer.length === 1) { f.fahrzeug = nummer[0]; f.verstanden.push({ feld: "fahrzeug", wert: nummer[0], text: genannt[1].trim() }); }
  if (genannt && !["person", "baustelle", "kunde", "fahrzeug", "artikel", "haus", "auftrag", "offen"].some((k) => f[k])) f.unbekannt = genannt[1].trim();
  if (f.unbekannt && NUR_ZEIT_UND_ALLE.test(f.unbekannt)) f.unbekannt = null;   // « Ist am Dienstag alles besetzt? » : « am Dienstag alles » ist kein Name
  // « für Muster AG » : eine Firma, die in den Stammdaten nicht steht. Sie wird genannt, nie die Antwort für alle gegeben (S1, 24.12.).
  if (!f.kunde && !f.unbekannt && (woerter.kunden || []).length) { const firma = FIRMA.exec(String(text).replace(/[〔〕]/g, " ")); if (firma && !(f.baustelle && firma[1].includes(f.baustelle))) f.unbekannt = firma[1]; }
  // Un mois sans année, pour ce qui est passé (heures, coûts) : « im März », en décembre, c'est mars de cette année.
  if (RUECKBLICK.test(idee.id) && !/\b(?:kommt|kommen|reinkommt|reinkommen|fällig)\b/iu.test(String(text)) && !f.suite && zeit.genannt === "monat" && zeit.monat > zeit.heute.slice(0, 7) && !/\b20\d{2}\b/.test(String(text)) && zeit.monate.length) {
    const zurueck = (m) => (m > zeit.heute.slice(0, 7) ? `${+m.slice(0, 4) - 1}${m.slice(4)}` : m); zeit.monat = zurueck(zeit.monat); zeit.monate = zeit.monate.map(zurueck);
  }
  if (idee.id === "wi-f3" || idee.id === "wi-f5") {   // « beim Kraftstoff » : la Kostenart dite est une case
    const da = ideen(alleWorte), art = KOSTENART.find(([k]) => da.has(k));
    f.kostenart = art ? art[1] : (f.suite && vorher.kostenart) || null; if (art) f.verstanden.push({ feld: "kostenart", wert: art[1], text: alleWorte.find((w) => ideen([w]).has(art[0])) || art[1] });
  }
  if (f.zeit.genannt && !f.suite) { const w = f.zeit; f.verstanden.push({ feld: "zeit", wert: w.tag || (w.spanne && w.spanne.von) || w.monat, text: ma && HEUTE_UND_MORGEN.test(flach(text)) ? "heute und morgen" : w.genannt === "tag" ? w.tag : w.genannt === "spanne" ? w.spanne.wort : w.genannt === "woche" ? `KW ${w.woche.kw}` : `${MONATE[+w.monat.slice(5, 7) - 1]} ${w.monat.slice(0, 4)}` }); }
  return { id: idee.id, ...f };
}
