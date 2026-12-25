// ============================================================
//  WENDUNGEN VON DER BAUSTELLE (MA-3, 25.12.2026). PUR : ein kurzer, gesprochener Satz → der Satz, den Wily schon sicher beantwortet.
//  Gemessen an neuen Sätzen : « wo bleibt mein tankgeld » antwortete mit der Unterkunft, « urlaub im april wieder streichen » schlug neuen Urlaub vor,
//  « telefonnummer vom sakra » wollte die eigene Nummer ändern. Hier steht nur, was der Satz eindeutig sagt ; alles andere bleibt bei den anderen Lesern.
//  Gelesen wird ohne Umlaut (« fr[ue]h »), damit \b überall stimmt.
// ============================================================
import { spaeterSatz } from "./maMundart1225.js";
const ohne = (s) => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[\s,;]+/g, " ").replace(/[?.!\s]+$/g, "").trim();
const MONAT = "(januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)";
const gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), monat = (m) => gross(m === "maerz" ? "märz" : m);

/** `tag` : der gesagte Tag (« am Montag », « morgen ») ; `uhr` : « 18 » oder « 18:30 » ; `kollege` : der Vorname im Satz, sonst null. */
export function maWendung(q, { tag = "", uhr = null, kollege = null, worte = "" } = {}) {
  if (/:\s+\S/u.test(String(q || ""))) return null;
  const s = ohne(q), hat = (x) => new RegExp(`\\b(?:${x})\\b`).test(s), wt = tag || "heute", mon = new RegExp(`\\b${MONAT}\\b`).exec(s), wenig = s.split(" ").length <= 9, wunsch = hat("will|moechte|bitte schreib|schreib|sag"); let m;
  // Arbeit : wo und wann
  if (/^wo muss ich (?:morgen|heute) hin$/.test(s)) return null;   // das liest der Fragenleser schon
  if (/^wo muss ich (?:morgen |heute |uebermorgen )?(?:frueh |in der frueh )?(?:hin|sein|hinkommen|arbeiten)$/.test(s) || /^wo (?:gehts|geht es|muessen wir|fahren wir) (?:morgen |heute )?(?:hin|los)$/.test(s)) return `Wo arbeite ich ${wt}?`;
  if (!/^wann (?:muss|fange) ich \w+ (?:da sein|an)$/.test(s) && /^(?:wann|um wieviel uhr|um wie viel uhr|wie viel uhr) (?:fange?|faengt|muss|beginne?|geht|gehts|starte?n?)\b.*\b(?:an|los|anfangen|beginnen|da sein|beginne|starten)$/.test(s) && wenig && /\b(?:ich|wir|mal|es|gehts)\b/.test(s) && !hat("schulung|kurs|urlaub|unterweisung|pause")) return `Wann fange ich ${wt} an?`;
  if (/\b(?:wie heisst|welche|was ist|auf welcher) (?:die |meine |unsere )?baustelle\b/.test(s) && tag && !wunsch && !hat("fertig|naechste baustelle|immer|abends|jeden|schreiben")) return `Wo arbeite ich ${wt}?`;
  if (/\b(?:schick|zeig|gib)\S* (?:mir )?(?:bitte |mal )*(?:den|meinen|die|meine) ?(?:arbeits|dienst|schicht|wochen)?-?(?:plan|schichten)\b/.test(s) && !kollege && !hat("alle|allen|team|kollegen")) return `Zeig mir meinen Plan ${hat("naechste\\w* woche") ? "nächste Woche" : wt === "heute" && !hat("heute") ? "diese Woche" : wt}`;
  // Stunden und Lohn
  if (/\bwie ?viele? (?:stunden|std)\b/.test(s) && (m = /\b(letzte|vorige|vergangene|diese) woche\b/.exec(s)) && !kollege) return `Wie viele Stunden habe ich ${m[1] === "diese" ? "diese" : "letzte"} Woche gearbeitet?`;
  if (/^(?:was|wie ?viel)\b.*\b(?:verdient|verdiene|ausgezahlt|netto|brutto)\b/.test(s) && mon && hat("ich|mir|mein") && !kollege) return `Wie viel habe ich im ${monat(mon[1])} verdient?`;
  if (hat("tankgeld|spritgeld|benzingeld") && hat("wo|wann|bleibt|kommt|krieg\\w*|bekomm\\w*|noch nicht|warte") && !hat("vorschuss")) return "Wann bekomme ich mein Tankgeld?";
  if (hat("tankbeleg|tankquittung|tankzettel") && hat("verloren|weg|verschwunden|finde\\w* nicht|\\w* ?nicht mehr") && !hat("was|wenn")) return /\d|\bbuero\b/.test(s) ? `Schreib der Disposition: ${worte}` : "Ich habe den Tankbeleg verloren";   // Betrag, Wagen und Bitte ans Büro gehen mit
  // gestern bis 18 Uhr : die eigene Ist-Zeit
  if (uhr && /^(?:gestern|vorgestern|heute|am \S+)$/iu.test(tag) && /\b(?:war|gearbeitet|geblieben|gemacht|da gewesen)\b/.test(s) && /\bbis (?:um )?(?:halb )?\w+(?::\d\d)? uhr\b/.test(s) && !hat("krank|nicht|kollege|urlaub|warum|wer|wo") && !/\bvon\b|\bab\b/.test(s) && !kollege) return `Melde meine Ist-Zeiten ${tag} bis ${uhr} Uhr`;
  // Krankenschein in der Hand
  if (/\b(?:zettel|schein|papier|bescheinigung|attest) (?:vom|von) (?:arzt|doktor|doc)\b|\bkrankenschein\b|\battest\b/.test(s) && hat("wohin|wo|wie") && !hat("kollege|angekommen|bis wann")) return "Wo gebe ich den Krankenschein ab?";
  // Urlaub
  if (hat("urlaub\\w*") && hat("streich\\w*|storno|stornier\\w*|zurueckzieh\\w*|zuruecknehm\\w*|absagen|loeschen|rausnehmen|doch nicht") && !kollege && !hat("wer|warum|hat|wurde|wann|statt|sondern")) return `Storniere meinen Urlaub${mon ? ` im ${monat(mon[1])}` : ""}`;
  if ((m = /\b(\d{1,2})\. ?(januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember|\d{1,2}\.)/.exec(s)) && /\bfrei\b/.test(s) && /\b(?:will|moechte|brauche?|haben|nehmen|bitte)\b/.test(s) && !hat("bis|habe ich|hab ich|ist|wer|warum") && !kollege) { const n = /^\d/.test(m[2]) ? m[2] : `${MONAT.slice(1, -1).split("|").indexOf(m[2]) + 1}.`; return `Ich möchte Urlaub am ${m[1]}.${n}`; }
  // Auto und Nummern
  if (/^(?:wo|welche\w*) (?:steht|ist|habe?) (?:ich )?(?:heute |morgen )?(?:das |mein |unser )?(?:auto|wagen|bus|fahrzeug|kombi)(?: heute| morgen| jetzt)?$/.test(s)) return /^wo/.test(s) ? { wo: true } : `Welches Auto habe ich ${wt}?`;
  if (hat("nummer|telefonnummer|handynummer|telefon|anrufen|erreich\\w*") && hat("sakra|polier|bauleiter|vorarbeiter|teamleiter|chef|kollege\\w*|disponent\\w*") && !hat("neue?|geaendert|aendern|mich|meine|gewechselt") && !wunsch) return /\b(?:sakra|polier|vorarbeiter)\b/.test(s) ? "Wie ist die Nummer vom Sakra?" : "Wen kann ich anrufen?";
  // Material
  if ((m = /^(?:mir|uns|hier|es) (?:fehl\w+)(?: (?:noch|uns|hier|mir|heute))* (.+)$/.exec(s)) && /\b(?:lampen?|warnlampen?|funk\w*|absperr\w*|fahnen?|horn|signal\w*|batterien?|kabel|akkus?|schilder|schild|zange\w*|leitern?|huetchen|leitkegel|baender|band)\b/.test(m[1]) && !hat("stunden|geld|lohn|tag|tage")) { const l = String(q).trim().replace(/[?.!\s]+$/u, "").split(/\s+/u), i = l.findIndex((w) => /^fehl/iu.test(w)); let k = i + 1; while (/^(?:noch|uns|hier|mir|heute)$/iu.test(l[k] || "")) k++; return `Melde fehlendes Material: ${l.slice(k).join(" ")}`; }
  if (/^(?:wer hat|wo ist) (?:mein\w*|unser\w*) (\w+)$/.test(s) && !/\b(?:auto|wagen|bus|geld|lohn|urlaub|schicht|plan|kollege|sakra|team|treffpunkt|unterkunft|zimmer|baustelle|chef|treffen|hotel|wohnung|adresse|abrechnung|lohnabrechnung|vertrag|arbeitsvertrag|ausweis|schulung|antrag|krankenschein|tankbeleg|leistungsnachweis|stunden|schluessel)\b/.test(s) && /(?:maschine|bohrer|lampe|zange|leiter|koffer|werkzeug|funkgeraet|akku|flex|hammer|saege|horn|messgeraet)$/.test(s)) return `Schreib der Disposition: ${worte}`;
  // Anzeige und Bescheid
  if ((m = /^(?:die )?(?:app|anzeige|bildschirm|display) (?:bitte )?(?:auf |in )?(dunkel|hell|schwarz|weiss)(?: machen| stellen| schalten)?$/.exec(s))) return m[1] === "dunkel" || m[1] === "schwarz" ? "Dunkelmodus ein" : "Hellmodus ein";
  if (/\bkomme?n?\b/.test(s) && /\bspaeter\b/.test(s) && /\d+ ?(?:min\w*|std|stunden?)\b|\bstunde\b/.test(s) && !hat("darf|kann|wer|warum|sag|schreib|kollege") && !kollege && !/^(?:ich )?komme?\b/.test(s)) return spaeterSatz(q);
  if (/\b(?:zeit|zeiten|stunden) (?:von|vom) gestern\b/.test(s) && hat("stimmt|stimmen|falsch") && hat("laenger|kuerzer")) return "Melde meine Ist-Zeiten gestern";
  return null;
}
