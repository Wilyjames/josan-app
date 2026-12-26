// 26.12.2026 · « WILY DAMIT BEAUFTRAGEN » IN DER APP (ZWILLING-SMART-4 ; clé team:wily_aus_chat_1225) — zwei Dinge vor dem Auftrag. PUR.
//  ① So spricht man ins Telefon : « ja hallo ich wollte mal fragen wann … », « äh fünf warnwesten ». Das Füllwort geht weg, die Zahl wird eine Zahl ; sonst bleibt jedes Wort.
//  ② « ich » in der Nachricht einer Kollegin ist SIE, nicht wer sie liest : « Ich komme später » wird nie meine Verspätung. Weitergeben heißt : mit ihrem Namen. Was nicht sicher ist, fragt Wily ({ wahl, titel }).
//  Gehört in der App (scripts/wily-chat-1225/dreissig-sakra.json).
const txt = (v) => String(v == null ? "" : v).replace(/\s+/gu, " ").trim(), gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const W = "\\s+(?:(?:bitte|mal|nur|kurz|schnell|noch|vielleicht|eben|dich|euch|sie|gern|gerne)\\s+)*";
const VORN = [/^(?:ja|also|naja|na|so|okay|ok|hey|hallo|hi|moin|servus|nun|übrigens)(?=[\s,])[\s,]+/iu, new RegExp(`^ich\\s+(?:wollte|will|möchte|muss)${W}(?:fragen|wissen)[\\s,:]+`, "iu"), new RegExp(`^(?:kannst|könntest)\\s+du\\s+mir${W}sagen[\\s,:]+`, "iu"), new RegExp(`^(?:weißt|weisst)\\s+du${W.replace("bitte", "bitte|zufällig|schon")}(?=(?:w\\p{L}+|ob)\\s)`, "iu"), new RegExp(`^sag(?:t)?\\s+mir${W}(?=(?:w\\p{L}+|ob)\\s)`, "iu"),
  /^(?:sag|hör)\s+mal[\s,]+(?!(?:bitte\s+)?(?:dem|der|im|den)\s)/iu, /^du[\s,]+(?=(?:sag|hör|kannst|könntest|hast|weißt|melde|schreib|wer|wie|wo|wann|was|welche\p{L}*|ich|wir|uns)(?=\s))/iu, /^(?:(?:nur|ne|eine|kurze|kleine)\s+)*frage[\s,:]+(?=\p{L})/iu];
const ZAHL = { zwei: 2, zwo: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, fünfzehn: 15, zwanzig: 20, dreißig: 30, fünfzig: 50, hundert: 100 }, FEHLT = /(?:^|\s)(?:brauchen|braucht|fehlen|fehlt)(?=\s)/iu;
export function entfuellt(satz) {
  let s = txt(txt(satz).replace(/(^|[\s,])(?:ä+h+m?|ö+h+m?|hm+)(?=$|[\s,.])[,.]?/giu, "$1")), vor; do { vor = s; for (const r of VORN) { const n = s.replace(r, ""); if (n.length > 5) s = n; } } while (s !== vor);
  if (FEHLT.test(s)) s = s.replace(new RegExp(`(^|\\s)(${Object.keys(ZAHL).join("|")})\\s+(?!uhr|stunden|minuten|tage|leute|mann)(\\p{L}{3,})`, "giu"), (_, v, z, n) => `${v}${ZAHL[z.toLowerCase()]} ${/(?:e|en|er)$/u.test(n) && /^(?:neue|weitere|große|kleine|rote|gelbe|lange|kurze|alte)/iu.test(n) ? n : gross(n)}`);
  return s;
}

