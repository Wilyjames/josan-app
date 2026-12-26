// ============================================================
//  JOSAN · SIEBEN PROFILE, WIE MAN SPRICHT (MA-2, 24.12.2026 ; clé josan:zwilling_eins_1223 : l'appelant la lit). PUR.
//  « tüv caddy », « wer sitzt grad im sprinter », « was wird knapp » : 350 phrases écrites avant d'être essayées, 154 comprises. Chez ces sept profils,
//  le même mot court n'a qu'un sens (« freie plätze » : au Fuhrpark un siège, à l'Unterkunft un lit) ; c'est pourquoi chaque règle a son profil.
//   · d'abord les mots : parlés (« nen », « gabs ») et mal tapés (« farzeuge », « masnahmen »), jamais un nom de la maison ;
//   · puis UNE règle : « ⇢fz-f3 … » nomme la question (erkennen.js#ZIEL_MARKE), la phrase entière reste derrière pour les noms, le jour et le mot de tri ;
//   · un sujet d'un autre bureau (« urlaub », « lohn ») n'est jamais pris : les lecteurs d'hier répondent. Lue par gesprochen.js, une ligne.
// ============================================================
import { kannPassen, satzAnfang } from "./anfang1226.js"; import { normalisieren } from "./lesehilfe.js";
import { fastGleich } from "./grammatik.js";

export const flachSatz = (t) => normalisieren(String(t == null ? "" : t).replace(/ß/g, "ss")).replace(/[^a-z0-9]+/g, " ").trim();
const WORT = Object.freeze({
  is: "ist", isn: "ist ein", isses: "ist es", nich: "nicht", ned: "nicht", net: "nicht", nix: "nichts", nochn: "noch ein", nochnen: "noch einen", grad: "gerade", grade: "gerade", jetz: "jetzt", heut: "heute", morgn: "morgen",
  n: "ein", ne: "eine", nen: "einen", nem: "einem", ner: "einer", son: "so ein", sone: "so eine", hab: "habe", ham: "haben", hamwa: "haben wir", hamma: "haben wir", hamse: "haben sie", kamma: "kann man", simmer: "sind wir", hammer: "haben wir",
  gibts: "gibt es", gabs: "gab es", hats: "hat es", gehts: "geht es", klemmts: "klemmt es", hakts: "hakt es", kommts: "kommt es", fehlts: "fehlt es", wers: "wer es", wieviel: "wie viel", wieviele: "wie viele", woll: "wollen", ma: "mal", bissl: "bisschen",
  hatt: "hat", kost: "kostet", wurd: "würde", lieter: "Liter", ofen: "offen", weggekomen: "weggekommen", erfasen: "erfassen", ausm: "aus dem", mitm: "mit dem", uberm: "über dem", furn: "für den", inn: "in den", nochma: "nochmal", mim: "mit dem", fart: "Fahrt", farten: "Fahrten", reperatur: "Reparatur", reperaturen: "Reparaturen", verlorn: "verloren", liegengebliebn: "liegengeblieben", lexofice: "Lexoffice", durchspieln: "durchspielen", hangts: "hängt es", stundn: "Stunden", fahrtausfale: "Fahrtausfälle", steckts: "steckt es",
  tuf: "TÜV", tuef: "TÜV", tuv: "TÜV", hu: "TÜV", lappen: "Führerschein", karre: "Auto", karren: "Autos", kiste: "Auto", kisten: "Autos", schlitten: "Auto", kfz: "Kfz", bude: "Unterkunft", fahrn: "fahren", kriegn: "kriegen", tankn: "tanken", offn: "offen", offne: "offene", fehln: "fehlen",
});
/** Les mots du métier qu'une seule faute de frappe ne doit pas perdre (sept lettres au moins). */
const FACH = Object.freeze(`Fahrzeug Fahrzeuge Führerschein Führerscheine Werkstatt Versicherung Versicherungen versichert Kilometer Kilometerstand Protokoll Protokolle Reparatur Reparaturen Strafzettel
Material Rückgabe Rückgaben überfällig überfällige Mindestbestand Absperrband Lieferung Lieferungen Unterkunft Unterkünfte Vermieter Kaution kündigen Entscheidung Entscheidungen Adresse
Fahrgemeinschaft Fahrgemeinschaften Fahrtausfall Fahrtausfälle Treffpunkt Mitfahrer bestätigt bestätigen Besatzung Tankbeleg Tankbelege Tankgeld Anfrage Anfragen Tankanfrage Tankanfragen genehmigt genehmigte genehmigen abgelehnt abgelehnte ablehnen Quittung Quittungen
Abweichung Abweichungen Maßnahme Maßnahmen Wirksamkeit Reklamation Reklamationen Beschwerde Beschwerden Arbeitsunfall Arbeitsunfälle Nachtrag Nachträge Projekt Projekte Angebot Angebote Projektanfrage Projektanfragen Baustelle Baustellen`.split(/\s+/).map((w) => [flachSatz(w), w]).filter(([f]) => f.length >= 7));
const FACH_SATZ = new Set(FACH.map(([f]) => f)), LASS = new Set(["mitfahren", "mitfahrt", "bestatig", "bestatigen", "bestatigung", "genehmig", "kundige", "kundigung", "versichere", "ablehne", "reparieren", "repariert", "beschwert", "beschweren", "fahrzeugs", "fuhrers", "nachfrage", "nachfragen", "vermietet", "vermieten", "projekten", "auftrage", "unterkunften", "bestatige", "genehmige", "anfragt", "protokollen", "projekts", "kundigt", "versicher", "versicherte"]);
/** Le temps, les noms et le sens restent ; seuls les mots parlés ou mal tapés changent. */
export function woerterKlar(text, namen = []) {
  const eigen = new Set(namen.flatMap((n) => flachSatz(n).split(" ")));
  return String(text == null ? "" : text).replace(/[\p{L}\p{N}]+/gu, (wort) => {
    const w = flachSatz(wort); if (eigen.has(w) || (w === "offne" && /^(?:ö|oe)/iu.test(wort))) return wort; if (Object.hasOwn(WORT, w)) return WORT[w];
    if (!FACH_SATZ.has(w) && /(?:[bcdfgkptsz]|ll|rr|hr|er|eit)n$/u.test(w) && w.length >= 5 && !/ern$|gern|fern/.test(w)) return wort.replace(/n$/u, "en");   // « prüfn », « baustelln »
    if (w.length < 6 || FACH_SATZ.has(w) || LASS.has(w)) return wort;
    const da = FACH.filter(([f]) => f[0] === w[0] && fastGleich(w, f)); return da.length && !FACH.some(([f]) => f.length > w.length + 2 && f.startsWith(w)) ? da[0][1] : wort;
  });
}

