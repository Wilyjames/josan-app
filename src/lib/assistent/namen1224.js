// ============================================================
//  JOSAN · DIE NAMEN DES HAUSES, AUCH FALSCH GESCHRIEBEN ODER FALSCH GEHÖRT (Z4, 24.12.2026 ; ordre du Chef de 13:19). PUR.
//  Clé `josan:namen_1224` (fiche docs/schalter/josan-namen-1224.md) ; éteinte : personne n'appelle ce fichier.
//
//  UNE fonction pour les questions, les ordres et la voix : elle passe sur la phrase AVANT tous les lecteurs et y remet le nom exact de la maison.
//    « wann arbeitet Miller » → « wann arbeitet Max Müller » · « Schwarz mann » → « Karl Schwarzmann » · « Bus fünf » → « Bus 5 »
//  namenRichten(text, woerter) → { text, ersetzt: [{ feld, von, wert }], mehrere: null | { von, namen, felder, exakt, saetze } }
//   · un seul candidat sûr : pris, et la phrase montrée porte le nom entier ;
//   · plusieurs, ou un seul trop loin de ce qui est dit : rien n'est choisi, les noms sont à toucher (`mehrere`) ;
//   · un jour, un mois, un nombre, un mot de tous les jours ou du métier n'est jamais corrigé en nom.
//  Les listes viennent de l'appelant : ce qu'une personne n'a pas le droit de voir n'y est pas, et n'est donc jamais proposé.
// ============================================================
import { flach, istAuftrag } from "./wissen/fragen/erkennen.js";
import { fachWort, namensForm } from "./wissen/fragen/personFrage.js";
import { monatVon } from "./lesehilfe.js";
import { nichtNach } from "./wortgrenze.js";   // ohne Rückblick-Schreibweise: ältere iPhones

export const NAMEN_SCHALTER = "josan:namen_1224";

