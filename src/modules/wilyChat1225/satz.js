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
/**
 * @param q { text, von, am, mein, vorher: [{ text, von, am }], woerter, jetzt } — `vorher` : die Nachrichten davor, die älteste zuerst
 * @returns { satz, dazu: [Wort] } | null (nichts zu lesen) ; `dazu` : was aus dem Verlauf kam, damit man es sieht
 */
export function satzAusNachricht({ text, von = "", am = null, mein = false, vorher = [], woerter = null, jetzt = new Date() } = {}) {
  let s = txt(String(text || "").replace(/^↪\s*Weitergeleitet\s*/u, "").replace(/\*(\S[^*]*)\*/gu, "$1").replace(/([^\s.!?,:;])\s*\n+\s*/gu, "$1. ")), alt; do { alt = s; s = s.replace(GRUSS, ""); } while (s !== alt); if (s.length < 3) return null;
  s = mitTag(s, am, jetzt); if (!mein) s = andereSicht(s, txt(von)); const W = woerter || {}, dazu = [], davor = L(vorher).slice(-10);
  if (/(^|[^\p{L}])(?:er|ihn|ihm)(?=$|[^\p{L}])/iu.test(s) && !genannt(s, W.personen).length) { const n = zuletzt(davor, W.personen); if (n) { s = s.replace(/(^|[^\p{L}])(?:er|ihn|ihm)(?=$|[^\p{L}])/iu, `$1${n}`); dazu.push(n); } }
  if (/(^|[^\p{L}])(?:dort|dorthin|dahin)(?=$|[^\p{L}])/iu.test(s) && !genannt(s, W.baustellen).length) { const n = zuletzt(davor, W.baustellen); if (n) { s = s.replace(/(^|[^\p{L}])(dort|dorthin|dahin)(?=$|[^\p{L}])/iu, (_, v, d) => `${v}${/hin$/iu.test(d) ? "nach" : "in"} ${n}`); dazu.push(n); } }
  return { satz: s.length > 400 ? s.slice(0, 400).replace(/\s+\S*$/u, "") : s, dazu };
}