const PROFIL = Object.freeze({ fuhrpark: "fz", material: "mat", unterkunft: "unt", fahrgemeinschaft: "fg", kraftstoff: "fuel", qm: "qm", projektmanager: "pro" });
export const istSieben = (drole) => Object.hasOwn(PROFIL, String(drole || ""));
/** Ce qui est à un autre bureau : la phrase reste telle quelle. */
const ANDERES = /\b(?:datev\w*|urlaub\w*|resturlaub|lohn(?!t)\w*|gehalt|schicht\w*|leistungsnachweis\w*|lns?|rechnung\w*|aufgaben?|schulung\w*|unterweisung\w*|wochenbericht\w*|bericht\w*|planbar|spesen|krankmeldung\w*|psa|wochenziel\w*|ruhezeit\w*|uberstunden|stundenzettel|zertifikat\w*|nachweise?|vorschuss\w*|stundens[aä]\w*|unterlagen|dokumente?|geburtstag\w*|telefon\w*|handynummer)\b/;
const AUTO = "(?:autos?|wagen|bus|busse|fahrzeuge?|transporter|sprinter|kombi|pkw|flotte|fuhrpark)", AUTO_RE = new RegExp(`\\b${AUTO}\\b`), HAUS = "(?:haus|hauser|hausern|pension|hotels?|wohnung|wohnungen|unterkunft|unterkunfte|zimmer|bett|betten|apartment)";
const SAMMEL = "(?:material|sachen|zeug|gerate|artikel|alles|der|das lager|lager|leute|mitarbeiter|kollegen|personen|stunden|bestand|schichten|auftrage|ruckgaben?|meldungen|positionen|ausgaben)\\b";
const r = (id, re, x = {}) => ({ id, re: new RegExp(re), ...x });
/** Première règle qui lit la phrase. `nicht` : ce mot l'empêche ; `rest` : le mot de tri que le lecteur connaît. */
const REGELN = Object.freeze({
  fuhrpark: [
    r("fz-f1", "\\bsteht .*\\brum\\b"),
    r("fz-f12", "\\b(?:un)?versicher(?:t|ung|ungen)\\b", { nicht: /\b(?:melde\w*|schaden)\b/ }),
    r("fz-f14", "\\b(?:knollchen|strafzettel|bussgeld\\w*|blitzer\\w*|geblitzt|falschparke\\w*)\\b"),
    r("fz-f4", "\\bfuhrerschein\\w*|\\bdarf \\w+(?: \\w+)? (?:uberhaupt |noch |eigentlich )*fahren\\b"),
    r("fz-f3", "\\btuv\\b|\\bhauptuntersuchung\\b|\\babgasuntersuchung\\b"),
    r("fz-f10", "\\bwerkstatt ?termine?\\b|\\bwann .*\\b(?:in die|zur) (?:werkstatt|wartung|inspektion)\\b"),
    r("fz-f11", "\\b(?:seit wann|wann) hat\\b.*\\b(?:gekriegt|bekommen|ubernommen|genommen|abgegeben|zuruckgegeben)\\b|\\bseit wann (?:hat|fahrt)\\b|\\bwann .*\\bubergeben\\b"),
    r("fz-f2", "\\b(?:ubergabe)?protokolle?\\b|\\bubergabe\\w*\\b.*\\b(?:nicht|fehl\\w*|offen)\\b"),
    r("fz-f13", "\\breparatur\\w*\\b.*\\bgekostet\\b|\\breparatur(?:en|kosten)?\\b.*\\b(?:kost\\w*|geld|teuer|ausgegeben)\\b|\\b(?:kost\\w*|wie viel|teuer)\\b.*\\breparatur\\w*|\\breparaturkosten\\b"),
    r("fz-f9", "\\b(?:km|kilometer|kilometerstand|laufleistung|tacho\\w*)\\b|\\bwie viel hat\\b.*\\b(?:runter|drauf|gelaufen)$"),
    r("fz-f15", "\\bsitzplatze?\\b|\\bsitze\\b|\\bwie viele? .*\\bpassen\\b|\\bpassen\\b.*\\b(?:rein|in den|ins)\\b"),
    r("fz-f5", "\\bteuerste\\w*\\b.*\\b(?:auto|wagen|fahrzeug|bus)\\w*|\\b(?:auto|wagen|fahrzeug)\\w* .*\\bam teuersten\\b", { rest: "teuerste" }),
    r("fz-f5", `\\b(?:kfz|fuhrpark|auto|fahrzeug|leasing) ?kosten\\b|\\bkost(?:en|et)\\b.*\\b(?:uns|monat|monatlich)\\b|\\b(?:ausgegeben|ausgeben|geben wir)\\b.*\\b${AUTO}\\b|\\b${AUTO}\\b.*\\b(?:ausgegeben|ausgeben|kosten|gekostet)\\b`),
    r("fz-f7", "\\b(?:beulen?|dellen?|kratzer|unfall|unfalle|schaden|panne|pannen|ereignis\\w*)\\b"),
    r("fz-f7", "\\b(?:kaputt|defekt\\w*|beschadigt)\\b.*\\bgemeldet\\b"),   // MA-3 24.12 : « is am caddy noch was kaputt gemeldet » demande les Meldungen, pas l'état
    r("fz-f8", "\\b(?:werkstatt|kaputt|defekt\\w*|gesperrt|fahrbereit|repariert|reparatur)\\b|\\bist .*\\b(?:fertig|ganz|heile?)$|\\bwas steht gerade\\b|\\b(?:autos?|fahrzeuge|wagen) (?:stehen|steht)\\b", { nicht: /\bkost/ }),
    r("fz-f8", "\\b(?:durfen|darf)\\b.*\\bnicht\\b.*\\bfahren\\b|^wo (?:steht|ist) (?:das|der) \\w+", { nicht: /^wer\b/ }),
    r("fz-f6", "\\b(?:kein|keine|keinen|ohne) (?:auto|wagen|fahrzeug)\\b", { rest: "ohne" }),
    r("fz-f1", `\\bfrei(?:e|es|er|en)?\\b|\\bubrig\\b|\\bverfugbar\\w*\\b|\\bsteht .*\\brum\\b|\\brausgeben\\b|\\bzu vergeben\\b|\\bbrauche? .*\\b${AUTO}\\b|\\bgibt es .*\\b(?:ein|einen)\\b.*\\b${AUTO}\\b`),
    r("fz-f6", `^(?:wer|bei wem|wo|welche[srn]?|mit was|womit|was)\\b.*\\b(?:hat|sitzt|fahrt|fahren|nutzt|steht|ist|benutzt|gehort)\\b`, { nurWenn: (t, da) => da.fahrzeug || /^wer fahrt (?:was|welche[sn]?|gerade|alles)\b/.test(t) || (/\b(?:auto|wagen|fahrzeug)\b/.test(t) && da.person) || /^(?:mit was|womit) fahrt\b/.test(t) }),
  ],
  material: [
    r("mat-f4", "^was hat .*\\b(?:alles|noch|bei sich)\\b", { nurWenn: (t, da) => da.person && !da.baustelle }),
    r("mat-f5", "\\bnicht\\b.*\\b(?:gekriegt|bekommen|angekommen|erhalten|geliefert)\\b|\\bnichts (?:gekriegt|bekommen|erhalten)\\b|\\bnichts (?:an)?gekommen\\b|^(?:hat|haben) .*\\b(?:gekriegt|bekommen|erhalten)$"),
    r("mat-f6", "\\b(?:letztes mal|letzte mal|beim letzten mal|zuletzt|fruher)\\b", { nicht: /\b(?:raus|ausgegeben|rausgegeben)\b/ }),
    r("mat-f14", "\\b(?:am langsten|schon ewig|seit wann)\\b"),
    r("mat-f15", "\\b(?:am meisten|das meiste|die meisten)\\b.*|\\bwelche baustelle\\b.*\\bviel", { nicht: /^(?:wer|welcher)\b/ }),
    r("mat-f4", "^wer hat (?:am meisten|die meisten|das meiste)\\b", { rest: "meiste" }),
    r("mat-f7", "\\bnachbestell\\w*|\\bneige\\b|\\bknapp\\b|\\bmindestbestand\\b|\\b(?:fast|bald) (?:alle|leer|weg|aus)\\b|\\bbestellt werden\\b|\\b(?:was|welche\\w*) .*\\bbestellen\\b|\\bgeht .*\\baus$"),
    r("mat-f8", "\\b(?:kaputt\\w*|defekt\\w*|beschadigt\\w*|verschwunden|verloren|geklaut|gestohlen)\\b"),
    r("mat-f2", "\\bnicht zuruckgebracht\\b|\\buberfallig\\w*|\\bzu spat\\b|\\bgibt .*\\b(?:nicht|nichts) (?:zuruck|ab)\\b|\\bnoch nicht (?:zuruck|abgegeben|zuruckgegeben)\\b|\\b(?:zuruck mussen|zuruckgeben mussen)\\b"),
    r("mat-f13", "\\bruckgaben?\\b|\\b(?:kommt|kommen|bringt|bringen)\\b.*\\bzuruck\\b|\\bzuruck\\b.*\\b(?:heute|morgen)\\b|\\babgeholt\\b", { nicht: /\b(?:prufen|prufung|offen\w*|annehmen|warten|bestatigen)\b/ }),
    r("mat-f1", "\\b(?:gestern|vorgestern|letzte woche)\\b.*\\b(?:raus|rausgegeben|rausgegangen|ausgegeben)\\b|\\b(?:raus|rausgegeben|rausgegangen)\\b.*\\b(?:gestern|vorgestern|letzte woche)\\b"),
    r("mat-f11", "\\b(?:gestern|letzte woche|letzten monat|diesen monat|vorgestern)\\b.*\\b(?:raus|rausgegeben|ausgegeben|rausgegangen|raus gegeben|verteilt)\\b|\\b(?:rausgegeben|ausgegeben|rausgegangen|verteilt)\\b|\\b(?:ging|gingen|war|waren)\\b.*\\braus\\b"),
    r("mat-f1", "\\bmuss\\b.*\\b(?:raus|hinaus|mit|geladen werden)\\b|\\b(?:geht|gehen)\\b.*\\b(?:raus|hinaus)\\b|\\b(?:lieferung|lieferungen|liefern|ausliefern)\\b|\\brausgeschickt\\b|\\bwas geht\\b.*\\b(?:an|nach|zum|zur|in|auf)\\b|\\bwas (?:brauchen|braucht)\\b.*\\b(?:die|am|auf|in|bei)\\b"),
    r("mat-f3", "^(?!.*\\btank).*\\bfehl(?:t|en|ende\\w*)\\b|\\breicht (?:das|unser|es)\\b|\\bhat .*\\balles$"),
    r("mat-f12", `^(?:wo|auf welcher baustelle|an welcher baustelle)(?: \\w+)? (?:ist|sind|liegt|liegen|steht|stehen|steckt)(?: gerade| denn| noch)*(?: das| die| der| den| unser| unsere)? (?!${SAMMEL}|(?:die |den |der |unsere? )?baustellen?\\b)(.+)$`, { name: 1 }),
    r("mat-f9", `^(?:wie viele?|haben wir|habe ich|sind|ist|gibt es|reicht|reichen)(?: noch| genug| stuck| rollen| meter| wir| haben)* (?!${SAMMEL})(.+?)(?: (?:noch|da|haben|wir|sind|gibt|es|im|auf|lager|ubrig|ist|genug|jetzt|gerade))+$`, { name: 1, nicht: /\b(?:raus|draussen|zuruck|unterwegs|baustellen?)\b/ }),
    r("mat-f9", `^(?!${SAMMEL}|bestand|(?:der|den|das|unser|unseren) (?:bestand|vorrat)|zeig)(.+?) (?:bestand|wie viel|vorrat|menge)$`, { name: 1 }), r("mat-f9", `^(?:bestand|anzahl|menge|wie viele?|vorrat)(?: von| an)? (?!${SAMMEL})(.+)$`, { name: 1 }),
    r("mat-f10", "\\blagerbestand\\b|\\binventar\\b|\\bim lager\\b|\\bbestand\\b|\\bauf lager\\b", { vor: true }),
    r("mat-f4", "^was hat\\b.*|^welche (?:sachen|gerate) hat\\b|\\b(?:sachen|material|zeug|gerate) von (?!uns)\\w+", { nurWenn: (t, da) => da.person }),
    r("mat-f4", "^(?:wer hat|bei wem (?:ist|liegt|sind))(?: gerade| noch| denn)* (?:das |die |den |der |ein |eine |einen )?(?!sachen|sein|seine|das letzte|letzte|was|etwas|zeug|material|kein|nicht|auto|wagen|fahrzeug|bus|am |die meisten|das meiste|noch|gestern|heute|morgen|geburtstag|alles|zuletzt)(.+)$", { name: 1 }),
  ],
  unterkunft: [
    r("unt-f13", "\\bvermieter(?:in|s)?\\b(?!.*\\bschuld)|\\bwem gehort\\b", { nicht: /\b(?:schulden|zahlen|bezahlt)\b/, vor: true }),
    r("unt-f14", "\\bkaution(?:en)?\\b"),
    r("unt-f9", "\\b(?:mieten?|monatsmiete)\\b.*\\b(?:bezahlt|offen\\w*|uberwiesen|gezahlt|fallig|uberfallig)\\b|\\b(?:offene?|bezahlte?|fallige?) mieten?\\b|\\bschulden wir\\b|\\bschon (?:bezahlt|uberwiesen)\\b"),
    r("unt-f15", "\\bkundig(?:en|ung|ungsfrist|ungsfristen)\\b"),
    r("unt-f16", "\\bwie weit\\b|\\bentfernung\\b|\\bwie lange (?:fahrt|braucht)\\b|\\bwelche[sr]? .*\\b(?:am nachsten|naher)\\b"),
    r("unt-f17", "\\b(?:pro|die|eine|je|per) (?:nacht|ubernachtung)\\b|\\bnachtpreis\\b|\\bubernachtungspreis\\b", { nicht: /\b(?:in der|heute) nacht\b/ }),
    r("unt-f1", "\\bnichts zum (?:schlafen|pennen|ubernachten)\\b|\\bohne (?:schlafplatz|bett|unterkunft)\\b"),
    r("unt-f4", "\\bheimfahren\\b|\\b(?:fahren|fahrt|pendeln|sprit|heimfahren)\\b.*\\b(?:oder|statt|als|gegen)\\b|\\b(?:oder|statt|als|gegen)\\b.*\\b(?:fahren|fahrt|pendeln|sprit|heimfahren)\\b|\\blohnt sich\\b", { vor: true }),
    r("unt-f11", "\\b(?:adresse|anschrift)\\b"),
    r("unt-f11", `^wo (?:ist|liegt|steht|finde ich)\\b`, { nurWenn: (t, da) => !da.person && /\b(?:haus|pension|hotel|wohnung|unterkunft)\b/.test(t) && !/vertrag|schlussel|rechnung/.test(t) }),
    r("unt-f10", "\\b(?:miet|unterkunft|unterkunfts|hotel|wohnungs)kosten\\b|\\b(?:kostet|kosten|zahlen|bezahlen|ausgeben|geben)\\b.*\\b(?:haus|wohnung\\w*|unterkunft\\w*|hotels?|zimmer|pension)\\b|\\bwas kosten .*\\bbetten\\b", { nicht: /\bnacht\b/ }),
    r("unt-f5", "\\bentscheid\\w*"),
    r("unt-f6", "\\bletzte[rs]? (?:unterkunft|aufenthalt|hotel|zimmer|haus)\\b|\\b(?:letztes mal|letzte mal|beim letzten mal|zuletzt|fruher)\\b"),
    r("unt-f8", "^(?:wer|wann|welche\\w*|gibt es)\\b.*\\b(?:zieht|ziehen|reist|reisen|muss|geht)\\b.*\\b(?:aus|raus|ab)\\b|\\bausz(?:ug|uge)\\b|\\babreisen?\\b"),
    r("unt-f7", "\\b(?:vertrag|vertrage|mietvertrag|mietvertrage)\\b|\\bendet\\b|\\benden\\b|\\bzu ende\\b|\\b(?:lauft|laufen) .*\\baus\\b", { nicht: /\bprojekt/ }),
    r("unt-f12", `^(?:wer|wie viele)\\b.*\\b(?:wohnt|wohnen|ist|sind|schlaft|schlafen|pennt|lebt)\\b.*\\b(?:in|im)\\b|\\bbelegung\\b|\\bbelegt\\b`, { nicht: /\bfrei|noch platz|alle (?:zimmer|betten)/ }),
    r("unt-f2", `\\bfrei(?:e|es|er|en)?\\b|\\bnoch\\b.*\\b(?:betten|zimmer|platze?|platz)\\b|\\b(?:platze?|betten|zimmer)\\b.*\\bnoch\\b|\\bunterbringen\\b|\\b(?:alles|alle)\\b.*\\bvoll\\b|\\bausgebucht\\b`, { vor: true, nicht: /\b(?:kein|keine|keinen|braucht|brauchen)\b/ }),
    r("unt-f1", `\\b(?:braucht|brauchen|benotigt|bedarf|bettenbedarf|notig)\\b|\\b(?:kein|keine|keinen|ohne) (?:${HAUS.slice(3)}\\b|\\bbuchen\\b|\\bmuss\\b.*\\b(?:wo|irgendwo|ins|in ein)\\b.*(?:pennen|schlafen|ubernachten|hotel|unterkunft)?|\\b(?:pennen|ubernachten)\\b`),
    r("unt-f3", "^(?:wo|in welche[mr]|wer)\\b.*\\b(?:schlaft|schlafen|wohnt|wohnen|pennt|untergebracht|ubernachtet|ubernachten)\\b"),
  ],
  fahrgemeinschaft: [
    r("fg-f4", "\\b(?:gespart\\w*|ersparnis|einsparung\\w*|spart|sparen)\\b|\\bbringt\\b.*\\b(?:zusammen\\w*|fahrgemeinschaft\\w*)"),
    r("fg-f3", "\\b(?:plan|planung)\\b.*\\b(?:anders|geandert|anderung\\w*|neu)\\b|\\bstimm(?:t|en)\\b.*\\bnicht\\b|\\b(?:geandert|aktuell|veraltet)\\b|\\bnoch (?:richtig|gultig)\\b|\\bplananderung\\w*"),
    r("fg-f7", "\\b(?:fallt|fallen)\\b.*\\baus\\b|\\b(?:krank|ausgefallen|klappt nicht|geplatzt|platzt|abgesagt|flach|fahrtausfall\\w*)\\b|\\bfahrt\\b.*\\bnicht$"),
    r("fg-f6", "\\b(?:un)?bestatigt\\w*|\\bzugesagt\\b|\\bzusagen\\b|\\bnicht geantwortet\\b|\\bfehlt\\b.*\\b(?:ok|zusage|bestatigung\\w*|ja)\\b|\\bbestatigen\\b", { nicht: /^ist (?:die|meine) fahrt\b/ }),
    r("fg-f8", "\\b(?:am meisten|immer|zu oft|am oftesten|am haufigsten|dauernd|standig|vielfahrer)\\b"),
    r("fg-f2", "\\bsteht\\b.*\\bohne da\\b|\\bohne sitzplatz\\b|\\b(?:kein|keine|keinen|ohne) (?:mitfahr\\w*|auto|platz|fahrer|fahrt|wagen|mitfahrt)\\b|\\bkommt nicht (?:hin|mit)\\b|\\bfehlt .*\\b(?:fahrt|auto|fahrer|platz)\\b|\\b(?:versorgt|mitgenommen)\\b|\\bwer (?:kommt|bleibt) .*\\bnicht\\b"),
    r("fg-f9", "\\b(?:kriegen|bekommen) wir\\b.*\\balle\\b|\\breich(?:en|t)\\b|\\bpassen alle\\b|\\bgenug\\b|\\bbrauchen wir\\b|\\b(?:alle|jeder)\\b.*\\b(?:rein|platz|unter|untergebracht)\\b"),
    r("fg-f5", "\\bfrei(?:e|er|en)?\\b|\\bplatz\\b|\\bplatze\\b|\\bpasst\\b.*\\brein\\b|\\bkann\\b.*\\bmitfahren\\b", { vor: true }),
    r("fg-f1", "\\b(?:treffpunkt|abfahrt|abfahrtszeit|losfahren|treffen|fahrer|mitfahrer|fahrten|fahrgemeinschaft\\w*|abgeholt|besatzung)\\b|\\bfahr(?:en|t)\\b.*\\blos\\b|^(?:wer|mit wem|wann|wo|wie|bei wem)\\b.*\\b(?:fahrt|fahren|nimmt|holt|sitzt|mitfahrt|steigt)\\b|\\bvon wo\\b", { nicht: /\bohne auto\b/ }),
  ],
  kraftstoff: [
    r("fuel-f9", "\\babgelehnt\\w*|\\bnicht genehmigt\\b"),
    r("fuel-f3", "\\b(?:schuldet|schulden|schuldig|zuruckzahlen|zuruckgeben)\\b|\\boffene (?:betrage|schulden)\\b|\\bstimmt\\b.*\\bbeleg\\b.*\\bnicht\\b|\\bdifferenz(?:en)?\\b", { nicht: /\b(?:wem schulde\w*|beleg|bon|quittung)\b(?!.*stimmt|.*nicht mit)/, vor: true }),
    r("fuel-f2", "\\b(?:schuldet|fehl(?:t|en|ende\\w*)|nicht|kein|keinen|ohne)\\b.*\\b(?:tank)?(?:belege?|bons?|quittung\\w*|zettel|tankzettel|tankbelege?)\\b|\\b(?:belege?|tankbelege?)\\b.*\\bnachreichen\\b|\\bkriege? ich noch\\b.*\\b(?:belege?|bons?|quittung\\w*)\\b|\\b(?:belege?|bons?|quittung\\w*|tankbelege?|tankzettel)\\b.*\\b(?:fehl(?:t|en)|nicht (?:abgegeben|geschickt|da|gekommen))\\b"),
    r("fuel-f7", "\\b(?:un)?gepruft\\w*|\\bbelege?\\b.*\\b(?:prufen|checken|anschauen|ansehen|kontrollieren|durchgehen)\\b|\\b(?:prufen|checken|anschauen|ansehen|kontrollieren)\\b.*\\bbelege?\\b"),
    r("fuel-f10", "\\b(?:belege?|tankbelege?|bons?|tankzettel|quittung\\w*)\\b.*\\b(?:gekommen|reingekommen|eingegangen|angekommen|geschickt|hochgeladen|neu|neue|von heute|abgegeben|da)\\b|\\b(?:neue|heutige) (?:tank)?(?:belege|bons|quittungen)\\b|\\b(?:reingekommen|gekommen)\\b", { nicht: /\banfrage/ }),
    r("fuel-f8", "\\bliter\\w*"),
    r("fuel-f6", "\\b(?:am meisten|das meiste|den meisten|die meisten|am oftesten|am haufigsten|spitzenreiter)\\b", { nicht: /\bbaustelle/ }),
    r("fuel-f5", "\\b(?:auffallig\\w*|komisch\\w*|faul|verdachtig\\w*|seltsam\\w*|merkwurdig\\w*|betrug|beschiss)\\b|\\bstimmt\\b.*\\bnicht\\b|\\btankt\\b.*\\bzu viel\\b|\\bzu viel\\b.*\\bgetankt\\b"),
    r("fuel-f4", "\\b(?:sprit|tank|kraftstoff|benzin|diesel) ?kosten\\b|\\b(?:kostet|gekostet|kosten|ausgaben|ausgeben|geben|ausgegeben|vertankt|verfahren|drauf)\\b.*|^(?:sprit|benzin|diesel|kraftstoff)\\b", { nicht: /\b(?:beleg|anfrage|frei)/ }),
    r("fuel-f1", "\\b(?:freigeben|genehmigen|entscheiden)\\b|\\b(?:offene?|neue?) (?:tank)?(?:anfragen?|antrage?)\\b|\\b(?:tank)?(?:antrag|antrage|anfragen?|anfrage)\\b|\\b(?:beantragt|angefragt)\\b|\\bwer (?:will|mochte|braucht|muss)\\b.*\\b(?:tanken|geld|sprit|benzin|diesel)\\b", { nicht: /\b(?:genehmigt|erledigt)\b/ }),
  ],
  qm: [
    r("qm-f3", "\\bwelche baustelle\\b.*\\b(?:abweichung\\w*|mangel|fehler|probleme?)\\b"),
    r("qm-f3", "\\bnicht in ordnung\\b|\\bfalsch (?:ge)?laufen\\b", { nurWenn: (t, da) => da.baustelle }),
    r("qm-f7", "\\bdb\\b.*\\berklarung\\w*|\\berklarung\\w*.*\\bdb\\b"),
    r("qm-f10", "\\b(?:unfall|unfalle|arbeitsunfall|arbeitsunfalle|verletzt|verletzte|verletzung\\w*)\\b"),
    r("qm-f8", "\\b(?:reklamation\\w*|beschwer\\w*|beschwert|unzufrieden\\w*|reklamiert)\\b"),
    r("qm-f13", "\\bletzte[ns]? audit\\b.*\\b(?:weggekommen|abgeschnitten|bestanden)\\b|\\baudits?\\b.*\\b(?:raus|ergebnis\\w*|gelaufen|ergeben|lief|rausgekommen)\\b|\\b(?:ergebnis\\w*|lief|kam)\\b.*\\baudits?\\b"),
    r("qm-f5", "\\b(?:prufer|auditor|auditorin|pruferin)\\b.*\\b(?:finden|sagen|sehen|bemangeln|meckern)\\b|\\b(?:finden|sagen|bemangeln)\\b.*\\b(?:prufer|auditor)\\b|\\bschwachstelle\\w*|\\baudit\\b.*\\bdurch$|\\baudit ?(?:bereit|fahig|fest)\\b|\\b(?:bereit|fit|fertig|bestehen|schaffen|vorbereitet)\\b.*\\baudit\\b|\\baudit\\b.*\\b(?:bereit|bestehen|schaffen|fit|vorbereitet)\\b"),
    r("qm-f9", "\\b(?:nachste\\w*|wann)\\b.*\\b(?:audit|prufer|prufung|auditor|pruftermin|begehung)\\b|\\baudit ?termine?\\b|\\bpruftermine?\\b"),
    r("qm-f11", "\\b(?:nicht|nichts)\\b.*\\b(?:gebracht|funktioniert|geholfen|gewirkt|genutzt)\\b|\\bwirkungslos\\w*|\\bohne wirkung\\b"),
    r("qm-f4", "\\bwirksamkeit\\w*|\\b(?:gebracht|geholfen|gewirkt|genutzt|wirkt|hilft)\\b"),
    r("qm-f6", "\\b(?:immer wieder|dauernd|standig|wiederhol\\w*|wiederkehr\\w*|haufigste\\w*|haufig|oft|schon wieder|jedes mal|am meisten)\\b"),
    r("qm-f12", "\\bwer (?:ist|macht|kummert|muss)\\b.*\\b(?:zustandig|verantwortlich|massnahmen?|abweichung\\w*|absperrung)\\b|\\bwer kummert sich\\b|\\bwer .*\\b(?:zustandig|verantwortlich)\\b.*\\b(?:abweichung|massnahme|mangel)\\w*", { vor: true }),
    r("qm-f2", "\\buberfallig\\w*|\\bzu spat\\b|\\bverpasst\\w*|\\bfrist(?:en)? (?:abgelaufen|vorbei|gerissen)\\b|\\bmassnahmen?\\b.*\\bnicht (?:erledigt|gemacht|fertig|umgesetzt)\\b|\\bnicht (?:erledigt|gemacht|umgesetzt)\\b.*\\bmassnahme"),
    r("qm-f14", "\\b(?:neu|neue|neuen|neues)\\b|\\b(?:reingekommen|dazugekommen)\\b"),
    r("qm-f3", "\\b(?:abweichung\\w*|mangel|fehler|probleme?|schief|punkte)\\b", { nurWenn: (t, da) => da.baustelle }),
    r("qm-f1", "\\b(?:abweichung\\w*|mangel|probleme?|offene punkte|offenen punkte|behoben|beanstandung\\w*)\\b|^was ist(?: noch| gerade| alles)* offen$|\\bnoch nicht (?:zu|erledigt)\\b", { nicht: /\b(?:schlimmste\w*|abgeschlossen|geschlossen|schwerste\w*|alteste\w*)\b/ }),
  ],
  projektmanager: [
    r("pro-f13", "\\bbetra\\b"),
    r("pro-f16", "\\bnachtr(?:ag|age)\\b.*\\b(?:genehmigt|durch|bewilligt|angenommen)\\b|\\b(?:genehmigte?|bewilligte?|angenommene?) nachtrage?\\b"),
    r("pro-f4", "\\bnachtr(?:ag|age)\\b"),
    r("pro-f14", "\\b(?:lv|leistungsverzeichnis|budget)\\b"),
    r("pro-f8", "\\bangebote?\\b"),
    r("pro-f7", "\\b(?:beste\\w*|grosste\\w*|wichtigste\\w*) kunden?\\b|\\bmeisten (?:auftrage|projekte)\\b|\\bwelcher kunde\\b.*\\bmeisten\\b"),
    r("pro-f3", "\\bsoll\\b.*\\bist\\b|\\bim plan\\b|\\buber den stunden\\b|\\bstunden uber (?:dem )?plan\\b|\\bstunden\\b.*\\b(?:plan|geplant\\w*)\\b|\\bgeplante?\\b.*\\bstunden\\b|\\bstunden ?verbrauch\\b|\\bstunden\\b.*\\b(?:ubrig|verbraucht|noch|drin|uber)\\b|\\bverbraucht\\w*\\b.*\\bstunden\\b", { nicht: /^soll(?:en)? (?:wir|ich)\b|\bwochenplan\b/ }),
    r("pro-f10", "\\bbaustellen\\b.*\\bprojekt\\w*|\\bprojekt\\w*\\b.*\\bbaustellen\\b", { nicht: /\b(?:endet|enden|fertig|laufen|laufende)\b/ }),
    r("pro-f15", "\\bvertrage?\\b"),
    r("pro-f6", "\\bprojekte?\\b.*\\b(?:starten|startet|beginnen|beginnt)\\b|\\b(?:fertig|endet|enden|zu ende)\\b|\\bhort\\b.*\\bauf\\b|\\blauft\\b.*\\baus\\b", { nicht: /^(?:ist|sind) (?:der|die|das) (?:plan|liste)\b/ }),
    r("pro-f5", "\\b(?:klemmt|hangt|hangen|hakt|blockiert|stockt|ketten?|prozesskette\\w*|ablaufe?)\\b|\\bsteckt\\b.*\\bfest\\b"),
    r("pro-f12", "\\bwen?r?\\b.*\\b(?:eingeplant|eingeteilt|arbeitet|arbeiten|dabei)\\b|\\bpersonal\\b", { nurWenn: (t) => /\bprojekt|\bhalle\b|\bauftrag\b|\beingeplant\b|\beingeteilt\b/.test(t) }),
    r("pro-f2", "\\bfehl(?:t|en)\\b|\\bbrauchen wir (?:noch|alles)\\b", { nicht: /\bfur (?:heute|morgen|ubermorgen)\b|\btank/ }),
    r("pro-f9", "\\b(?:neue?|neues)\\b.*\\b(?:projekt)?(?:anfragen?|rein|gekommen|reingekommen)\\b|\\b(?:reingekommen|reinbekommen)\\b|\\bprojektanfragen?\\b|\\bneue\\w* projekte?n?\\b.*\\bangefragt\\b|\\bangefragt\\b.*\\bneue\\w* projekt"),
    r("pro-f15", "\\bmachen wir\\b.*\\bfur (?:die |den |das )?(.+)$", { name: 1, nurWenn: (t, da) => da.kunde || /\b(?:gmbh|ag|kg)\b/.test(t) }),
    r("pro-f1", "\\bannehmen\\b|\\b(?:schaffen|machen|stemmen|hinkriegen)\\b.*\\b(?:wir|auftrag|halle)\\b|\\b(?:konnen|schaffen|kriegen) wir\\b|\\bgenug leute\\b|\\bmachbar\\w*|\\bgestemmt\\b|^geht\\b|\\bsollen wir\\b", { nicht: /\b(?:abrechnen|absagen)\b/ }),
    r("pro-f15", "\\b(?:auftrage?|projekte)\\b.*?\\b(?:von|fur|vom|bei|der|die)\\b(?: die| der| den)? (.+)$", { name: 1, nurWenn: (t, da) => da.kunde || /\b(?:gmbh|ag|kg)\b/.test(t) }),
    r("pro-f11", "\\b(?:laufende|aktive|offene|unsere) projekte\\b|\\bprojekte\\b.*\\b(?:laufen|haben|gibt|aktiv|offen)\\b|\\bwie viele projekte\\b|^was lauft\\b|\\bwelche projekte\\b"),
  ],
});
/** Un ordre n'est pas une question : siebenOrdre1224.js le lit. */
const ORDRE = /^(?:bitte )?(?:gib|gebt|nimm|hol|mach|macht|leg|lege|trag|bring|schick|schreib|sag|stell|setz|pack|bestell|kauf|fordere?|erinnere?|mahne?|zieh|lehn|zahl|behalt|ordne|buch|buche|such|suche|besorg|reservier\w*|kundige?|beende|plane?|informiere?|starte?|erstell|erfasse?|melde|bestatige?|bereite|offne|pruf|prufe|weise?|ub|zeig|zeige)\b/;

