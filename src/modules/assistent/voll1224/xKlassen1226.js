// A4, 26.12.2026 — drei Klassen des trainierten Lesers ohne eigene Karte : « x:angebot-schreiben », « x:diagramm-stunden », « x:geraet-abmelden ». PUR.
// Nennt der Leser eine davon, ist das schon entschieden (« ⇢x:<Klasse> <gesagter Satz> ») : hier steht, was Wily dann sagt oder welche Frage er stellt. Die Werte kommen nur aus dem gesagten Satz.
import { txt } from "../handelnBueroHilfe.js"; import { X_RUF } from "../../../lib/assistent/trainiert/marken1225.js"; import { werteImSatz } from "./werteImSatz1225.js"; import { diagrammFrage } from "./diagramm1226.js"; import { geraetAb } from "./geraetAb1226.js";
const W = (s) => new RegExp(`(?:^|[^\\p{L}\\d])(?:${s})(?![\\p{L}\\d])`, "iu");

const ANGEBOT = W("(?:\\p{L}*(?:an)?gebots?entwurf|(?:neu|zusatz|festpreis|preis|pauschal|kosten)?-?angebot|(?:kosten)?voranschlag|offerte?|teklif|ofert[aęy]?)"), MACHEN = W("leg|lege|anlegen|mach|mache|machen|schreib|schreibe|schreiben|erstell\\p{L}*|setz|setze|aufsetzen|bereite|vorbereiten|tipp|tippe|rechne|kalkulier\\p{L}*|bau|bauen|fang|anfangen|stell|zusammenstell\\p{L}*|zsamm|zusammen|fertig\\p{L}*|brauch\\p{L}*|brauchet|möcht\\p{L}*|hätt\\p{L}*|will|wollen|soll|werden|biete|anbieten|hazırla|zrób|bitte|neue?s?|entwurf|rausgeben");
const NUR_NAME = /^(?:hey\s+)?(?:wily[,\s]+)?(?:bitte\s+)?(?:eine?n?\s+|neues\s+|schriftliches\s+)*(?:\p{L}*angebot(?:sentwurf)?|(?:kosten)?voranschlag)\s+(?:für|an|über|neu)(?!\p{L})/iu;
/** « Neuer Kunde Muster Bau, wir haben ihm schon ein Angebot gemacht » : angelegt wird der Kunde. */
const NEUER_KUNDE = /^(?:bevor|weil|damit|ehe|sobald|da)\s|^neuer\s+(?:kunde|auftraggeber)|(?:kunden?|auftraggeber|firma)\s[^,.:]*(?:angelegt|in\s+der\s+liste)/iu;
const SCHON = W("nachtrag\\p{L}*|offen\\p{L}*|schon\\s+(?:raus|da|angenommen|geschickt)|wann|wo|wer|wie\\s+viele?|welche[srnm]?|angenommen|abgelehnt|absag\\p{L}*|zurückzieh\\p{L}*|nachfass\\p{L}*|gültig\\p{L}*|prüf\\p{L}*|hinweis|bindefrist|schick\\p{L}*|send\\p{L}*|mail|e-mail|lösch\\p{L}*|archiv\\p{L}*|zeig\\p{L}*|öffne|such\\p{L}*|aufgabe|erinner\\p{L}*|notier\\p{L}*|nachricht|sag|unterkunft|hotel|pension|vermieter|werkstatt|lieferant\\p{L}*|bewerb\\p{L}*|sperr|stundensatz\\s+änder\\p{L}*");
/** « Leg für Kunde Zwei ein Angebot an » : Angebote schreibt die App nicht. Wily sagt es und bietet die Aufgabe an, mit dem gesagten Satz. */
const angebot = (s) => { const was = s.replace(/^(?:hey\s+)?wily[,\s]+/iu, "").replace(/^(?:bitte\s+)?(?:leg|mach|schreib|erstell|setz|bereite|tipp|rechne)e?\s+(?:mir\s+|bitte\s+|mal\s+|ma\s+|eben\s+)*/iu, "").replace(/\s*\bangebot\s+an(?=[\s,:]|$)/iu, " Angebot").replace(/[\s.!?]+$/u, ""); return { kopf: "Ein Angebot schreibe ich nicht selbst. Es ist noch nichts angelegt.", mehr: [], frage: "Wie soll es weitergehen?", chips: [{ text: "Aufgabe für mich", frage: `Leg mir eine Aufgabe an: Angebot schreiben, ${was}` }, { text: "Offene Angebote zeigen", frage: "Welche Angebote sind offen?" }] }; };
/** Ohne den trainierten Leser, nur wenn der Satz es klar sagt : sonst sperrte « Angebotsentwurf für Kunde Zwei, Leistung Absperrgitter » den Kunden. */
export function angebotFrage(q, { drole = null } = {}) { const s = txt(q); return ["projektmanager", "verwaltung", "chefin", "master"].includes(drole) && ((ANGEBOT.test(s) && MACHEN.test(s)) || NUR_NAME.test(s)) && !SCHON.test(s) && !NEUER_KUNDE.test(s) && !/^(?:ist|sind|hat|haben|gibt|was|wie)\s[^,]*\?\s*$/iu.test(s) ? angebot(s) : null; }

/** « ⇢x:<Klasse> <gesagter Satz> » → ein Satz, den die App schon liest, oder { kopf, mehr, frage, chips } ; `null` : das ist keiner von den dreien. */
export function xAntwort(ruf, { welt = null, kontext = null, jetzt = new Date() } = {}) {
  const m = X_RUF.exec(String(ruf || "")), drole = kontext && kontext.drole; if (!m || !drole || m[1].startsWith("va:")) return null; const s = txt(m[2]);
  if (m[1] === "x:angebot-schreiben") return angebot(s);
  const w = werteImSatz(s, { welt, jetzt }); return m[1] === "x:diagramm-stunden" ? diagrammFrage(w.s || s, w, { drole, jetzt, sicher: true }) : geraetAb(w.s || s, w, { drole, sicher: true });
}
/** Die Form der Antwort im Gespräch (wie in unterwegs.js) : der Kopf, was dazu gehört, die Frage und die Knöpfe. */
export const antwortForm = ({ kopf, mehr = [], frage = "", chips = [] }) => ({ sprache: "de", art: frage ? "praezisierung" : "antwort", kurz: true, saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).map((text) => ({ text })), ...(frage ? [{ text: frage }] : [])], gesten: [], ...(chips.length ? { vorschlaege: chips } : {}) });
