// 25.12.2026 · « WILY DAMIT BEAUFTRAGEN » (ZWILLING-SMART-4 ; clé team:wily_aus_chat_1225) — aus der Nachricht eines Kollegen wird der Satz, den man selbst zu Wily sagen würde. PUR.
//  « ich brauch am Montag ein Auto » (Linus) → « Linus Tannreich braucht am Montag ein Auto ». « gib ihm den Bus » → « ihm » ist, wer im Verlauf davor als Einziger genannt war.
//  « morgen » gilt vom Tag der Nachricht aus, nicht von heute. Was nicht sicher ist, bleibt stehen, wie es geschrieben wurde : Wily fragt dann selbst.
import { berlinTag, berlinTagPlus, anzeigeTag } from "../../lib/dates.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), L = (x) => (Array.isArray(x) ? x : []), klein = (x) => txt(x).toLowerCase();
const wort = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), RAND = "(?=$|[^\\p{L}\\d])", VOR = "(^|[^\\p{L}\\d])";
/** Der Gruß, die Anrede, das Zeichen « Weitergeleitet » : nichts davon gehört zum Auftrag. */
const GRUSS = /^(?:(?:hallo|hi|hey|moin(?:\s+moin)?|servus|gude|na|guten\s+(?:morgen|tag|abend))(?:\s+(?:zusammen|leute|chef|chefin|ihr|kollegen|team|@?\p{Lu}[\p{L}-]*))*\s*[,!.:–-]+\s*|@\p{L}[\p{L}-]*(?:\s+\p{Lu}[\p{L}-]*)?\s*[,:]?\s+)/iu;
const DRITTE = { bin: "ist", habe: "hat", hab: "hat", kann: "kann", muss: "muss", will: "will", darf: "darf", soll: "soll", möchte: "möchte", moechte: "möchte", hätte: "hätte", würde: "würde", könnte: "könnte", werde: "wird", weiß: "weiß", fahre: "fährt", fahr: "fährt", nehme: "nimmt", nehm: "nimmt", schlafe: "schläft", schlaf: "schläft", gebe: "gibt", geb: "gibt", war: "war", konnte: "konnte", musste: "musste", wollte: "wollte", hatte: "hatte", brauch: "braucht", krieg: "kriegt", komm: "kommt", such: "sucht", steh: "steht", mach: "macht", arbeite: "arbeitet" };
const drittes = (v) => { const k = v.toLowerCase(); return DRITTE[k] || (/[dt]e$/u.test(k) ? `${v}t` : /e$/u.test(k) ? `${v.slice(0, -1)}t` : null); };
/** « ich » eines anderen wird sein Name. Ein Verb, das wir nicht beugen können, lässt den Satz, wie er ist. */
export function andereSicht(satz, name) {
  if (!name) return satz; let s = satz;
  s = s.replace(new RegExp(`${VOR}ich\\s+(\\p{L}+)${RAND}`, "giu"), (g, v, verb) => { const d = drittes(verb); return d ? `${v}${name} ${d}` : g; });
  s = s.replace(new RegExp(`${VOR}(\\p{L}+)\\s+ich${RAND}`, "giu"), (g, v, verb) => { const d = drittes(verb); return d ? `${v}${/^\p{Lu}/u.test(verb) ? d[0].toUpperCase() + d.slice(1) : d} ${name}` : g; });
  if (new RegExp(`${VOR}ich${RAND}`, "iu").test(s)) return satz;
  s = s.replace(new RegExp(`${VOR}(?:mir|mich)${RAND}`, "giu"), `$1${name}`);
  return s.replace(new RegExp(`${VOR}mein(?:e[nmrs]?)?\\s+(\\p{Lu}[\\p{L}-]*)${RAND}`, "gu"), `$1$2 von ${name}`).replace(new RegExp(`^Mein(?:e[nmrs]?)?\\s+(\\p{Lu}[\\p{L}-]*)${RAND}`, "u"), `$1 von ${name}`);
}
const TAGE = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], NACH = { heute: 0, morgen: 1, übermorgen: 2, uebermorgen: 2, gestern: -1 };
/** Eine Nachricht von gestern : « morgen » ist heute. Von heute : nichts zu tun, Wily liest den Tag selbst. */
export function mitTag(satz, am, jetzt = new Date()) {
  const vom = am ? berlinTag(new Date(am)) : "", heute = berlinTag(jetzt); if (!vom || vom === heute || !/^\d{4}-/u.test(vom)) return satz;
  const w = new Date(`${vom}T12:00:00Z`).getUTCDay(), zu = (g, v, pre, k) => { const n = klein(k); const d = n in NACH ? NACH[n] : ((TAGE.indexOf(n === "sonnabend" ? "samstag" : n) - w + 7) % 7) || 7; const p = klein(pre); return `${v}${p && p !== "am" ? `${txt(pre)} ` : `${/^\p{Lu}/u.test(txt(pre)) ? "Am" : "am"} `}${anzeigeTag(berlinTagPlus(vom, d))}`; };
  return satz.replace(new RegExp(`${VOR}(?:(am|ab|bis|von|vom|für)\\s+)?(heute|übermorgen|uebermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)${RAND}`, "giu"), zu)
    .replace(new RegExp(`${VOR}(?:(ab|bis|für)\\s+)?(morgen)${RAND}`, "gu"), zu);   // « Morgen » groß ist die Tageszeit, « morgen » klein der Tag
}
const genannt = (t, namen) => { const voll = L(namen).filter((n) => new RegExp(`${VOR}${wort(n)}${RAND}`, "iu").test(t)); if (voll.length) return voll; return L(namen).filter((n) => { const v = txt(n).split(" ")[0]; return v.length > 2 && new RegExp(`${VOR}${wort(v)}${RAND}`, "u").test(t) && L(namen).filter((x) => txt(x).split(" ")[0] === v).length === 1; }); };
const zuletzt = (vorher, namen) => { for (const m of [...L(vorher)].reverse()) { const l = genannt(txt(m.text), namen); if (l.length === 1) return l[0]; if (l.length) return null; } return null; };   // zwei Namen in derselben Nachricht : niemand rät, wer gemeint ist
/** Ein Mitarbeiter fragt ohne « ich » : « Wo ist der Treffpunkt? », « Wann ist morgen Beginn? ». Er meint seinen. Vier Arten, je eine Fassung, die Wily für genau diese Person beantwortet (in der App gehört, 25.12.2026) ; alles andere bleibt stehen. */
const SEINS = [[/treffpunkt|abfahrt|einstieg|fahrer|mitfahr|(?:wer|wem)\s+fährt|(?:wer|wem)\s+fahren|(?:wer|holt)\s.*\babholt?/iu, "Mit wem fährt"], [/(?:welche[nrs]?|was für ein(?:en)?|wo ist (?:das|mein))\s+(?:firmen)?(?:auto|fahrzeug|wagen)(?!\p{L})/iu, "Welches Auto hat"], [/hotel|unterkunft|pension|zimmer|schlafen|übernacht/iu, "Wo schläft"], [/beginn|anfang|fangen|feierabend|schicht|baustelle|einsatz|arbeit|uhrzeit|(?:wie\s?viel|welche)\s+uhr|wann\s+(?:morgen|geht|müssen)/iu, "Wann arbeitet"]];
const ZEIT = new RegExp(`${VOR}((?:am\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?)|heute|übermorgen|morgen|(?:diese|nächste|kommende)\\s+woche)${RAND}`, "giu");
export function fuerWen(satz, name, W = {}) {
  const t = txt(satz); if (!name || !/^(?:und\s+)?(?:w(?:o|ann|er|em|elche\p{L}*|as|ohin|ie)|um|mit|in|ab|auf)(?!\p{L})/iu.test(t) || /[.!?].*\p{L}/u.test(t.replace(/\d+\.(?:\d+\.?)*/gu, "")) || t.split(" ").length > 12) return satz;
  if (/(^|[^\p{L}])(?:frei\p{L}*|alle\p{L}*|andere\p{L}*|ihr|euch|du|dir|dich|sie|er|ihm|ihn|viele|jede\p{L}*|kein\p{L}*|gibt)(?=$|[^\p{L}])/iu.test(t) || genannt(t, W.personen).length || genannt(t, W.baustellen).length) return satz;
  const art = SEINS.find(([re]) => re.test(t)), z = [...t.matchAll(ZEIT)].map((m) => m[2]); if (!art || z.length > 1) return satz;
  return `${art[1]} ${name}${z[0] ? ` ${/^(?:\d|\p{L}+tag$|mittwoch$)/iu.test(z[0]) ? `am ${z[0]}` : z[0]}` : ""}?`;
}
/**
 * @param q { text, von, am, mein, vorher: [{ text, von, am }], woerter, jetzt } — `vorher` : die Nachrichten davor, die älteste zuerst
 * @returns { satz, dazu: [Wort] } | null (nichts zu lesen) ; `dazu` : was aus dem Verlauf kam, damit man es sieht
 */