export { ORDRE as FRAGE_AUFTRAG };
const namenVon = (w) => [...((w && w.baustellen) || []), ...((w && w.personen) || []), ...((w && w.kunden) || [])];
export const siebenWorte = (text, w) => (String(text == null ? "" : text).startsWith("⇢") ? text : ganzeNamen(woerterKlar(text, namenVon(w)), w || {}));
/** « ⇢fz-f3 … », ou la phrase aux mots clairs, ou la phrase telle quelle (autre profil, autre sujet). */
export function siebenFrage(text, woerter, drole, nurVor = false) {
  const roh = String(text == null ? "" : text); if (!istSieben(drole) || !roh.trim() || roh.startsWith("⇢") || roh.length > 200) return roh;
  const w = woerter || {}; let klar = woerterKlar(roh, namenVon(w)); const t = flachSatz(klar).replace(/^(?:(?:und|also|sag mal|du|hey|hallo|josan|mal|ah|ach|zeig mir(?: mal)?|zeige mir|zeig|sag mir) )+/, "");
  if (!t || (ANDERES.test(t) && !/\bvermieter\b/.test(t)) || (ORDRE.test(t) && !/^zeig/.test(t)) || (/^(?:was passiert,? wenn|wenn|was ware wenn)\b/.test(t) && !/\b(?:prufer|auditor)\b/.test(t))) return klar;
  const teil = t.split(" "), hat = (l) => (l || []).some((n) => { const k = flachSatz(n).split(" ").filter((x) => x.length > 2); return k.length && (k.every((x) => teil.includes(x)) || k.some((x) => x.length > 2 && !ALLGEMEIN.has(x) && teil.includes(x))); });
  const da = { person: hat(w.personen), baustelle: hat(w.baustellen), kunde: hat(w.kunden), fahrzeug: AUTO_RE.test(t) || hat(w.fahrzeuge) || /\b(?:caddy|vito|combo|crafter|ducato|transit|t5|t6|t7|vivaro|trafic|golf|passat|touran|berlingo|kangoo|\w{1,3} \w{1,2} \d{1,4})\b/.test(t), artikel: hat(w.artikel) };
  const vorn = satzAnfang(t); for (const x of REGELN[drole]) {
    const m = kannPassen(x.re, vorn) && x.re.exec(t); if (!m || (x.nicht && x.nicht.test(t)) || (x.nurWenn && !x.nurWenn(t, da))) continue;
    if (nurVor && !x.vor) return klar;   // seule la première règle compte
    klar = ganzeNamen(klar, w);
    return `⇢${x.id} ${x.name && m[x.name] ? `〔${urwort(klar, m[x.name])}〕` : klar.replace(/[?!.\s]*$/, "")}${x.rest ? ` ${x.rest}` : ""}`;
  }
  return klar;
}
const HAUS_DAVOR = new Set(["pension", "hotel", "wohnung", "ferienwohnung", "unterkunft", "hostel", "apartment", "haus", "gasthof", "gasthaus", "monteurzimmer"]);
/** « ben » → « Beispiel Ben » : un prénom court est aussi un mot d'une autre langue. Seulement si une seule personne le porte, et aucun chantier. */
function ganzeNamen(satz, w) {
  const leute = (w.personen || []).map(String), orte = new Set((w.baustellen || []).flatMap((n) => flachSatz(n).split(" "))), da = flachSatz(satz).split(" ");
  const voll = ` ${flachSatz(satz)} `, haus = new Set((w.haeuser || []).map((n) => flachSatz(n)).filter((n) => n && voll.includes(` ${n} `)).flatMap((n) => n.split(" "))); let vor = "";   // « Pension Probe » : ein Haus, nicht Herr Probe (A5, 24.12.) ; die Häuser sind vielleicht noch nicht gelesen, darum zählt auch das Wort davor
  return satz.replace(/[\p{L}]+/gu, (wort, stelle) => { const k = flachSatz(wort), v = vor; vor = k; if (k.length < 3 || orte.has(k) || haus.has(k) || HAUS_DAVOR.has(v) || satz[stelle - 1] === "-" || satz[stelle + wort.length] === "-") return wort;   /* S1 24.12 : « Audit-Probe » ist kein Name, auch wenn jemand Probe heißt */ const l = leute.filter((n) => flachSatz(n).split(" ").includes(k)); return l.length === 1 && !flachSatz(l[0]).split(" ").every((x) => da.includes(x)) ? l[0] : wort; });
}
/** Le bout de phrase capté, avec ses umlauts : la réponse le cite (« „Funkgerät“ finde ich nicht »). */
function urwort(satz, flach) { const w = [...satz.matchAll(/[\p{L}\p{N}]+/gu)], z = flach.split(" "); for (let i = 0; i + z.length <= w.length; i += 1) if (z.every((k, j) => flachSatz(w[i + j][0]) === k)) return satz.slice(w[i].index, w[i + z.length - 1].index + w[i + z.length - 1][0].length); return flach; }
const ALLGEMEIN = new Set(["bahnhof", "gleis", "baustelle", "haus", "halle", "strecke", "nord", "sud", "west", "ost", "gmbh", "rail", "bau", "der", "die", "das", "von", "und"]);