const ICH = /(^|[\s,„(])(?:ich|mir|mich|mein(?:e[nmrs]?)?)(?=$|[\s,.!?:“)])/iu, DU = /(^|\s)(?:du|dir|dich|dein(?:e[nmrs]?)?|euch|euer|eure[nmrs]?|ihr)(?=$|[\s,.!?])/iu, NAME = /^\p{Lu}[\p{L}'-]+(?:\s+\p{Lu}[\p{L}'-]+)+$/u;
const PRIVAT = /krank|attest|arzt|schwanger|lohn|gehalt|geld|€|\beuro\b|vorschuss|kündig|abmahn/iu;
const TAG = /(?:^|\s)((?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\d{1,2}\.\d{1,2}\.(?:\d{4})?)|heute|übermorgen|morgen)(?=$|[\s,?!])/iu;
const AN = "(?:(?:dem|der|im|den)\\s+)?(?:büro|disposition|dispo|einsatzleitung)", BITTE = [new RegExp(`^(?:kannst|könntest|würdest|magst)\\s+du${W}(?:${AN}${W})?(?:bescheid\\s+(?:geben|sagen)|melden|sagen|schreiben|ausrichten|weitergeben)[\\s,]+dass\\s+(.+)$`, "iu"), new RegExp(`^(?:sag|gib|melde|schreib|richte)(?:${W}|\\s+)(?:${AN}(?=[\\s,]))?[\\s,]*(?:(?:bescheid|aus)[\\s,]+)?dass\\s+(.+)$`, "iu")];
/** « ich am Montag 20 Minuten später komme » + Alba Testmann → « Alba Testmann kommt am Montag 20 Minuten später » ; ein Verb, das wir nicht beugen können, oder noch ein « mein » : null. */
export function ihrSatz(neben, name, beugen) { const m = /^ich\s+(.+?)\s+(\p{L}+)$/iu.exec(txt(neben).replace(/[.!?]+$/u, "")); if (!m || ICH.test(m[1]) || DU.test(m[1]) || /[,;:]/u.test(m[1])) return null; const v = beugen(m[2]); return v ? `${name} ${v} ${m[1]}` : null; }
/**
 * @param satz die Nachricht ohne Gruß ; von : wer sie schrieb ; beugen(verb) : « komme » → « kommt » (satz.js)
 * @returns null (kein « ich » darin, oder der Name fehlt) | { satz } | { wahl, titel, hinweis } — `wahl` darf leer sein : dann sagt Wily nur, warum er nichts tut
 */
export function ihrIch(satz, { von = "", dispo = false, beugen = () => null } = {}) {
  const t = txt(satz), name = txt(von); if (!ICH.test(t) || !(dispo || NAME.test(name))) return null; const frage = t.replace(/\s*[?.!]+$/u, "");
  if (!dispo && !PRIVAT.test(t)) for (const r of BITTE) { const m = r.exec(frage), s = m && ihrSatz(m[1], name, beugen); if (s) return { satz: `Schreib der Disposition: ${s}` }; }
  const tag = (TAG.exec(frage) || [])[1];
  if (!dispo && /^(?:wann|wo|um\s+wie\s*viel|bis\s+wann|wie\s+lange|bin|arbeite|muss|soll|habe?)(?=\s)/iu.test(frage) && !/(?:^|\s)mein/iu.test(frage) && /arbeit|eingeteilt|dabei|schicht|dienst|da\s+sein|anfang|(?:mit|bei)\s+(?:dir|euch|uns)/iu.test(frage) && !/urlaub|frei|krank/iu.test(frage)) return { satz: `Mit wem arbeite ich${tag ? ` ${/^(?:am\s|heute|morgen|übermorgen)/iu.test(tag) ? tag : `am ${tag}`}` : ""}?` };
  if (dispo && DU.test(t)) return null;   // « Ich brauche noch deine Stunden » : das Büro meint dich
  const privat = PRIVAT.test(t), titel = dispo ? "Das Büro schreibt hier von sich." : DU.test(t) ? `Das ist zwischen dir und ${name}.` : `${name} schreibt hier von sich.`;
  if (dispo || privat) return { wahl: [], titel, hinweis: privat ? "Das meldet jeder selbst in seiner App. Unter deinem Namen meldet Wily dafür nichts." : "Unter deinem Namen meldet Wily dafür nichts." };
  return { titel, hinweis: "Unter deinem Namen meldet Wily dafür nichts. Du kannst es dem Büro weitergeben.", wahl: [{ text: "Dem Büro weitergeben", satz: `Schreib der Disposition: ${name} schreibt: ${gross(t)}` }] };
}