/** Les mots de tous les jours qui ressemblent à un nom, en plus de ceux que les questions connaissent (fachWort). */
const ALLTAG = new Set(`aber ab abends acht achten alle allem allen aller alles als also alt alte alten am an andere anderen anderer anders anstatt auch auf aus ausser bald bauer beide beiden beim beinahe bekommen bekommt bereits besser beste besten bestimmt bevor bin bis bisher bist bitte bleiben bleibt brauche brauchen braucht bringen bringt
da dabei dafur daher damit danach daneben dann daran darauf daraus darf darfst darin daruber darum darunter dass davon davor dazu dein deine deinem deinen deiner denen denn dennoch deren des deshalb dessen dich dies diese diesem diesen dieser dieses dir doch dort drei dreimal dritte dritten drucke du durch durfen
eben eigene eigenen eigentlich ein eine einem einen einer eines einfach einige einigen einmal eins elf endlich ende entweder er erste ersten erster es etwa etwas euch euer eure
fahr fahre fahren fahrt fallt falsch fast fehlen fehlt fertig finde finden findet folgende frage fragen frau frei frisch fruh fruher fuhrt funf funfte fur ganz ganze ganzen gar geben gegen geh gehe gehen gehort geht gekommen gemacht genau genug gerade gern gerne gesamt gestern gewesen gib gibt ging glaube gleich grosse grossen grosser grosste gut gute guten guter
hab habe haben habt halb halbe halle hallo hallen hafen halten hat hatte hatten hatte heisst heissen heraus herr herrn heute hier hilf hilfe hin hinter hoch hohe hohen hoher hundert hol hole holen horen
ich ihm ihn ihnen ihr ihre ihrem ihren ihrer im immer in indem innerhalb ins irgend ist ja jahrlich je jede jedem jeden jeder jedes jemand jene jetzt junge jungen kam kann kannst kaum kein keine keinem keinen keiner kenne kennen kennt klar klein kleine kleinen kleiner komm komme kommen kommt konnen konnte konnten konntest kosten kostet kriegen kriegt kunde kundin kurz kurze lang lange langen langer langsam lass lassen lasst lauft laufen leer legen leicht leider letzte letzten letzter lieber liegt liegen links los
mach mache machen macht mal man manche manchmal mehr mein meine meinem meinen meiner meist meiste meisten melde melden mich minute minuten mir mit mitte mittel mochte muss mussen musste mutter vater bruder schwester sohn tochter nach nachher nachste nachsten nachster nahe name namen namlich neben nehmen nein nenne neu neue neuen neuer neun nicht nichts nie niemand nimm nimmt noch nochmal nord null nummer nun nur
ob oben oder offen offene offenen oft ohne ordnung ost paar pro raus rechts richtig richtige runter rund sag sage sagen sagt samt satz schau schauen schick schicke schicken schlecht schlechte schnell schon schreib schreibe schreiben schwer sechs sehe sehen sehr sei seid sein seine seinem seinen seiner seit selber selbst sende senden setze setzen sich sicher sie sieben siehe sieht sind so sobald sofort sogar solange solche soll sollen sollte sollten sonst soviel spat spater spatestens stand statt stehen steht stelle stellen still stimmt stunde stunden such suche suchen sud
tausend tausche teil teile teuer teure tief tragen tragt treffen trotzdem tun tut uber ubrig uhr um unbedingt und ungefahr uns unser unsere unserem unseren unserer unten unter
vergangene vergessen verschieben viel viele vielen vielleicht vier vierte voll vom von vor vorbei vorher vorne wahrend war ware waren warst warte warten warum was wechsel weg wegen weil weiss weit weiter weitere weiteren welche welchem welchen welcher welches wem wen wenig wenige weniger wenigsten wenn wer werde werden wessen west wichtig wie wieder wieso wieviel will willst wir wird wirklich wissen wo wochentlich woher wohin wohl wohnen wohnt wollen wollte worauf woran woruber wort wurde wurden
zahlen zehn zeig zeige zeigen zeit zu zuerst zufrieden zum zur zuruck zusammen zuviel zwanzig zwar zwei zweimal zweite zweiten zwischen zwolf
arger arzt becher bericht berg berge boden brief buch decke dienst ding dinge ecke essen farbe feld fenster feuer flasche gast gasthof gebiet gehalt gelande grenze gruppe halt handler heft herbst hund kasse kasten kiste klasse koffer koffer koch korb kraft kreis kuche kanne kanal lage lampe land laden lieferung linie luft markt maler maurer meister messe messer meter metzger monteur muster nagel netz papier pfeiler platte post preis punkt rad raum regel regen reihe reise rest richter ring rohr sache sachen schild schalter schiene schienen schlosser schmied schneider schrank schreiner schritt schulden seite seiten sitz sitzung sommer spiel stadt stahl start stein stift stock stoff strom stuhl stufe tafel tasche tisch tischler tor treppe tur ufer unfall verkehr wache wagner wand warnung wasser wetter weg winter wolf ziel zimmermann zug zuge zugang zustand
le la les un une des est sont avec pour dans qui que quoi quand combien the and for with who what when where how many are was does can show ile icin bir kim nerede jest czy kto gdzie dla este sunt cine unde cat pentru`.split(/\s+/));
/** Gerechnet, nicht geraten: die Wörter aus den Texten der App, die einem häufigen Personen- oder Ortsnamen ähneln (« Zeiten » ~ « Seidel »), und ein paar Wörter der Baustelle. */
const TEXTE = new Set(`achsen aelter alter anker annuel ansehen arrets backer bagger banner bauen bayern bec beende beenden beendet beider bem berliner besen bester betrag bezahlt bilder binnen blau bleib blick bloc bloecke board bohrer bool boris brauchst braun
buendel cancel celles center cette chart chrome class clause cliquer col corriger couper creme dahin dauer deckel decken denied denke denkt dialog dichter dienen dim dingen drehen drill dritter druck drucken durft echten eimer einst enger
erneut erronee faelle faellig faellige fahre fahrten falle fallen fangt fehltage feier feierabend feiern fester field filter finger first folge folgen franc freuet frise fuehre fuehren fuehrt fuhren fullt garten gebet gehoert gehts gelaufen
gelb geleert gelehrt gelen gelesen geniess ges gesellen getankt gibts gingen gitter glanz glass glaubt gleise glieder gonder graine graph grau groesse groesser gross groups grun gruppen gruss haken halter hangen hangt harren hatt hatts
hausern hauses hausse hebel helfe helfen helme hessen hilft hinken hitze hohere hosen huelle hulle ists jacken joker joris kabel kachel kaffee kalte kante kegel kehraus kehrt keins keller key klammer kleber koffern konfig kopie kopieren
kran krane kreuz kuchen kuerzen kurzen kusel laengem laeufer lagen langue lasse later lauft lehrer leiter leitern lernt lese lesen leser lichter liessen liest linke liter loesen losen luecken lus maengel mails manuel manuell mardi marke
masse matin meines meinst meint meinte meister menues menus messel messen milder moins musst nebel nennt ocker orange paare parait parken partie passe passee passer pausch pausen payees pegel phase planen plant plein pointer pool poser
print push quell quelle quellen quelles quitter raenge range rechne rechnen reichen reicht reiter render rhein richte richten richtet roman root rot router ruckkehr rueckkehr rufe rufen ruft saetze sagt sagte sante satze schale schatzen
schein schlange schleier schloss schluss schlussel schmal schnee schnitt schotter schuetzen schul schule schulen schutz schutzen schwarz schwelle seele seither sender senken setzt seule signal signe signee solls sollst sonder spaeter spark
speicher sperrt staende staff stamm stande starke starte starts state stats stern steuern stiefel stoc stok stopp strauss streit stueck sturm suchen tagen tanken tausch teller ticker tinte tippen toasts tools topics traeger trager trotz
tueren turen typen verstehe verstehen versteht voller vorrang wachen waehle wahle wahlen wahlt wars wecker weder weich weiche weichen weise weiss weisst weist welle wende weste width wirken wirkt wirst wirt woerter wohnte worter wurde
wurdest zaehlen zaehler zaehlt zahle zahler zahlt zeiger zeile zeiten zelle zellen zettel ziehen zielen zubehor`.split(/\s+/));
/** Les noms de famille les plus courants, plus « Muster » : après un prénom, c'est quelqu'un d'autre, même si l'app emploie aussi le mot (« Max Wagner », « Max Koch »). */
const NACHNAMEN = new Set(`muller schmidt schneider fischer weber meyer wagner becker schulz hoffmann schafer koch bauer richter klein wolf schroder neumann schwarz zimmermann braun kruger hofmann hartmann lange schmitt werner schmitz krause meier lehmann schmid schulze maier kohler herrmann konig walter mayer huber kaiser fuchs peters lang scholz moller weiss jung hahn schubert vogel friedrich keller gunther
frank berger winkler roth beck lorenz baumann franke albrecht schuster simon ludwig bohm winter kraus martin schumacher kramer vogt stein jager otto sommer gross seidel heinrich brandt haas schreiber graf schulte dietrich ziegler kuhn kuhne pohl engel horn busch bergmann thomas voigt sauer arnold wolff pfeiffer muster mustermann musterfrau`.split(/\s+/));
const TAGE = /^(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)(s|e|en|abend|morgen|mittag|nacht)?$/;
const WOCHENTAG = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonnabend", "sonntag"];   // « Montga » reste un jour mal écrit
/** Le début d'un nom de lieu ou de maison : seul, il ne désigne rien. */
const ALLGEMEIN = new Set("der die das den dem von und bei zu zum zur am an im in de la del el al van den ben bahnhof bahnhofs bf hbf hauptbahnhof baustelle strecke gleis gleise haus nord sud sued west ost mitte bruecke brucke tunnel strasse str weg platz abschnitt bereich los projekt halle bus auto pkw lkw transporter wagen hotel pension wohnung ferienwohnung unterkunft hostel apartment gmbh ag kg co ohg bau gruppe service holding demo probe test".split(" "));
const ORT_VOR = new Set("auf in im nach baustelle chantier".split(" ")), HAUS_VOR = new Set("pension hotel wohnung ferienwohnung unterkunft hostel apartment".split(" "));
const PERSON_VOR = new Set("herr herrn frau kollege kollegen kollegin hat hatte ist war arbeitet kommt kann darf muss soll fahrt wohnt braucht bekommt verdient macht von mit fur bei plane frag frage sag schick wen wem".split(" "));