export function satzAusNachricht({ text, von = "", am = null, mein = false, vorher = [], woerter = null, jetzt = new Date(), mitarbeiter = "" } = {}) {
  let s = txt(String(text || "").replace(/^↪\s*Weitergeleitet\s*/u, "").replace(/\*(\S[^*]*)\*/gu, "$1").replace(/([^\s.!?,:;])\s*\n+\s*/gu, "$1. ")), alt; do { alt = s; s = s.replace(GRUSS, ""); } while (s !== alt); if (s.length < 3) return null;
  s = mitTag(s, am, jetzt); if (!mein) s = andereSicht(s, txt(von)); const W = woerter || {}, dazu = [], davor = L(vorher).slice(-10);
  if (/(^|[^\p{L}])(?:er|ihn|ihm)(?=$|[^\p{L}])/iu.test(s) && !genannt(s, W.personen).length) { const n = zuletzt(davor, W.personen); if (n) { s = s.replace(/(^|[^\p{L}])(?:er|ihn|ihm)(?=$|[^\p{L}])/iu, `$1${n}`); dazu.push(n); } }
  if (/(^|[^\p{L}])(?:dort|dorthin|dahin)(?=$|[^\p{L}])/iu.test(s) && !genannt(s, W.baustellen).length) { const n = zuletzt(davor, W.baustellen); if (n) { s = s.replace(/(^|[^\p{L}])(dort|dorthin|dahin)(?=$|[^\p{L}])/iu, (_, v, d) => `${v}${/hin$/iu.test(d) ? "nach" : "in"} ${n}`); dazu.push(n); } }
  s = fuerWen(s, mein ? "" : txt(mitarbeiter), W);
  return { satz: s.length > 400 ? s.slice(0, 400).replace(/\s+\S*$/u, "") : s, dazu };
}

