// 25.12.2026 — FONCTIONS-2 : was der Motor auf dem Gerät hört, kommt klein und ohne Satzzeichen (« wir haben zehn schwellen gewechselt punkt »).
// Hier wird es so geschrieben, wie es in einem Bericht steht. PUR, bis auf das Holen der Wortliste (/stimme/nomen-1.txt, von unserer Seite, einmal je Seite).
let liste = null;
/** Die Hauptwörter, die sicher groß geschrieben werden : Promise<Set>. Kommt die Datei nicht, bleibt es bei Tagen, Monaten und Satzanfang. */
export function nomenHolen(w = typeof window === "undefined" ? null : window) {
  if (!liste) liste = Promise.resolve().then(() => w.fetch("/stimme/nomen-1.txt")).then((r) => (r && r.ok ? r.text() : Promise.reject(new Error("nomen")))).then((t) => new Set(t.trim().split(/\s+/)), () => { liste = null; return new Set(); });
  return liste;
}
const IMMER = new Set("montag dienstag mittwoch donnerstag freitag samstag sonntag januar februar märz april mai juni juli august september oktober november dezember euro uhr".split(" "));
/** Worte vom Bau, die in der allgemeinen Liste fehlen, weil sie anderswo auch klein stehen. */
const BAU = new Set("pumpe pumpen schrott statiker bohrer säge kette ketten schraube schrauben schaufel walze rolle presse zange klemme klemmen winde waage harke planke bohle bohlen stütze stützen verankerung absperrung baken plane weiche weichen schwelle schwellen schotter kabel gleis gleise bagger kran polier monteur helm helme weste westen zaun graben stau sperrung lieferung prüfung abnahme betra lkw".split(" ")), GANZ_GROSS = new Set(["tüv", "lkw", "pkw", "bü"]);
/** Diese Wörter sind auch Tunwort oder Umstand : groß nur mit einem Begleiter davor (« die arbeiten », « am morgen »). */
const DOPPELT = new Set("arbeiten fragen schienen sorgen morgen ende posten sinn scheine lager essen treffen vorhaben".split(" "));
const BEGLEITER = /^(der|die|das|des|den|ein|eine|einen|einem|einer|eines|kein|keine|keinen|mein|meine|unser|unsere|am|im|zum|zur|beim|vom|ins|alle|viele|neue|neuen|weitere|zwei|drei|\d+)$/;
const VOR_PUNKT = /^(der|den|dem|einen|einem|ein|diesem|diesen|jeder|jeden|letzte[rn]?|wichtige[rn]?|am|zum|im|vom|erste[rn]?|zweite[rn]?|dritte[rn]?|mein|unser|nächste[rn]?|offene[rn]?|\d+\.)$/;
const ZEICHEN = { punkt: ".", komma: ",", fragezeichen: "?", ausrufezeichen: "!", doppelpunkt: ":" };

/** « punkt », « komma », « neue zeile » gesprochen → geschrieben ; « 2 komma 5 » → « 2,5 » ; « der letzte punkt » bleibt ein Wort. */
export function satzzeichen(text) {
  const w = String(text || "").replace(/(\d) komma (\d)/gi, "$1,$2").split(/\s+/).filter(Boolean), aus = [];
  for (let i = 0; i < w.length; i++) {
    const k = w[i].toLowerCase(), vor = (aus.at(-1) || "").toLowerCase();
    if (/^neuer?$/.test(k) && /^(zeile|absatz)$/.test((w[i + 1] || "").toLowerCase())) { aus.push("\n"); i++; continue; }
    if (ZEICHEN[k] && aus.length && vor !== "\n" && !(k === "punkt" && VOR_PUNKT.test(vor))) { aus[aus.length - 1] = aus.at(-1).replace(/[.,?!:]$/, "") + ZEICHEN[k]; continue; }
    aus.push(w[i]);
  }
  return aus.join(" ").replace(/ ?\n ?/g, "\n");
}
/** Hauptwörter, Tage, Monate und Satzanfänge groß. Was schon groß ist (ein Name), bleibt. */
export function grossSchreiben(text, nomen) {
  let vor = "", anfang = true;
  return String(text || "").replace(/\n|[^\s]+/g, (x) => {
    if (x === "\n") { anfang = true; vor = ""; return x; }
    const kern = x.replace(/[^\p{L}\p{N}-]/gu, ""), k = kern.toLowerCase();
    const hoch = anfang || IMMER.has(k) || BAU.has(k) || (DOPPELT.has(k) ? BEGLEITER.test(vor) : !!(nomen && nomen.has(k)));
    vor = k; anfang = /[.!?]$/.test(x) && !/^\d+\.$/.test(x);
    return GANZ_GROSS.has(k) ? x.toUpperCase() : hoch ? x.replace(/\p{L}/u, (b) => b.toUpperCase()) : x;
  });
}
/** Was der Motor im Bericht regelmäßig verwechselt und der Satz selbst verrät : « 6 man » → « 6 Mann » ; « die Lieferung kann 2 Stunden zu spät » → « kam » (ohne Tunwort dahinter) ; « im Lager vielen Schrauben » → « fehlen ». */
export const berichtRichten = (text) => String(text || "").replace(/(^|\s)(\d+) man(?=\s|$|[.,])/gi, "$1$2 Mann").replace(/\bkann((?: \S+){0,4}? zu spät)(?! (?:kommen|sein|werden|losfahren|anfangen))/g, "kam$1").replace(/\btüv v\b/gi, "tüv").replace(/((?:^|\s)(?:lager|büro|hier|es|uns|noch|baustelle|unterkunft)) vielen(?! dank)(?=\s)/gi, "$1 fehlen").replace(/\bwieviel(e?)\b/g, "wie viel$1").replace(/\berwartet (?=auf (?:mich|dich|uns|euch|ihn|sie|den|die|das|dem|einen|eine|einem|einer)\b)/g, "er wartet ");
/** « die zu fahrt » → « die Zufahrt » : hinter einem Artikel steht kein « zu », « an », « aus » vor einem Hauptwort ; zusammen ist es ein Wort der Liste. */
export const zusammenZiehen = (text, nomen) => (nomen && nomen.size ? String(text || "").replace(/(^|\s)(der|die|das|den|dem|des|eine?|einen|einem|einer|keine?|unsere?|eure?)( )(zu|ab|an|auf|aus|ein|um|vor|über|unter|nach|bei|mit) (\p{L}+)/giu, (x, l, art, _, p, w) => (nomen.has((p + w).toLowerCase()) ? `${l}${art} ${p}${w}` : x)) : String(text || ""));
/** Schimpfwörter, die der Motor statt eines undeutlichen Wortes schreibt : in einem Bericht oder Chat steht dafür « … », und die Person sieht es. */
const DERB = /^(fick\p{L}*|gefickt\p{L}*|schei(ß|ss)\p{L}*|arsch\p{L}*|fotze\p{L}*|nutte\p{L}*|hure\p{L}*|schlampe\p{L}*|wichs\p{L}*|pimmel|schwanz|titten|nazi\p{L}*|hitler|sex|porno\p{L}*|vergewaltig\p{L}*)$/iu;
export const derb = (wort) => DERB.test(String(wort || ""));
/** Ein Stück Bericht, fertig geschrieben. */
export const berichtSchreiben = (text, nomen) => grossSchreiben(satzzeichen(zusammenZiehen(berichtRichten(text), nomen)), nomen);