const geschuetzt = (w) => /^\d/.test(w) || w.length < 3 || ALLTAG.has(w) || TEXTE.has(w) || TAGE.test(w) || WOCHENTAG.some((t) => fehler(w, t, 1) <= 1) || !!monatVon(w) || zahlWort(w) !== null || fachWort(w);

// ------------------------------------------------------------ nombres dits en mots
const EINER = { null: 0, ein: 1, eins: 1, eine: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12, dreizehn: 13, vierzehn: 14, funfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 };
const ZEHNER = { zwanzig: 20, dreissig: 30, vierzig: 40, funfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
/** « fünf » → 5, « vierunddreißig » → 34, « zwölfhundertfünf » → 1205 ; autre mot → null. */
export function zahlWort(wort) {
  const w = flach(wort).replace(/fuenf/g, "funf").replace(/zwoelf/g, "zwolf"); if (Object.hasOwn(EINER, w)) return EINER[w]; if (Object.hasOwn(ZEHNER, w)) return ZEHNER[w];
  for (const [grenze, mal] of [["tausend", 1000], ["hundert", 100]]) { const i = w.indexOf(grenze); if (i < 0) continue; const vor = i ? zahlWort(w.slice(0, i)) : 1, rest = w.slice(i + grenze.length).replace(/^und/, ""), nach = rest ? zahlWort(rest) : 0; return vor === null || nach === null ? null : vor * mal + nach; }
  const m = /^(ein|zwei|drei|vier|funf|sechs|sieben|acht|neun)und(\w+)$/.exec(w); return m && Object.hasOwn(ZEHNER, m[2]) ? EINER[m[1]] + ZEHNER[m[2]] : null;
}

// ------------------------------------------------------------ comme on l'écrit, comme on l'entend
/** Une seule écriture : minuscules, sans accent ; « Mueller », « Müller » et « Muller » sont le même mot. */
const schrift = (w) => String(w).toLowerCase().replace(/ß/g, "ss").replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/(^|[^aeq])ue/g, "$1ü").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").replace(/ı/g, "i").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");
/** Ce que l'oreille garde. « Müller » = « Miller », « Meier » = « Mayer », « Schmidt » = « Schmitt », « Yılmaz » = « Jilmas ». */
export function klang(w) {
  return String(w).toLowerCase().replace(/ß/g, "ss").replace(/ł/g, "l").replace(/ı/g, "i").replace(/ş|š|ș/g, "sch").replace(/ç|č/g, "tsch").replace(/ğ/g, "")
    .replace(/ä|ae/g, "e").replace(/ö|oe/g, "e").replace(/ü/g, "i").replace(/(^|[^aeq])ue/g, "$1i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "")
    .replace(/tsch|tch|cz/g, "C").replace(/sch|sh|sz/g, "S").replace(/^s(?=[tp])/, "S").replace(/ph|v/g, "f").replace(/th|dt/g, "t").replace(/ck|qu|ch(?=r)/g, "k").replace(/ch/g, "X").replace(/x|chs/g, "ks").replace(/tz|ts|z/g, "s").replace(/c(?=[eiy])/g, "s").replace(/c/g, "k")
    .replace(/a[iy]|e[iy]/g, "E").replace(/eu|oi|oy|eui/g, "O").replace(/y|j/g, "i").replace(/ie/g, "i").replace(/([aeiouEO])h/g, "$1").replace(/ou/g, "u").replace(/d/g, "t").replace(/b/g, "p").replace(/g/g, "k").replace(/(.)\1+/g, "$1");
}
/** Fautes entre deux mots (une lettre ajoutée, retirée, changée, deux lettres inversées), au plus `max`, sinon max + 1. */
export function fehler(a, b, max = 2) {
  if (a === b) return 0; if (Math.abs(a.length - b.length) > max) return max + 1;
  let alt = null, vor = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const z = [i];
    for (let j = 1; j <= b.length; j++) { z[j] = Math.min(vor[j] + 1, z[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (alt && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) z[j] = Math.min(z[j], alt[j - 2] + 1); }
    if (Math.min(...z) > max) return max + 1; alt = vor; vor = z;
  }
  return Math.min(vor[b.length], max + 1);
}
/** 0 : le même mot ; 1 : se dit pareil ; 2 : une faute ; 3 : deux fautes dans un nom long ; null : un autre mot. */
function naehe(a, b) {
  if (a.s === b.s) return 0; if (/\d/.test(a.s + b.s)) return null;
  const n = Math.min(a.s.length, b.s.length); if (n < 3) return null;
  if (a.k === b.k && a.k.length >= 2) return 1;
  if (n < 5) return null; const g = fehler(a.s, b.s), f = Math.min(g, n >= 6 && g <= 2 && a.k.length >= 4 && b.k.length >= 4 ? fehler(a.k, b.k) : 3);   // cinq lettres : une seule lettre fausse, telle qu'écrite (« Alain » n'est pas « Klein »)
  return f <= 1 ? 2 : f === 2 && n >= 10 ? 3 : null;
}
const wortVon = (roh) => ({ s: schrift(roh), k: klang(roh) });
/** Un nom polonais, roumain ou turc, tel qu'une dictée allemande l'écrit : « Çelik » → « Tschelik », « Szymański » → « Schimanski », « Ciobanu » → « Tschobanu ». */
const PL = [[/szcz/g, "schtsch"], [/sz|rz|ż|ś/g, "sch"], [/cz|ć/g, "tsch"], [/ó/g, "u"], [/ę/g, "en"], [/ą/g, "on"], [/ń/g, "n"], [/ź/g, "s"], [/y/g, "i"], [/z(?=i)/g, "sch"], [/c(?=i)/g, nichtNach("st", "tsch")], [/c(?!h)/g, nichtNach("st", "z")]],
  RO = [[/ș|ş/g, "sch"], [/ț|ţ/g, "tz"], [/ch(?=[ei])/g, nichtNach("s", "k")], [/gh(?=[ei])/g, "g"], [/c(?=i[aou])i/g, "tsch"], [/c(?=[ei])/g, nichtNach("s", "tsch")], [/g(?=[ei])/g, "dsch"], [/j/g, "sch"], [/ă/g, "e"], [/[âî]/g, "i"]],
  TR = [[/c/g, "dsch"], [/ç/g, "tsch"], [/ş/g, "sch"], [/ğ/g, ""], [/ı/g, "i"], [/y/g, "j"], [/v/g, "w"]], TR2 = [[/ğ/g, "g"], ...TR];
/** « Hanau Hbf » se dit « Hanau Hauptbahnhof ». */
const KURZ = { hbf: "hauptbahnhof", bf: "bahnhof", bhf: "bahnhof", gbf: "guterbahnhof", rbf: "rangierbahnhof", pbf: "personenbahnhof", str: "strasse", st: "sankt" };
const gehoert = (roh, person) => { if (!person) return []; const w = String(roh).toLowerCase(), aus = new Map([[wortVon(roh).s, null]]); for (const regeln of [PL, RO, TR, TR2]) { const x = wortVon(regeln.reduce((t, [a, b]) => t.replace(a, b), w)); if (!aus.has(x.s)) aus.set(x.s, x); } return [...aus.values()].filter(Boolean); };
/** La plus petite distance à un nom, écrit ou entendu ; entendu ne vaut jamais « le même mot ». */
const naehesteZu = (g, w) => { let c = naehe(g, w) ?? 9; for (const h of w.h || []) { const n = naehe(g, h); if (n !== null) c = Math.min(c, Math.max(1, n)); } return c; };
const BUCHSTABE = { be: "b", ce: "c", zee: "c", de: "d", ef: "f", ge: "g", ha: "h", jot: "j", ka: "k", el: "l", em: "m", en: "n", pe: "p", er: "r", es: "s", te: "t", vau: "v", fau: "v", we: "w", ix: "x", ypsilon: "y", zet: "z", zett: "z", ku: "q" };
/** Un numéro dit : chiffres l'un après l'autre, par paires, ou en un nombre (« fünf hundert zwölf »), lettres dites ou épelées. → les écritures possibles. */
function nummern(l) {
  const aus = new Set(), kopf = l.findIndex((t) => t.z !== null || /^(hundert|tausend)$/.test(t.f)); if (kopf < 1) return aus;
  const vorn = l.slice(0, kopf), hinten = l.slice(kopf), ganz = zahlWort(hinten.map((t) => t.roh).join("")), z = [hinten.map((t) => t.z ?? t.s).join(""), ...(ganz === null ? [] : [String(ganz)])];
  for (const v of vorn.slice(0, 6).reduce((l2, t) => l2.flatMap((a) => (BUCHSTABE[t.f] ? [a + t.s, a + BUCHSTABE[t.f]] : [a + t.s])), [""])) for (const n of z) aus.add(v + n); return aus;
}

// ------------------------------------------------------------ les noms de la maison, préparés une fois par liste
const FELDER = Object.freeze([["person", "personen"], ["baustelle", "baustellen"], ["kunde", "kunden"], ["fahrzeug", "fahrzeuge"], ["haus", "haeuser"]]);
const worteVon = (t) => String(t).match(/[\p{L}\p{N}]+/gu) || [];
const merk = new WeakMap();
function vorbereiten(feld, liste) {
  if (!Array.isArray(liste) || !liste.length) return []; if (merk.has(liste)) return merk.get(liste);
  const kern = (x) => x.replace(/\([^)]*\)/g, " ").trim(), roh = [...new Set(liste.map((x) => String((x && (x.name || x.titel)) || (typeof x === "string" ? x : "")).trim()).filter(Boolean))], je = new Map();
  for (const x of roh) je.set(schrift(kern(x)), (je.get(schrift(kern(x))) || 0) + 1);
  const person = feld === "person", eins = (x) => ({ ...wortVon(x), h: gehoert(x, person) });
  const aus = roh.map((wert) => {
    const w = worteVon((je.get(schrift(kern(wert))) === 1 && kern(wert) ? kern(wert) : wert).replace(/&/g, " und ")), kurz = w.map((x) => KURZ[x.toLowerCase()] || x), andere = [];
    if (person && w.length > 1) andere.push([w.at(-1), ...w.slice(0, -1)]); if (!person && kurz.join() !== w.join()) andere.push(kurz); if (/&/.test(wert)) andere.push(w.filter((x) => x !== "und"));
    const zahl = !person && w.findIndex((x) => /^\d+$/.test(x));
    return { feld, wert, w: w.map(eins), paar: w.length > 2 ? w.slice(1).map((x, k) => eins(w[k] + x)) : [], ganz: [w, ...andere].map((x) => eins(x.join(""))), ziffer: /\d/.test(wert), nr: zahl > 0 && zahl === w.length - 1 ? { vor: wortVon(w.slice(0, -1).join("")), zahl: w.at(-1) } : null };
  }).filter((x) => x.w.length);
  merk.set(liste, aus); return aus;
}

/** Une phrase, avec les noms de la maison à la place de ceux qui ont été dits. */
export function namenRichten(text, woerter = {}) {
  const roh = String(text == null ? "" : text), nichts = { text: roh, ersetzt: [], mehrere: null }; if (!roh.trim() || roh.length > 400) return nichts;
  const alle = FELDER.flatMap(([feld, k]) => vorbereiten(feld, (woerter || {})[k])); if (!alle.length) return nichts;
  const inhalt = /:\s+(?=\S)|["„“«]/u.exec(roh), grenze = inhalt ? inhalt.index : roh.length;   // après « : », ou entre guillemets : le texte d'un message ou d'une tâche, jamais corrigé
  const T = [...roh.slice(0, grenze).matchAll(/[\p{L}\p{N}]+/gu)].map((m) => { const z = zahlWort(m[0]); return { roh: m[0], i: m.index, e: m.index + m[0].length, f: flach(m[0]), z: z === null ? null : String(z), gross: /^\p{Lu}/u.test(m[0]), ...wortVon(m[0]) }; });
  const befehl = istAuftrag(roh), zu = T.map(() => false), schutz = T.map((t) => geschuetzt(t.f)), dicht = (i, n) => { for (let j = i + 1; j < i + n; j++) if (/[^\s,\-./&]/.test(roh.slice(T[j - 1].e, T[j].i))) return false; return true; }, frei = (i, n) => { for (let j = i; j < i + n; j++) if (zu[j]) return false; return true; };
  const fund = (i, n, genitiv = false) => { const l = T.slice(i, i + n), s = l.map((t) => t.roh).join(""); return wortVon(genitiv ? s.replace(/['’]?s$/i, "") : s); };
  const treffer = [];   // { i, n, feld, wert, tausch }
  const nehmen = (i, n, x, s = "") => { for (let j = i; j < i + n; j++) zu[j] = true; treffer.push({ i, n, x, s }); };

  // 1 · Le nom entier, juste (à une faute de casse, d'accent ou de nombre en mots près) : du plus long au plus court.
  for (let n = Math.min(10, T.length); n >= 1; n--) for (let i = 0; i + n <= T.length; i++) {
    if (!frei(i, n) || !dicht(i, n)) continue;
    const s = fund(i, n).s, z = nummern(T.slice(i, i + n));
    const x = alle.find((y) => (y.ganz.some((g) => g.s === s) && (n > 1 || T[i].gross || !schutz[i])) || (y.ziffer && y.ganz.some((g) => z.has(g.s)))); if (x) { nehmen(i, n, x); continue; }
    if (n > 1 && /[^s]s$/i.test(T[i + n - 1].roh)) { const g = fund(i, n, true).s, y = alle.find((o) => o.ganz[0].s === g); if (y) nehmen(i, n, y, "s"); }   // « Max Müllers Stunden »
  }
  // 2 · Le nom entier, mal écrit ou mal entendu, coupé en deux ou collé. Un jour ou un mot de tous les jours n'y entre pas.
  const wahl = (kand) => { const min = Math.min(...kand.map((k) => k.c)), l = kand.filter((k) => k.c === min); return { c: min, l: l.filter((k, a) => l.findIndex((o) => o.x.wert === k.x.wert) === a) }; };
  let offen = null; const fragen = (i, n, l, exakt) => { if (!offen) offen = { i, n, namen: l.map((k) => k.x.wert).sort((a, b) => a.localeCompare(b)).slice(0, 8), felder: [...new Set(l.map((k) => k.x.feld))], exakt }; for (let j = i; j < i + n; j++) zu[j] = true; };
  for (let n = Math.min(5, T.length); n >= 2; n--) for (let i = 0; i + n <= T.length; i++) {
    if (!frei(i, n) || !dicht(i, n)) continue; const teile = T.slice(i, i + n), g = fund(i, n);
    // Un mot de tous les jours n'entre dans un nom que s'il en est vraiment un mot (« am » dans « Wörth am Rhein »).
    const darf = (x) => teile.every((t, j) => !schutz[i + j] || x.w.some((w) => w.s === t.s || (n > 2 && t.s.length > 3 && naehe(t, w) !== null)));
    const nummer = (x) => { const k = teile.findIndex((t) => t.z !== null); if (!x.nr || k < 1 || teile.slice(k).some((t) => t.z === null)) return 9; const z = [teile.slice(k).map((t) => t.z).join(""), String(zahlWort(teile.slice(k).map((t) => t.roh).join("")))]; return z.includes(x.nr.zahl) ? naehe(fund(i, k), x.nr.vor) ?? 9 : 9; };   // « VW Krafter drei »
    const kand = alle.map((x) => ({ x, c: x.ziffer ? nummer(x) : x.w.length > 1 && darf(x) ? Math.min(...x.ganz.map((y) => naehesteZu(g, y))) : 9 })).filter((k) => k.c < 9); if (!kand.length) continue;
    const { l } = wahl(kand); if (l.length === 1) nehmen(i, n, l[0].x); else fragen(i, n, l, false);
  }
  // 2b · Le nom entier, dit d'un trait et rendu en morceaux, parfois avec des mots de tous les jours (« Arvid brach fällt », « als attest man », « Falk die … »). Un morceau est
  //      déjà un mot sûr de cette personne et d'elle seule : tout est pris. Sinon rien n'est choisi, le nom est à toucher. Jamais pour un nom écrit en autant de mots qu'il en a : c'est quelqu'un d'autre.
  const leute = alle.filter((x) => x.feld === "person" && x.w.length > 1), traeger = (s) => leute.filter((x) => x.w.some((w) => w.s === s)), stuecke = [];
  for (let n = Math.min(4, T.length); n >= 2 && leute.length; n--) for (let i = 0; i + n <= T.length; i++) {
    if (!frei(i, n) || !dicht(i, n) || /,/.test(roh.slice(T[i].i, T[i + n - 1].e))) continue;
    const teile = T.slice(i, i + n); if (teile.some((t) => t.z !== null || TAGE.test(t.f) || monatVon(t.f))) continue;
    const g = fund(i, n).k; if (g.length < 7) continue;
    const an = [teile[0], teile[n - 1]].map((t) => ({ t, l: traeger(t.s) })).find((o) => o.l.length === 1 && !geschuetzt(o.t.f)), wen = an ? an.l : leute;
    for (const x of wen) {
      const k = x.ganz[0].k; const wort = n <= x.w.length; if (k.length < (wort ? 10 : 7)) continue;   // so viele Wörter wie der Name : nur, wenn es sich fast gleich anhört, und dann nur als Vorschlag
      const max = wort ? 1 : Math.floor(an ? (teile.filter((_, j) => schutz[i + j]).length > 1 ? 0.35 : 0.63) * (k.length - an.t.k.length) : 0.2 * Math.max(k.length, g.length)); if (max < 1) continue;   // Z0 25.12 : « enno sei fahrt morga » devenait « Enno Sandmark », la course et le jour perdus : avec deux mots de tous les jours, il faut l'entendre presque en entier
      // autour d'un mot sûr : ce qui manque au nom doit vraiment y être, au moins à moitié
      const c = fehler(g, k, max); if (c <= max) stuecke.push({ i, n, x, sicher: !!an && !wort, c, r: c / Math.max(k.length, g.length) });
    }
  }
  stuecke.sort((a, b) => a.r - b.r || a.n - b.n);
  for (const f of stuecke) {
    if (!frei(f.i, f.n)) continue; const l = stuecke.filter((o) => o.i === f.i && o.n === f.n && o.c === f.c);
    if (f.sicher) nehmen(f.i, f.n, f.x); else if (l.length <= 3) fragen(f.i, f.n, l, false);
  }
  // 3 · Une partie du nom : le prénom seul, le nom de famille seul, le mot porteur d'un lieu ; aussi coupée en deux (« Schwarz mann »).
  const paar = (i) => { const g = fund(i, 2).s; return alle.some((x) => x.paar.some((w) => w.s === g)); };   // « Karl Heinz » pour « Karl-Heinz Groß »
  const ganzesWort = (i) => { const g = fund(i, 2).s; return g.length > 6 && alle.some((x) => x.w.some((w) => w.s === g)); };   // « probe heim » pour « Probeheim », même si quelqu'un s'appelle « Probe »
  const bekannt = (s) => alle.some((x) => x.w.some((w) => w.s === s));
  for (const n of [2, 1]) for (let i = 0; i + n <= T.length; i++) {
    if (!frei(i, n) || !dicht(i, n) || (n === 2 && /,/.test(roh.slice(T[i].e, T[i + 1].i)))) continue; const vor = i ? T[i - 1].f : "", nah = PERSON_VOR.has(vor) || ORT_VOR.has(vor) || HAUS_VOR.has(vor);
    if (n === 2 ? T.slice(i, i + 2).some((t) => (bekannt(t.s) && !paar(i) && !ganzesWort(i)) || (t.s.length < 3 && (ALLTAG.has(t.f) || TEXTE.has(t.f) || /\d/.test(t.s))) || TAGE.test(t.f) || monatVon(t.f)) : ALLGEMEIN.has(T[i].f) || (schutz[i] && !(T[i].gross && PERSON_VOR.has(vor) && !fachWort(T[i].f) && !TAGE.test(T[i].f) && !monatVon(T[i].f)))) continue;
    let kand = [], s = "";   // « Müllers Stunden » : sans le s du génitif quand c'est plus proche
    for (const gen of [false, true]) {
      if (gen && !/s$/i.test(T[i + n - 1].roh)) break; const g = fund(i, n, gen); if (g.s.length < 3) break;
      const k2 = alle.filter((x) => !(x.ziffer && (x.w.length === 1 || x.feld === "fahrzeug"))).map((x) => ({ x, c: Math.min(...[...x.w, ...x.paar].filter((w) => w.s.length >= 3 && !/\d/.test(w.s) && !ALLGEMEIN.has(w.s)).map((w) => { const c = naehesteZu(g, w); return n === 2 && (c > 1 || (c > 0 && schutz[i] && schutz[i + 1]) || (schutz[i] && schutz[i + 1] && g.s.length < 7)) ? 9 : c; }), 9) })).filter((k) => k.c < 9 && (k.x.feld === "person" || g.s.length >= 5)); if (k2.length && (!kand.length || Math.min(...k2.map((k) => k.c)) < Math.min(...kand.map((k) => k.c)))) { kand = k2; s = gen ? "s" : ""; }
    }
    if (!kand.length) continue;
    let { c, l } = wahl(kand); if (n === 1 && schutz[i] && (c || !l.every((k) => k.x.feld === "person"))) continue;   // « Hat Koch Urlaub? » : ce mot de tous les jours est ici un nom, écrit juste
    if (l.length > 1) { const ort = l.filter((k) => k.x.feld === "baustelle" || k.x.feld === "haus"), leute = l.filter((k) => k.x.feld === "person"); if (ORT_VOR.has(vor) && ort.length) l = ort; else if (HAUS_VOR.has(vor) && l.some((k) => k.x.feld === "haus")) l = l.filter((k) => k.x.feld === "haus"); else if (leute.length && !ort.length) l = leute; }
    // Un mot écrit juste, qui n'est qu'un morceau d'un lieu, d'un client ou d'une voiture : les lecteurs d'après le connaissent déjà.
    if (c === 0 && n === 1 && l.some((k) => k.x.feld !== "person") && !l.some((k) => k.x.paar.some((w) => w.s === T[i].s))) { zu[i] = true; continue; }
    if (c >= 1 && n === 1 && !T[i].gross && !nah) { if (c > 1 || T[i].s.length < 5) continue; }   // « mal » n'est pas quelqu'un : en minuscules, il faut la place d'un nom
    if (c === 2 && T[i].s.length < 6 && !nah) continue;
    // « Jonas Weber », quand la maison n'a que « Paul Weber » : un autre nom juste à côté, c'est une autre personne. Rien n'est changé.
    if (l.some((k) => k.x.feld === "person") && [i - 1, i + n].some((j) => T[j] && zu[j] !== true && !(j === 0 && befehl) && /^[\s-]+$/.test(j < i ? roh.slice(T[j].e, T[i].i) : roh.slice(T[i + n - 1].e, T[j].i)) && ((!schutz[j] && namensForm(T[j].roh)) || (j > i && T[j].gross && NACHNAMEN.has(T[j].f))))) { for (let j = i; j < i + n; j++) zu[j] = "fremd"; continue; }
    if (l.length === 1 && (c <= 1 || nah || T[i].s.length >= 6 || n === 2)) {
      // « Bad Kreuz nach », « Bahnhof Hanau » : les autres mots du même nom, dits juste à côté, en font partie.
      const x = l[0].x, dazu = (j, a, b) => T[j] && !zu[j] && /^[\s-]+$/.test(roh.slice(T[a].e, T[b].i)) && x.w.some((w) => w.s === T[j].s); let von = i, bis = i + n; while (!s && dazu(von - 1, von - 1, von)) von--; while (!s && dazu(bis, bis - 1, bis)) bis++; nehmen(von, bis - von, x, s);
    } else fragen(i, n, l, c === 0);
  }
  if (!treffer.length && !offen) return nichts;
  treffer.sort((a, b) => a.i - b.i); let aus = "", bis = 0; const ersetzt = [];
  const bauen = (liste, merke) => { aus = ""; bis = 0; for (const t of liste) { const von = roh.slice(T[t.i].i, T[t.i + t.n - 1].e), neu = t.x.wert + t.s; aus += roh.slice(bis, T[t.i].i) + neu; bis = T[t.i + t.n - 1].e; if (merke && von !== neu) ersetzt.push({ feld: t.x.feld, von, wert: t.x.wert }); } return aus + roh.slice(bis); };
  const neu = bauen(treffer, true); if (!offen) return ersetzt.length ? { text: neu, ersetzt, mehrere: null } : nichts;
  const mit = (name) => bauen([...treffer, { i: offen.i, n: offen.n, x: { wert: name }, s: "" }].sort((a, b) => a.i - b.i), false);
  return { text: neu, ersetzt, mehrere: { von: roh.slice(T[offen.i].i, T[offen.i + offen.n - 1].e), namen: offen.namen, felder: offen.felder, exakt: offen.exakt, saetze: offen.namen.map((name) => ({ text: name, ersetzen: mit(name) })) } };
}
