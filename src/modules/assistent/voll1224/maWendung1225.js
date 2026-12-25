// ============================================================
//  WENDUNGEN VON DER BAUSTELLE (MA-3, 25.12.2026). PUR : ein kurzer, gesprochener Satz → der Satz, den Wily schon sicher beantwortet.
//  Gemessen an neuen Sätzen : « wo bleibt mein tankgeld » antwortete mit der Unterkunft, « urlaub im april wieder streichen » schlug neuen Urlaub vor,
//  « telefonnummer vom sakra » wollte die eigene Nummer ändern. Hier steht nur, was der Satz eindeutig sagt ; alles andere bleibt bei den anderen Lesern.
//  Gelesen wird ohne Umlaut (« fr[ue]h »), damit \b überall stimmt.
// ============================================================
import { euroGesagt } from "../../../lib/format.js";
import { spaeterSatz } from "./maMundart1225.js";
const ohne = (s) => String(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[\s,;]+/g, " ").replace(/[?.!\s]+$/g, "").trim();
const MONAT = "(januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember)";
const gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), monat = (m) => gross(m === "maerz" ? "märz" : m);

/** `tag` : der gesagte Tag (« am Montag », « morgen ») ; `uhr` : « 18 » oder « 18:30 » ; `kollege` : der Vorname im Satz, sonst null. */
export function maWendung(q, { tag = "", uhr = null, kollege = null, worte = "" } = {}) {
  if (/:\s+\S/u.test(String(q || ""))) return null;
  const s = ohne(q), hat = (x) => new RegExp(`\\b(?:${x})\\b`).test(s), wt = tag || "heute", mon = new RegExp(`\\b${MONAT}\\b`).exec(s), wenig = s.split(" ").length <= 9, wunsch = hat("will|moechte|bitte schreib|schreib|sag"); let m;
  // Zuerst, was nicht warten darf
  if (/\b(?:strom ?schlag|stromstoss|eine gewischt gekriegt)\b/.test(s) && !hat("was tun wenn|schulung")) return "Es gab einen Unfall";
  if (kollege && /\b(?:ist|is) (?:nicht|noch nicht|immer noch nicht) (?:da|hier|gekommen|aufgetaucht)\b/.test(s)) return `${kollege} ist nicht da`;
  // krank ab einem Tag : die Karte, die gleich fertig ist
  if ((m = /^(?:ich bin |bin |ich )?krank ab (heute|morgen|uebermorgen|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|\d{1,2}\.\d{1,2}\.?)$/.exec(s))) return `Ich bin krank ab ${/^\d/.test(m[1]) ? `${m[1].replace(/\.$/, "")}.` : m[1] === "uebermorgen" ? "übermorgen" : /^(?:heute|morgen)$/.test(m[1]) ? m[1] : gross(m[1])}`;
  if (/^(?:hatte |es gab )?(?:einen |ein )?unfall mit (?:dem |unserem |meinem )?(?:auto|bus|wagen|transporter|kombi)$/.test(s)) return { unfallAuto: true };
  // Geld
  if (/\bgeld (?:fuer|zum|fuers) (?:den |das )?(?:diesel|benzin|sprit|tanken|tank)$/.test(s) && !hat("wann|wo|wie|wieviel")) return "Ich brauche Tankgeld";
  if ((m = /\bbrauch\w* .*?\b(\d{2,4}) ?(?:euro|eur|€)/.exec(s)) && wenig && !hat("tanken|tankgeld|spritgeld|sprit|diesel|benzin|hotel|wann|warum|bekommen|noch|vorher|voraus|vorab|fuer|wegen")) return `Ich brauche einen Vorschuss von ${euroGesagt(m[1])}`;
  if (/\b(?:lohn|geld|gehalt) (?:schon )?(?:frueher|eher|vorher)\b/.test(s) && hat("kann|koennen|will|moechte|brauch\\w*")) return "Ich brauche einen Vorschuss";
  if (/\bgetankt\b/.test(s) && !/\beuro \d\d\b/.test(s) && (m = /\b(\d{1,3},\d\d)(?!\d)|\b(\d{1,3}) ?euro/.exec(String(q).toLowerCase())) && !hat("wer|warum|wann|nicht|falsch|ohne|privat")) return `Lade meinen Tankbeleg hoch: ${euroGesagt(m[1] || m[2])}`;
  // Unterkunft
  if (/\b(?:zimmer|haus|wohnungs?) ?schluessel\b/.test(s) && hat("passt|geht|klemmt|abgebrochen|kaputt|funktioniert")) return `In der Unterkunft gibt es ein Problem: ${worte}`;
  if ((/^(?:wer|mit wem)\b/.test(s) && /\b(?:wohn\w*|schlaef\w*|schlaf\w*|zimmer|unterkunft)\b/.test(s) && !kollege) || /\bzimmer raus\b|\bauszug\b|\bzimmer (?:abgeben|raeumen|verlassen)\b/.test(s)) return `Schreib der Disposition: ${worte}`;
  // krank und früher gehen
  if ((m = /^(?:kranke ich|ich kranke|krank) bis (.+)$/.exec(s)) && wenig) return `Ich bin krank bis ${tag ? tag.replace(/^am /u, "") : gross(m[1])}`;
  if (/\bkann ich\b.*\b(?:gehen|los|weg|heim)\b/.test(s) && /\buhr\b|\bfrueher\b|\beher\b/.test(s) && s.split(" ").length > 6) return `Schreib der Disposition: ${worte}`;
  if (kollege && /^kann \w+ mich\b.*\b(?:abholen|mitnehmen|fahren)\b/.test(s)) return `Schreib ${kollege}: Kannst du mich ${tag ? `${tag} ` : ""}${/mitnehmen/.test(s) ? "mitnehmen" : "abholen"}?`;
  if (!kollege && /^kann \p{L}+ mich\b.*\b(?:abholen|mitnehmen|fahren)$/u.test(s) && !/^kann (?:mich|jemand|wer|man)\b/.test(s)) return `Schreib der Disposition: ${worte}`;   // der Name steht nicht in der Liste : der Satz geht, wie er ist
  if (/\bschulung\b/.test(s) && /\b(?:kann|komme|schaffe)\b/.test(s) && /\bnicht\b/.test(s)) return `Schreib der Disposition: ${worte}`;
  // Urlaub an Tagen einer Woche : das Büro liest beide Tage
  if (/^(?:ich )?(?:will |moechte |brauche )?urlaub (?:naechste|diese|kommende) woche\b/.test(s) && /tag\b|mittwoch/.test(s) && !hat("ist|genehmigt|wer")) return `Mein Anliegen: ${worte}`;
  if (/\b(?:plan|woche|schicht(?:en)?) (?:noch )?nicht bestaetigt\b/.test(s) && hat("mach|bitte|bestaetige")) return "Bestätige meine Woche";
  // über Wily selbst
  if (/^(?:du verstehst|verstehst) (?:mich|es|das) (?:nicht|nie|falsch)$|^(?:nein )?(?:das ist |ist )?falsch(?: verstanden)?$|^(?:das )?(?:meine|meinte) ich nicht$/.test(s)) return { sorry: true };
  if (/^(?:kannst du |bitte )?(?:rede|sprich|sprech\w*|red|antworte) (?:mit mir )?(?:auf )?\w+(?:isch|ish)\b/.test(s)) return { sprache: true };
  // Arbeit : wo und wann
  if (/^wo muss ich (?:morgen|heute) hin$/.test(s)) return null;   // das liest der Fragenleser schon
  if (/^wo muss ich (?:morgen |heute |uebermorgen )?(?:frueh |in der frueh )?(?:hin|sein|hinkommen|arbeiten)$/.test(s) || /^wo (?:gehts|geht es|muessen wir|fahren wir) (?:morgen |heute )?(?:hin|los)$/.test(s)) return `Wo arbeite ich ${wt}?`;
  if (!/^wann (?:muss|fange) ich \w+ (?:da sein|an)$/.test(s) && /^(?:wann|um wieviel uhr|um wie viel uhr|wie viel uhr) (?:fange?|faengt|muss|beginne?|geht|gehts|starte?n?)\b.*\b(?:an|los|anfangen|beginnen|da sein|beginne|starten)$/.test(s) && wenig && /\b(?:ich|wir|mal|es|gehts)\b/.test(s) && !hat("schulung|kurs|urlaub|unterweisung|pause")) return `Wann fange ich ${wt} an?`;
  if (/^ab (?:wann|wieviel uhr|wie viel uhr)\b/.test(s) && tag && wenig) return `Wann fange ich ${wt} an?`;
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
  if (/^wo (?:krieg\w*|bekomm\w*|gibt es|find\w*|hol\w*) (?:ich |wir )?(?:neue\w*|andere\w*|frische\w*) /.test(s) && !hat("nummer|adresse|plan|schicht|nachricht\\w*|mitteilung\\w*|baustelle|vertrag|tankkarte")) return `Mein Anliegen: ${worte}`;
  // Anzeige und Bescheid
  if ((m = /^(?:die )?(?:app|anzeige|bildschirm|display) (?:bitte )?(?:auf |in )?(dunkel|hell|schwarz|weiss)(?: machen| stellen| schalten)?$/.exec(s))) return m[1] === "dunkel" || m[1] === "schwarz" ? "Dunkelmodus ein" : "Hellmodus ein";
  if (/\bkomme?n?\b/.test(s) && /\bspaeter\b/.test(s) && /\d+ ?(?:min\w*|std|stunden?)\b|\bstunde\b/.test(s) && !hat("darf|kann|wer|warum|sag|schreib|kollege") && !kollege && !/^(?:ich )?komme?\b/.test(s)) return spaeterSatz(q);
  if (/\b(?:zeit|zeiten|stunden) (?:von|vom) gestern\b/.test(s) && hat("stimmt|stimmen|falsch") && hat("laenger|kuerzer")) return "Melde meine Ist-Zeiten gestern";
  return null;
}
