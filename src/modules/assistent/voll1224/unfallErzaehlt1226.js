// 26.12.2026 — FONCTIONS-2 (COORD : « Zuerst helfen … 112 » zuerst, die Karte bleibt gleich danach), App der Mitarbeiter. PUR.
/** Wer einen Unfall erzählt (« Ich hatte einen kleinen Unfall », « … mit dem Bus »), bekommt zuerst « Zuerst helfen, 112 », nie nur eine Nachricht oder nur « Fahrzeug melden ».
 *  Ein Stau wegen fremder Autos, « kein Unfall », fast ein Unfall, « keiner verletzt », Papiere, « Unfallbericht » und ein bestellter Brief sind keiner. */
const UNFALL = /(?:^|[^\p{L}])(?:arbeits|auto|verkehrs|wege?|fahrrad)?-?unfall(?!\p{L})/iu;
const KEINER = /(?:^|[^\p{L}])(?:stau\p{L}*|vollsperrung|umleitung|kein\p{L}*\s+(?:\p{L}+\s+)?\p{L}*unfall|nie\p{L}*|beinahe?|fast|(?:keiner|nicht)\s+(?:\p{L}+\s+)?verletzt|versicherung\p{L}*|bericht|formular)(?!\p{L})/iu, BRIEF = /^(?:bitte\s+)?(?:schreib|sag|meld|frag)\p{L}*(?!\p{L})|^(?:problem|panne|unfall|mein\s+anliegen)\b[^:]{0,30}:/iu;
export const unfallErzaehlt = (s) => { const t = String(s == null ? "" : s).trim(); return UNFALL.test(t) && !KEINER.test(t) && !BRIEF.test(t); };
/** « unfall mit dem bus blechschaden » : nur der Wagen ; die Karte « Fahrzeug melden » öffnet gleich (sie nennt 112 selbst). */
export const nurBlech = (s) => /(?:^|[^\p{L}])(?:blech|sach)sch[aä]den?(?!\p{L})/iu.test(String(s || ""));
