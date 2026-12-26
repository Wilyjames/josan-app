// ============================================================
// MA-1 26.12.2026 : EIN EINZIGES WORT MACHT NOCH KEINE MELDUNG (App des Mitarbeiters). PUR.
// « den Faden verloren », « ich find den Sammelplatz nich » bekamen « Das meldest du der Materialwirtschaft », « brauch ich etwas für die Augen, oder reicht das Übliche » bekam « Gut. Dann melde ich nichts ».
// ============================================================
import { istFrage } from "../trainiertWache1225.js";
const w = (t) => new RegExp(`(?:^|[^\\p{L}])(?:${t})(?!\\p{L})`, "iu");
/** Was fehlt oder verloren ist, liegt in keinem Lager. */
const ANDERES = w("faden|überblick|orientierung|sammelplatz|treffpunkt|knopf|button|menü|antwort\\p{L}*|rechnung\\p{L}*|quittung\\p{L}*|parkschein\\p{L}*|zettel\\p{L}*|beleg\\p{L}*|kontakte?|nummer|stunden|tage|waschmaschine|geduld|wette|(?:die|eine|der|a|de)\\s+(?:richtige\\s+)?(?:stelle|seite|baustell\\p{L}*|einstellung)");
/** « oder fehlt was », « was fehlt noch von mir » : eine Frage nach sich selbst, kein Ding. */
const FEHLT_WAS = w("fehlt\\s+(?:noch\\s+|mir\\s+|da\\s+)*(?:was|etwas|irgendwas|irgendetwas)|was\\s+fehlt");
export const keinMaterialSatz = (q) => ANDERES.test(q) || (FEHLT_WAS.test(q) && istFrage(q));
/** « nichts zu melden » sagt man kurz ; eine Frage, ein langer Satz oder « nicht gefunden » ist es nicht. */
/** « ein Warnhorn gefunden » ist kein Verlust : daraus wird keine Karte « Material verloren ». */
const WIEDER_DA = (q) => w("gefunden|gfunden").test(q) && !w("(?:nicht|nich|net|ned|nit)\\s+(?:gefunden|gfunden)").test(q);
export const nichtNichts = (q) => !WIEDER_DA(q) && (istFrage(q) || w("(?:nicht|nich|net|ned|nit)\\s+(?:gefunden|gfunden)|find\\p{L}*").test(q) || (q.split(/\s+/u).length > 9 && !w("(?:nichts|nix|nüscht|nischt|nüt)\\s+(?:\\S+\\s+){0,2}(?:meld\\p{L}*|passiert|los|vorgefallen)|alles\\s+(?:gut|ok|okay|klar|ruhig|bestens|in\\s+ordnung)").test(q)));
/** « nix zu melden », « heute nichts los » : der ganze Satz sagt es. Daraus wird keine Nachricht « Nix zu melden » an das Büro. */
export const sagtNichts = (q) => /^(?:(?:hallo|hi|moin|also|nee|nein|ne|ja|ähm?|heute|hier|bei\s+(?:mir|uns)|es\s+(?:gibt|gab|ist)|gibt\s+es|hab(?:e)?\s+ich|ich\s+hab(?:e)?)[\s,]+)*(?:nichts|nix|nüscht|nischt|nüt)\s+(?:(?:heute|hier|bei\s+(?:mir|uns))\s+)?(?:zu\s+melden|passiert|los|vorgefallen|neues)(?:\s+(?:heute|hier|gewesen))*[\s.!]*$/iu.test(q);
/** « ein Warnhorn gefunden, ist das meins » : gefragt ist, was auf dem eigenen Namen steht. */
export const fundFrage = (q) => WIEDER_DA(q) && w("(?:ist|war|is|sind)\\s+(?:das|dat|des|der|die|es)\\s+(?:eins|eine[rs]?|meins|mein\\p{L}*|von\\s+mir)|gehört\\s+(?:(?:das|der|die|es)\\s+)?(?:mir|zu\\s+mir)").test(q);
/** « fehlt », « kaputt », « keiner kommt » in einer Frage nach etwas anderem : die Frage, die gemeint ist. Eine Meldung (« ich habe den Beleg verloren ») bleibt eine Meldung. */
const GEMEINT = [
  [(q) => w("(?:park|tank)?(?:schein|beleg|zettel|quittung)\\p{L}*").test(q) && w("fehlen|fehlt|fehlts").test(q) && (istFrage(q) || w("von\\s+welche[mnr]\\s+tag\\p{L}*|von\\s+mir").test(q)) && !w("kranken?schein|attest|führerschein|verloren|weg").test(q), "Welche Belege fehlen noch von mir?"],
  [(q) => w("stunden").test(q) && w("fehlen|fehlt").test(q) && (istFrage(q) || w("oder|genug").test(q)) && !w("zettel|nachweis\\p{L}*").test(q), "Wie viele Stunden fehlen mir?"],
  [(q) => w("wer|jemand|irgendwer|irgendjemand|keiner").test(q) && w("mich\\s+(?:\\p{L}+\\s+){0,2}(?:holt|abholt|mitnimmt|fährt)").test(q), "Wer nimmt mich mit?"],
  [(q) => w("brauch\\p{L}*").test(q) && w("für\\s+(?:die|meine)\\s+(?:augen|ohren|hände)").test(q) && !w("spritz\\p{L}*|verletz\\p{L}*|arzt|blut\\p{L}*").test(q), "Was brauche ich an Schutzausrüstung?"],
  [(q) => w("lohn\\p{L}*|geld").test(q) && w("vorab|im\\s+voraus|vorschuss").test(q) && w("gebeten|beantragt|gefragt|angefragt").test(q) && w("schon|bereits|inzwischen").test(q), "Ist mein Vorschuss genehmigt?"],
];
export const gemeint = (q) => { const t = GEMEINT.find(([passt]) => passt(q)); return t ? t[1] : null; };