/** App der Mitarbeiter : wer « du » liest, ist selbst gemeint. « Wann bist du morgen da » → « Wann bin ich morgen da » ; dasselbe für Wilys Antwort, bevor sie unter dem eigenen Namen in den Chat geht. Ein Verb, das wir nicht beugen können : null. */
const ERSTE = { bist: "bin", hast: "habe", kannst: "kann", musst: "muss", willst: "will", darfst: "darf", sollst: "soll", magst: "mag", weißt: "weiß", wirst: "werde", warst: "war", hattest: "hatte", könntest: "könnte", würdest: "würde", möchtest: "möchte", solltest: "sollte", müsstest: "müsste", wärst: "wäre", hättest: "hätte", fährst: "fahre", schläfst: "schlafe", nimmst: "nehme", gibst: "gebe", siehst: "sehe", liest: "lese", hältst: "halte", trägst: "trage", triffst: "treffe", bekommst: "bekomme", isst: "esse", vergisst: "vergesse", hilfst: "helfe", sprichst: "spreche" };
const erstes = (v) => { const k = v.toLowerCase(), n = ERSTE[k] || (/^(?:selbst|sonst|meist|erst|fast|dienst|angst|kunst|herbst|zuerst|höchst|längst)$/u.test(k) ? null : (/[dt]est$/u.test(k) ? k.slice(0, -2) : /[^aeiouäöü]st$/u.test(k) || /(?:au|eu|äu|ei|ie|eh|oh|ah|uh)st$/u.test(k) ? `${k.slice(0, -2)}e` : null)); return n && /^\p{Lu}/u.test(v) ? n[0].toUpperCase() + n.slice(1) : n; };
export function ichStattDu(satz) {
  let s = String(satz || ""), offen = false; const tun = (d, verb, dreh) => { const e = erstes(verb); if (!e) { offen = true; return null; } return dreh ? `${e} ich` : `${/^D/u.test(d) ? "Ich" : "ich"} ${e}`; };
  s = s.replace(new RegExp(`${VOR}(\\p{L}+st)\\s+du${RAND}`, "giu"), (g, v, verb) => { const x = tun("du", verb, true); return x ? `${v}${x}` : g; });
  s = s.replace(new RegExp(`${VOR}(du)\\s+(\\p{L}+st)${RAND}`, "giu"), (g, v, d, verb) => { const x = tun(d, verb, false); return x ? `${v}${x}` : g; });
  if (offen || new RegExp(`${VOR}du${RAND}`, "iu").test(s) || (s !== String(satz || "") && (s.match(/\p{L}+/gu) || []).some((w) => w in ERSTE || /^\p{Ll}{3,}[dt]est$/u.test(w)))) return null;   // « du hast frei und arbeitest nicht » : das zweite Verb bliebe stehen
  return s.replace(new RegExp(`${VOR}(d)(ir|ich)${RAND}`, "giu"), (g, v, d, r) => `${v}${d === "D" ? "M" : "m"}${r}`).replace(new RegExp(`${VOR}(d)(ein(?:e[nmrs]?)?)${RAND}`, "giu"), (g, v, d, r) => `${v}${d === "D" ? "M" : "m"}${r}`);
}
/** Dieselbe Nachricht, in der App der Mitarbeiter gelesen. « dazu » bleibt leer : hier wird niemand aus dem Verlauf geraten. */
export function satzFuerMich(q) { const a = satzAusNachricht({ ...q, von: "", woerter: null, vorher: [] }); return a && { satz: ichStattDu(a.satz) || a.satz, dazu: [] }; }

/** Wilys Antwort geht an die Person selbst : « Enno Sandmark ist am Montag in … » wird « Du bist am Montag in … ». Was sich nicht sicher drehen lässt, behält den Namen. */
const ZWEITE = { ist: "bist", war: "warst", hat: "hast", fährt: "fährst", arbeitet: "arbeitest", wohnt: "wohnst", schläft: "schläfst", kommt: "kommst" };
export function duStattName(satz, name) {
  const t = String(satz || ""), n = txt(name); if (!n || !t.includes(n)) return t; const N = wort(n), V = Object.keys(ZWEITE).join("|");
  const s = t.replace(new RegExp(`(^|: )${N} (${V})${RAND}`, "gu"), (g, v, verb) => `${v}Du ${ZWEITE[verb]}`).replace(new RegExp(` für ${N}${RAND}`, "gu"), " für dich").replace(new RegExp(`, ${N}: `, "gu"), ": ").replace(new RegExp(`: ${N}, `, "gu"), ": ");
  return s.includes(n) || (s.includes("Du ") && new RegExp(` und (?:${V})${RAND}`, "u").test(s)) ? t : s;   // « … und hat frei » : das zweite Verb bliebe stehen
}
/** « Jaro fährt um 06:00 Uhr mit Ida nach … », an Jaro : wer fährt, bleibt ungenannt. Nur diese eine Stelle, nur in seinem eigenen Satz. */
export function ohneFahrer(satz, name, personen) {
  const t = String(satz || ""), n = txt(name), i = n ? t.indexOf(`${n} fährt `) : -1; if (i < 0) return t;
  const wer = L(personen).filter((p) => txt(p) && txt(p) !== n && t.includes(` mit ${txt(p)} nach `, i)); return wer.length === 1 ? t.replace(` mit ${txt(wer[0])} nach `, " mit jemandem aus dem Team nach ") : t;
}
