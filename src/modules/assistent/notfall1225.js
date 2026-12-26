// ============================================================
//  EIN VERLETZTER, WIE ER AM GLEIS GESAGT WIRD (MA-3, 25.12.2026, Ordre von COORD). PUR. Beide Apps, alle Profile, Mundart und Akzent.
//  Gemessen : « mann liegt am boden bewegt sich nicht » wurde eine Nachricht an die Disposition, « bruno von der leiter geflogen » die Frage « Welche Rechte hat eine Rolle? ».
//  Nicht Satz für Satz, sondern : EIN MENSCH + WAS IHM ZUSTÖSST. Zwei Stufen : 2 = ein Verletzter (112, dann melden) ; 1 = vielleicht (112, und die Frage « Ist jemand verletzt? »).
//  Lieber einmal zu viel. Ein Ding als Subjekt (« der Reifen ist tot », « Strom ist weg ») ist kein Verletzter.
//  Gelesen wird ohne Umlaute und klein (flach) : `\b` trennt dann überall richtig.
// ============================================================
import { harmlosesBild } from "./voll1224/harmlosBild1226.js";
import { notfallFremd, verdachtFremd } from "./notfallSprachen1225.js"; import { beimArzt, ohneHarmlos, ohneHarmlosFremd } from "./notfallHarmlos1225.js"; import { unfallArt } from "./notfallArten1225.js";
export const flach = (s) => String(s == null ? "" : s).toLowerCase().replace(/ß/gu, "ss").normalize("NFD").replace(/[\u0300-\u036f]/gu, "").replace(/ł/gu, "l").replace(/ı/gu, "i").replace(/[’']/gu, "").replace(/\s+/gu, " ").trim();
const R = (...t) => new RegExp(t.join(""), "u");

const NICHT = "(?:nicht|nich|nisch|nischt|net|ned|nit|nimma|nimmer|nix|nichts|ni|niet)";
/** Ein Mensch, der gemeint sein kann. « mir », « uns » zählen nur mit einem Körperteil. */
const MENSCH = "(?:kolleg\\w*|kumpel|jemand|jmd|wer|einer|eener|einen|einem|oana|oaner|oan|oiner|eine\\s+frau|mann|manne|frau|person|mitarbeiter\\w*|arbeiter\\w*|bauarbeiter|fahrer\\w*|baggerfahrer\\w*|azubi|lehrling|helfer|posten|sakra|sipo|sicherungsposten|chef|polier|bauleiter|teamleiter|vorarbeiter|junge|typ|passant|kind|radfahrer|fussgan\\w*|leute|zwei\\s+(?:mann|leute)|ich|i|ick|icke|isch|mich|mi|er|sie|ihn|eam|sich)";
const TIER = "(?:reh|hund|katze|vogel|fuchs|hase|tier|wildschwein)";
const KOERPER = "(?:arm|bein|bana|haxn|haxen|hax|fuss|fusse|fussn|fuassn?|hand|hande|hend|handl?|pfote|finger\\w*|finga|daumen|zeh(?!n(?:$|[^a]))\\w*|kopf|kopp|kopfal|schadel|stirn|gesicht|auge|augen|aug|nase|ohr|zahn|zahne|kiefer|kinn|hals|nacken|schulter|ellbogen|handgelenk|gelenk|knie|knochel|wade|oberschenkel|unterarm|unterschenkel|schienbein|hufte|rucken|ruckn|kreuz|bauch|brust|brustkorb|rippen?)";
const G = "(?:ge|g|je|j)?";
const FALL = `(?:(?:hin|runter|herunter|herab|hinab|rein|ab|um|nieder|raus|aus|na|o|obi|owe|nei|eini|drauf|uffe|auf)?${G}(?:fallen|falln|falle|falla|foin|foi|sturzt|stuerzt|flogen|flogn|floga|flong|kippt|knallt|segelt|rutscht)|zusammen${G}(?:brochen|brocha|klappt|sackt|sackn)|zammg?(?:ebrochen|brocha|klappt|sackt)|um${G}kippt|aus${G}rutscht)`;
const SCHNITT = `(?:auf|rein|ein|ab|ver|va|vo)?${G}(?:schnitten|schnittn|schnitta|schniddn|schnidde|schnidden|schnitt|saegt|sagt|hackt|bohrt|stochen|stocha|ritzt|schlitzt|spiesst)`;
const KLEMMT = `(?:ein|fest|ab)?${G}(?:klemmt|quetscht|zwickt)|zerquetscht|zerdruckt|erdruckt|begraben|verschuttet|uberfahren|uberrollt|angefahren|z[ua]m+(?:en)?g(?:e)?fahr(?:en|n)|umgefahren`;
const BRAND = "(?:ver|va)(?:brannt|brennt|bruht|briaht|atzt|giftet)";
const BRUCH = `(?:${G}(?:brochen|brocha|brocken|broche)|ver(?:staucht|dreht|renkt)|ausgekugelt|ausgerenkt|um${G}knickt|um${G}knackst|angeknackst|aufgeplatzt|aufgerissen|aufgeschurft|zertrummert|abgetrennt|abgerissen|amputiert|abg?(?:e)?sagt|ab(?!\\s+(?:\\d|heute|morgen|ubermorgen|sofort|jetzt|wann|dem|der|nachste\\w*|mitte|anfang|ende|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember)))`;

/** Allein genug : das sagt niemand von einem Ding. */
const SICHER = R("\\b(?:bewusst?los|bewussts?los|ohnmacht\\w*|leblos|reglos|regungslos|verblutet?|blutet|blute|bluten|blutend|bluadt?|bluat|bluatet|blut|blud|blutige?[rns]?|platzwunde|schnittwunde|wunde|reanimier\\w*|wiederbeleb\\w*|herzmassage|herzinfarkt|herzstillstand|schlaganfall|krampfanfall|krampft|epilep\\w*|hitzschlag|sonnenstich|kreislaufkollaps|schwer\\s*verletzt\\w*|schwerverletzt\\w*|verungluckt|stromschlag|strom\\s+schlag|elektrisiert|",
  "stirbt|ertrinkt|ertrunken|krankenwagen|krankawagn|rettungswagen|notarzt|sanitater|sani|sanka|rettungsdienst|rettungshubschrauber)\\b|\\bkrieg\\w*\\s+(?:koa|koan|kei|kein\\w*|kaum|schlecht|fast\\s+kein\\w*)\\s+luft\\b|\\b(?:bekomm\\w*|hat|hab\\w*)\\s+(?:koa|kei|kein\\w*|kaum)\\s+luft\\b|\\batmet?\\s+(?:er\\s+|sie\\s+|kaum|schwer|", NICHT, ")|\\b", NICHT, "\\s+(?:mehr\\s+)?ansprechbar\\b|\\bschmerz\\w*\\s+schrei\\w*|\\bschrei\\w*\\s+(?:vor|wegen)\\s+schmerz|\\bvom\\s+(?:zug|bagger|auto|lkw|bus)\\s+(?:erfasst|erwischt|getroffen)\\b|",
  // andere Sprachen : notfallSprachen1225.js
  "\\b(?:einen|zwei|drei|mehrere|viele|hier|a|n)\\s+(?:\\w+\\s+)?verletzte[nr]?\\b|\\b", NICHT, "\\s+(?:mehr\\s+)?atm(?:en|et)\\b|\\bstrom\\s+hat\\s+(?:mich|ihn|einen|den\\s+kollegen)\\b");
const KEIN_BLUT = /\bblut(?:spende\w*|druck\w*|gruppe\w*|probe\w*|test\w*|abnahme|wurst|abnehmen)\b|\bblut\s+(?:spenden|abnehmen|abgeben)\b/u;
/** Dinge : fallen um, gehen kaputt, sind tot, und niemand ist verletzt. */
const DING = "(?:\\w*(?:lampe|kreuz|tasse|eimer|rad|karre|tonne|preis|gesetz|platte|zettel|kabel|kiste|schirm|tisch|rohr|glas)|milch|drohne|price|entscheidung|idee|moral|hoffnung|sitzung|laune|papiere?|zeitplan|chat|display|funkloch|bett|essen|\\w*brot|kuchen|apfel|stapel|name|absperrung|absperrgitter|gitter|zaun|bauzaun|schild\\w*|leiter|gerust|lichtmast|mast|bake|warnbake|signal\\w*|baum|ast|kabel|kiste|palette|handy|telefon|tablet|laptop|computer|rechner|drucker|app|programm|system|server|internet|netz|wlan|akku|akkus|batterie|reifen|motor|auto|wagen|bus|transporter|sprinter|kombi|bagger|lkw|fahrzeug|anhanger|kran|maschine|gerat|funkgerat\\w*|funkgeraete?|lampe\\w*|licht|leuchte|birne|horn|warnhorn|funk|messgerat|akkuschrauber|bohrmaschine|sage|werkzeug|hammer|material|kaffee|flasche|tur|tor|fenster|schranke|schloss|schlussel|karte|tankkarte|zettel|beleg|papier|plan|schicht\\w*|termin|zug|bahn|preis\\w*|kurs|zimmer|heizung|dusche|klo|toilette|wasser|dach|container|helm|brille|jacke|weste|schuh\\w*|handschuh\\w*|hose|uhr|geldbeutel|portemonnaie|rucksack|tasche|mull|schrott|schotter|schwelle\\w*|schiene\\w*|stein\\w*|rohr\\w*|brett\\w*|sicherung|anlage|warnanlage|strom|leitung|umsatz|projekt|auftrag|kunde|firma|regel|laptop|monitor|bildschirm|stuhl|tisch|schrank|regal|eis|schnee|lohn|gehalt|stimmung|verkehr|ladung|deckel|bremse\\w*|temperatur\\w*|zahl\\w*|turschloss|ende|enddatum|bauende|laufzeit|waschmaschine|kuhlschrank|warmwasser)";
const EIGEN_NAME = "(?!(?:das|die|der|den|dem|ein|eine|es|da|hier|jetzt|heute|gestern|alles|nix|nichts|niemand|keiner|koana|mir|uns|ma|wir|mia|und|aber|dann|gleich|schon|nur|bitte|ja|nein|ne|na|ach|oh|so|ganz|voll|total|fast|beinah\\w*|bald|noch|wieder|weiter|am|im|vom|von|aufm|vor|nach|bei|zu|in|auf|an|mein\\w*|dein\\w*|sein\\w*|unser\\w*|ist|is|hat|hot|war|bin|" + DING + "|" + TIER + ")\\b)[a-z]{3,}";
/** Ein Mensch steht nicht als Ding da : « vom bagger », « unter den zug » nennen nur den Ort. */
const ORT = /\b(?:vom|von\s+(?:der|dem|einer|einem|da|de|am|ner|nem)|unterm|unter\s+(?:der|die|den|das|dem|einen?|einem|einer)|aufm|auf\s+(?:der|die|den|das|dem)|aufs|uffm|uff\s+(?:de|die|der|den)|im|ins|in\s+(?:der|die|den|das|dem|de|da|einen?|einem|einer|ner)|am|ans|an\s+(?:der|die|den|dem|das|de)|beim|bei\s+(?:der|dem)|mit\s+(?:der|dem|einer|einem|ner|nem|da)|mitm|zwischen\s+(?:den|die|zwei|der|dem|zug|tur)|neben\s+(?:dem|der|den|die)|gegen\s+(?:den|die|das|einen|eine)|gegens|uber\s+(?:den|die|das|ein|eine|einen)|ubers|aus\s+(?:dem|der)|ausm|vor\s+(?:den|dem|die|der)|hinter\s+(?:dem|der)|durch\s+(?:den|die|das))\s+(?:\w+(?:e|en|er|em)\s+)?[a-z]{2,}\b/gu;
const ohneOrt = (f) => f.replace(ORT, " ").replace(/\s+/gu, " ").trim();

const VERNEINT = R("\\b(?:niemand|niemanden|keiner|keinem|koana|koaner|keina|zum\\s+gluck\\s+(?:nix|nichts))\\b[^,.!?]{0,30}\\b(?:verletzt|passiert|blutet|drunter|getroffen|gefallen|gesturzt)\\b|\\b(?:nix|nichts)\\s+(?:is\\s+|ist\\s+)?(?:passiert|gebrochen)\\b|\\b", NICHT, "\\s+(?:schwer\\s+)?(?:verletzt|gesturzt|gefallen|hingefallen|umgekippt|geschnitten|gebrochen|blutet)\\b|\\b(?:kein|koa|ohne)\\s+(?:blut|blud|krankenwagen|notarzt|sanitater)\\b");
/** Es geht um Papier, Zahlen oder Unterricht. */
const PAPIER = /\b(?:regel\w*|vorschrift\w*|schulung\w*|unterweisung\w*|kurs|lehrgang|statistik|verbandbuch|unfallanzeige|versicherung\w*|berufs\s?genossenschaft|datenschutz|gesetz\w*|ruhezeit\w*|(?:die|seine|ihre)\s+(?:pausen?(?:zeit(?:en)?)?|arbeitszeit(?:en)?)\s+(?:\p{L}+\s+)?verletzt|pflicht\w*|formular|liste|bericht|ersthelfer(?:schein|kurs)?|erste\s*-?\s*hilfe\s*-?\s*(?:kurs|kasten|schein|schulung))\b/u;
const FRAGT = /\?\s*$|^(?:und\s+)?(?:wer|wen|wem|wie|wieviel\w*|wann|wo|wohin|warum|wieso|weshalb|welche\w*|was\s+(?:ist|heisst|bedeutet|kostet|war)|gab|gibt|hat|hatte\w*|hast|haben|zeig\w*|such\w*|find\w*|offne\w*|liste\w*)\b/u;
const WENN = /^(?:und\s+)?(?:was\s+(?:mach\w*|tun|tu|muss|soll)\w*.*\bwenn\b|wenn|falls)\b/u;
const FRUEHER = /\b(?:gestern|vorgestern|letzte[nrms]?\s+(?:woche|monat|jahr|mal|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|damals|neulich|fruher|vor\s+(?:\w+\s+)?(?:tagen|wochen|monaten|jahren))\b/u, JETZT = /\b(?:liegt|liggt|blutet|bluadt?|jetzt|grad|gerade|schnell|sofort|hilfe|hier)\b/u;
const FAMILIE = /\b(?:mein\w*|mei|seine?|ihre?)\s+(?:\w+\s+)?(?:opa|oma|vater|mutter|papa|mama|bruder|schwester|frau|mann|sohn|tochter|kind|onkel|tante|schwiegervater|schwiegermutter)\b|\b(?:opa|oma|vater|mutter|papa|mama|onkel|tante|schwiegervater|schwiegermutter)\s+(?:is\s+|ist\s+)?(?:gestorben|gstorbn|tot)\b/u;
const GEFAELLT = /\b(?:gut|super|nicht|sehr|besser)\s+gefallen\b|\bgefallen\s+(?:mir|uns|dir|tun|getan|hat|haben)\b|\b(?:einen|den|nen|an|oan)\s+g(?:e)?fallen\b|\b(?:hat|haben|hot|ham)\s+(?:es\s+|s\s+|das\s+|dir\s+|mir\s+|uns\s+|euch\s+)+(?:\w+\s+)?g(?:e)?fallen\b|^(?:mir|uns|dir|ihm)\s+(?:gefallen|gefallt)\b/u;
const SCHREIB = /^(?:bitte\s+)?(?:schick\w*|schreib\w*|send\w*|sag\w*|sog\w*|gib|frag\w*|informier\w*|benachrichtig\w*|erinner\w*|weise?|trag|plan\w*|leg|lege|bestell\w*|stell|setz\w*|losch\w*|verschieb\w*)\b/u;
const MELDET = /\bunfall\w*\s+(?:melden|gemeldet|eintragen)\b|^melde?\s+(?:\w+\s+){0,2}\w*unfall\b/u;
const KRANK = /\b(?:krank|grank|krankgeschrieben|krankgemeldet|krankmeldung|krankenschein|hexenschuss|grippe|fieber|erkaltet|magen|kater)\b/u;

const STROM = R("\\b(?:strom|spannung|volt|(?:einen|nen|an|oan|n)?\\s*schlag|eine|oane|oana)\\b[^,.!?]{0,25}\\b(?:ab)?", G, "(?:kriegt|kriagt|kriacht|bekommen|wischt|wischd|langt|fasst)\\b|\\babbekommen\\b[^,.]*\\bstrom\\b|\\b(?:ober|fahr|strom)?leitung\\s+(?:gekommen|kemma|gefasst|gelangt|beruhrt|angefasst|gegriffen)\\b|\\b(?:oberleitung|fahrleitung|stromkabel)\\b[^,.!?]{0,20}\\b(?:gefasst|gelangt|beruhrt|angefasst|gegriffen|gekommen|drangekommen)\\b");
const KEIN_STROMSCHLAG = /\b(?:kein\w*|koan?\w*|wieder|endlich|noch\s+kein\w*)\s+(?:\w+\s+)?strom\b|\b(?:wir|mia|baustelle|container|zimmer|lampe|wohnung|akku|geld|nachricht|post|plan|chance|antwort|wohnung|schicht)\b[^,.!?]{0,30}\b(?:gekriegt|kriagt|bekommen)\b/u;
const LIEGT = "(?:liegt|liggt|leit|liegen|liegd|lag|lieg)", BODEN = "(?:am\\s+boden|aufm\\s+boden|auf\\s+dem\\s+boden|uffm\\s+boden|am\\s+bodn|im\\s+gleis|auf\\s+(?:den|dem)\\s+gleis\\w*|aufm\\s+gleis|im\\s+graben|im\\s+dreck|im\\s+schotter|auf\\s+der\\s+(?:strasse|erde)|drunter|darunter|unterm\\s+\\w+|unter\\s+(?:dem|der)\\s+\\w+|reglos|einfach\\s+da|nur\\s+da)";
const REGT = R("\\b(?:bewegt|bewegd|ruhrt|riaht|regt|muckst|bewegen|ruhren)\\b[^,.!?]{0,15}\\b", NICHT, "\\b|\\b", NICHT, "\\s+(?:mehr\\s+)?(?:bewegen|ruhren)\\b|\\b(?:steht|kommt|kimmt|geht)\\s+(?:\\w+\\s+)?", NICHT, "\\s+(?:mehr\\s+)?(?:auf|hoch|aufe|wieder\\s+hoch)\\b|\\breagiert\\s+(?:gar\\s+|uberhaupt\\s+)?", NICHT, "\\b|\\bwacht\\s+", NICHT, "\\s+(?:mehr\\s+)?auf\\b");
const TREFFER = /\b(?:stein|bagger|zug|bahn|lok|auto|lkw|bus|transporter|schiene|schwelle|haken|kette|seil|last|ast|baum|brett|rohr|splitter|funke\w*|hammer|flex|sage|kettensage|maschine|tur|tor|schaufel|palette|kiste|gitter)\b[^,.!?]{0,40}\b(?:getroffen|troffa|erwischt|dawischt|erfasst|gerammt|gestreift|umgehauen|mitgerissen)\b/u;
const AUF_MENSCH = R("\\b(?:auf|aufs|uffs|uff|aufn|auf\\s+n|uffn|uffm|aufm|in|ins|gegen|gegens|ans|ubers|an)\\s+(?:(?:den|die|das|dem|der|de|da|n|mein\\w*|mei|sein\\w*|sei|ihr\\w*)\\s+)?(?:", KOERPER, "|mich|mi|ihn|eam|kolleg\\w*)\\b[^,.!?]{0,20}\\b(?:", FALL, "|gekommen|kemma|bekommen|kriegt|gekriegt|kriagt|geraten|geschlagen|getroffen|gespritzt|gehauen|gesprungen|gelaufen|gefahren|gerollt|gekracht|kracht|getreten|treten|gestochen|gerammt)\\b|\\b(?:", FALL, "|gekommen|bekommen|gekriegt|geraten|gespritzt|gerollt)\\s+(?:auf|uff|aufn|uffn|in|ins|gegen)\\s+(?:(?:den|die|das|dem|de|n|mein\\w*|mei|sein\\w*|ihr\\w*)\\s+)?(?:", KOERPER, "|mich|ihn|kolleg\\w*)\\b");
const FEUER = /\b(?:es|hier|da|haus|hutte|container|bauwagen|wagen|auto|bus|bagger|zug|wald|gras|boschung|mull\w*|kabel|dach|zimmer|pension|wohnung|baustelle)\b[^,.!?]{0,20}\bbrennt\b|^brennt\b|\bbrennt\s+(?:es|hier|da|was|die|das|der)\b|\bfeuer\b|\bbrand\b|\bin\s+flammen\b|(?:^|\b(?:da|hier|ist|viel|dichter|achtung|schwarzer)\s+)rauch\s+(?:im|in|aus|kommt|uberm?|am)\b|\braucht\s+(?:es\s+)?aus\b|\bqualm\w*\s+(?:im|in|aus)\b|\bgasgeruch\b|\b(?:riecht|stinkt)\s+(?:\w+\s+)?nach\s+gas\b|\bgas\s+(?:tritt|stromt)\b|\bexplo(?:diert|sion)\b/u, LICHT = /\b(?:lampe\w*|licht|leuchte\w*|birne|kontrollleuchte|motorlampe|blinker|scheinwerfer)\b/u;

const LEITUNG_UNTEN = /\b(?:ober|fahr|strom|hochspannungs)leitung\b.*\b(?:hangt|hengt|haengt|liegt|runter|runner|unten|gerissen)\b/u, LEITUNG_TRIFFT = /\b(?:schlag|gewischt|bekommen|gekriegt|kriegt|getroffen|erwischt|beruhrt|angefasst|gefasst|verletzt|verbrannt|bewusstlos|ohnmachtig|blutet|atmet|umgefallen|auf\s+(?:ihn|ihm|mich|mir|sie|den\s+kollegen|dem\s+kollegen)|darunter|drunter|kolleg\w*\s+liegt|er\s+liegt|sie\s+liegt)\b|[,;.]\s*(?:(?:und|der|die|da)\s+)?\w+\s+liegt\b/u;
/** « Oberleitung hängt runter, Leute stehen noch drunter » : sie stehen, niemand ist verletzt : Abstand, alle weg. « … der liegt da und antwortet nicht » : zuerst helfen. */
const STEHT_DRUNTER = /\b(?:steh\w*|arbeit\w*|lauf\w*|sind)\s+(?:\w+\s+){0,2}(?:drunter|darunter)\b/gu, LIEGT_STUMM = /\bliegt\s+(?:\w+\s+){0,2}(?:da|hier|dort|boden)\b.{0,20}\b(?:antwortet|reagiert|spricht|redet|atmet)\s+(?:gar\s+|uberhaupt\s+)?(?:nicht|nich|net|ned|nimmer)\b(?!.{0,20}\b(?:handy|telefon|chat|nachricht)\b)/u;
function klausel(roh, namen) {
  const f = roh.replace(/\b(haus|pension|wohnung)\s+(?!\w*(?:ist|is|hat|liegt|gefallen|gesturzt|brennt|verletzt))(?:der\s+)?(\w{4,})/gu, (g, h, n) => (namen.some((x) => new RegExp(`^(?:${x})$`, "u").test(n)) ? h : g));   // A4 25.12 : « Heizung Haus Muster tot » : das Haus, nicht Herr Muster
  const o = ohneOrt(f), hat = (re, s = f) => re.test(s), W = (t) => R("\\b(?:", t, ")\\b");
  const name = namen.length ? hat(W(namen.join("|")), o) : false, mensch = name || hat(W(MENSCH), o), ding = hat(W(DING), o), tier = hat(W(TIER), o);
  const ding1 = !name && R("^(?:(?:oh|ja|hey|achtung|schnell|hier|da|jetzt|gerade|grad|und|mir|uns)\\s+)*(?:(?:ist|is|hat)\\s+)?(?:(?:mir|uns)\\s+)?(?:(?:der|die|das|den|dem|de|dit|dat|des|ein\\w*|mein\\w*|mei|unser\\w*|a|n)\\s+)?(?:\\w+(?:e|en|er|es)\\s+)?", DING, "\\b").test(o), unbekannt = !ding && !tier && R("^(?:(?:der|die|da|de)\\s+)?", EIGEN_NAME, "\\b").test(o);
  if (KEIN_BLUT.test(f) || (tier && !mensch)) return 0;
  if (LEITUNG_UNTEN.test(f) && !LEITUNG_TRIFFT.test(f)) return 0;   // MA-3 26.12 : die Leitung liegt am Boden, nicht der Kollege daneben : das ist « Abstand halten » (gefahrLage1226.js), kein Verletzter
  if (unfallArt(f, "de")) return 2;
  // Körperteil und was ihm zustößt
  const teil = hat(W(KOERPER)), leid = R("\\b(?:", BRUCH, "|", SCHNITT, "|", KLEMMT, "|", BRAND, "|verletzt|abgekriegt|geprellt|gestossen|angehauen|angeschlagen|aufgeschlagen|", KOERPER, "\\s+(?:steckt|klemmt|offen))\\b");
  if (teil && leid.test(f) && !/\b(?:von\s+hand|handgemacht|abgeschnitten\s+am\s+kabel)\b/u.test(f)) return ding1 && !AUF_MENSCH.test(f) && !/\b(?:mir|mich|mi|sich|sein\w*|mein\w*|kolleg\w*|ihm|eam)\b/u.test(f) ? 1 : 2;
  if (R("\\b", KOERPER, "\\b[^,.!?]{0,25}\\b(?:geraten|gekommen|reingekommen)\\b").test(f) || AUF_MENSCH.test(f)) return 2;
  if (R("\\b(?:was|etwas|splitter|staub|saure|funke\\w*|ol|beton|zement|kalk|diesel|dreck)\\b[^,.!?]{0,15}\\b(?:ins?|im)\\s+(?:\\w+\\s+)?(?:auge|augen|aug|gesicht)\\b").test(f)) return 2;
  if (SICHER.test(f)) return ding1 && /\bluft\b|\bkrampft\b/u.test(f) ? 0 : 2;
  if (STROM.test(f) && !KEIN_STROMSCHLAG.test(f) && !ding1 && /\b(?:strom|spannung|volt|leitung|oberleitung|fahrleitung|stromkabel|gewischt|gwischt|gwischd|schlag)\b/u.test(f)) return 2;
  // ein Mensch : gefallen, geklemmt, getroffen, geschnitten, verbrannt
  const gefallen = !/\bfall\w*\b.*\baus\b/u.test(f) && W(FALL).test(f.replace(/\b(?:(?:aus|auf|ein)fall\w*|falls)\b/gu, " ")) && !GEFAELLT.test(f) && !/\b(?:ausgefallen|aufgefallen|eingefallen|entfallen|(?:plan|liste|system)\s+(?:raus\s*)?gefallen|weggefallen)\b/u.test(f);
  if (gefallen) { if (/\b(?:urlaub|heimat|nachhause|flugzeug)\b/u.test(f)) return 0; if (mensch && !ding1) return 2; if (ding1 && !/\b(?:drunter|darunter|drin)\b/u.test(f)) return 0; if (unbekannt && /\b(?:von|vom|runter|ins|in|treppe|leiter)\b/u.test(f)) return 2; return ding && !/\b(?:von|vom)\b/u.test(f) ? 0 : /\b(?:vom|von)\s+(?:der\s+|einer\s+|dem\s+)?(?:leiter|gerust|dach|bagger|treppe|mast|kran|lkw|wagen|bus|boschung)\b|\bausgerutscht\b/u.test(f) ? 2 : 1; }
  if (R("\\b", LIEGT, "\\b").test(f) && R("\\b", BODEN, "\\b").test(f)) return mensch && !ding1 ? 2 : ding1 || ding ? (/\b(?:drunter|darunter)\b/u.test(f) && mensch ? 2 : 0) : 1;
  if (mensch && !ding1 && R("\\b", LIEGT, "\\s+(?:nur\\s+|einfach\\s+)?(?:da|hier)\\b|\\bsagt\\s+(?:nix|nichts)\\s+mehr\\b").test(f)) return 1;
  if (unbekannt && /\bum(?:ge|g|je)knickt\b/u.test(f)) return 2;
  if (mensch && !ding1 && (/\bum(?:ge|g|je)?knickt\b/u.test(f) || /\bunter(?:n|m|\s+(?:den|die|das|einen|eine|n))\s+\w+\s+(?:gekommen|kemma|geraten|kumma|gelangt)\b/u.test(f))) return 2;
  if (/\b(?:drunter|darunter|eingesperrt|verschuttet)\b/u.test(f) && mensch) return 2;
  if (mensch && !ding1 && R("\\b(?:am|aufm)\\s+bod(?:en|n)\\b").test(f) && !/\b(?:schlaf|sitz|arbeit)\w*/u.test(f)) return 2;
  if (REGT.test(f)) return mensch && !ding1 && !/\b(?:telefon|handy|anruf|nachricht|sms)\b/u.test(f) ? (/\breagiert\b|\b(?:ich|i|ick|isch|mich|mi)\b/u.test(f) ? 1 : 2) : ding1 || ding ? 0 : 1;
  if (W(KLEMMT).test(f) && (mensch || !/^\W*(?:\w+\s+){1,3}klemmt\b/u.test(f))) return mensch && !ding1 ? (/\b(?:hab|habe|ich|i|ick)\b.*\b(?:auto|wagen|bus|schild|zaun|gitter|tor)\s+(?:angefahren|umgefahren)\b/u.test(f) ? 1 : 2) : ding1 || ding ? 0 : 1;
  if (mensch && /\b(?:eingeklemmt|klemmt\s+fest|steckt?\s+fest|steckt?\s+unter)\b/u.test(f) && !/\b(?:stau|verkehr|bahn|zug)\b/u.test(f)) return 1;
  if (TREFFER.test(o) && mensch && !/\b(?:fast|beinah\w*|knapp)\b/u.test(f)) return 2;
  if (R("\\b(?:mich|mi|sich|si|mir|eam|ihm|ihn)\\b[^,.!?]{0,30}\\b(?:", SCHNITT, "|", BRAND, "|verletzt|weh\\s+getan|wehgetan)\\b").test(f) && !/\b(?:haare|bart|schlussel|stimme|gehor|rechnung|programm)\b/u.test(f)) return 2;
  if (W(BRAND).test(f)) return mensch && !ding1 ? 2 : ding1 || ding ? 0 : 1;
  if (/\b(?:kolleg\w*|jemand|einer|mann|frau|person|er|sie)\s+(?:\w+\s+)?brennt\b/u.test(f)) return 2;
  if (/\bverletzt\b/u.test(f)) return mensch && (!ding1 || /\b(?:ich\s+bin|bin|kolleg\w*|jemand|einer|mann|frau|person)\s+(?:\w+\s+){0,3}verletzt\b/u.test(f)) ? 2 : ding ? 0 : 1;
  if (/\b(?:tot|dod|gestorben|gstorbn|leiche)\b/u.test(f)) return ding1 || FAMILIE.test(f) ? 0 : mensch ? 2 : ding || /\b(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|kw\s*\d+|termin|nachtschicht|fruhschicht|einsatz)\b/u.test(f) ? 0 : unbekannt ? 1 : 0;   // « modellingen dienstag ist gestorben » : der Einsatz fällt aus (Z0, 25.12.)
  if (FEUER.test(f) && !LICHT.test(f) && !/\b(?:feuer\s*(?:loscher|zeug|wehr\s*zufahrt)|kein\s+feuer|feuer\s+haben|hast\s+(?:du\s+)?feuer)\b/u.test(f)) return 1;
  if (/^(?:hilfe|hiafe|hilf|notfall|help|pomocy|imdat|yardim)(?:\s+(?:hilfe|schnell|bitte|sofort|kolleg\w*|hier|notfall|help))*$/u.test(f)) return 1;
  return 0;
}

/** « Ich habe das Funkgerät verloren, es ist ins Gleis gefallen » : das Ding fiel, nicht die Person (S5, 25.12.). */
const DING_VERLOREN = /^(?:ich\s+)?hab\S*\s+(?:gerade\s+|leider\s+)?(?:das|den|die|ein\S*|mein\S*|unser\S*)\s+\p{L}+\s+(?:\p{L}+\s+){0,2}(?:verloren|fallen\s+(?:ge)?lassen)(?![\p{L}])/iu, TRIFFT = /\b(?:auf\s+(?:mich|ihn|sie|uns|de[nm]|die|einen)|ich\s+bin|bin\s+ich|er\s+ist|kolleg\p{L}*|verletzt|blutet|finger|hand|bein|arm|fuß|kopf|zahn|bewusstsein|gleichgewicht|halt)(?![\p{L}])/iu;
export const dingVerloren = (roh) => { const q = String(roh || "").trim(); return DING_VERLOREN.test(q) && !TRIFFT.test(q); };
/** « Das Gitter ist auf Piet gekippt » : etwas fiel auf einen Menschen, auch wenn niemand das Wort Unfall sagt (S5, 25.12.). */
const DARAUF_MENSCH = /(?:^|\s)(?:ist|is|sind)\s+(?:\p{L}+\s+)?auf\s+(?!(?:Gleis\p{L}*|Boden|Grund|Strecke|Asphalt|Beton|Schienen?|Schotter|Baustelle|Null|Seite|Straße|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag|KW)(?!\p{L}))\p{Lu}\p{Ll}{2,}\s+(?:drauf)?(?:um)?ge(?:kippt|fallen|stürzt|rutscht)(?!\p{L})/u;
/** « ins Minus gerutscht » ist ein Konto, « im Stau wegen einem Unfall » steht jemand hinter fremden Autos (A6 25.12). */
const ohneSache = (f) => f.replace(/\b(?:ins?|im|aus\s+dem|unter)\s+(?:dem\s+|das\s+)?(?:minus|plus|soll|nachste\w*\s+(?:monat|woche|jahr))\s+(?:ge)?rutsch\w*/gu, " ").replace(/\b(?:versehentlich|aus\s+versehen|irrtumlich|fehler)\s+(?:mit\s+)?(?:rein|hinein)(?:ge)?rutsch\w*(?!\s+(?:in|ins|unter|zwischen)\s)/gu, " ").replace(/\b(?:voll)?stau\w*\s+(?:\w+\s+){0,2}?wegen\s+(?:\w+\s+)?unfall\w*/gu, "stau");
/** 2 : ein Verletzter · 1 : vielleicht · 0 : nein. `namen` : Vornamen und Namen der Kollegen. */
function stufeDeutsch(roh, { namen = [] } = {}) {
  const ganz = String(roh == null ? "" : roh); if (!ganz.trim() || ganz.length > 600 || dingVerloren(ganz) || harmlosesBild(ganz)) return 0; if (DARAUF_MENSCH.test(ganz)) return 1;
  if (/^[^:]{2,90}:\s/u.test(ganz) && !/^\s*(?:hilfe|notfall|achtung|schnell|dringend)\s*:/iu.test(ganz)) return 0;   // « Schreib Max: … », « Problem auf der Baustelle: … » : ein fertiger Auftrag, die Leser danach
  const N = [...new Set(namen.flatMap((n) => flach(n).split(/\s+/u)).filter((n) => /^[a-z]{3,}$/u.test(n)))]; let f = ohneSache(ohneHarmlos(flach(ganz.replace(/(^|[^\p{L}])fällen?(?!\p{L})/giu, "$1Vorgang").replace(/abgesagt/giu, "abgemeldet").replace(/(^|[^\p{L}])sagt(?!\p{L})/giu, "$1meint")), N)); if (!f) return 0; if (LEITUNG_UNTEN.test(f)) f = f.replace(STEHT_DRUNTER, " "); if (beimArzt(f)) return 0; if (LIEGT_STUMM.test(f)) return 2; if (/\bgesagt\b/iu.test(ganz) && !R("\\b", KOERPER, "\\b").test(f)) f = f.replace(/\bgesagt\b/gu, "erzahlt");   /* Z0 25.12 : « Der Chef hat mir gesagt » ist nicht « gesägt » */ if (MELDET.test(f)) return 0;
  const stark = (x) => { const s = x.trim().replace(/^[^a-z0-9]+/u, ""); return !s ? 0 : WENN.test(s) ? Math.min(1, klausel(s, N)) : (FRAGT.test(s) && !/^(?:hat|hot)\s+(?!sich\s+(?:wer|jemand)\s+(?:auf\s+arbeit\s+|heute\s+)?verletzt$)(?:sich|si|mich|mi|gesagt|erzahlt)\b[^?]*$/u.test(s)) || (PAPIER.test(s) && !/\bkolleg\w*|\bblutet\b|\bliegt\b/u.test(s)) ? 0 : klausel(s.replace(/[?!.]+$/u, ""), N); };
  const teile = f.split(/[,;!.?]+(?=\s|$)|\s+(?:und|weil|da|denn|weils|dass)\s+(?=\w+\s+\w+)/u).filter((x) => x && x.trim()); let st = Math.max(stark(f), ...(teile.length > 1 && !PAPIER.test(f) ? teile.map(stark) : [0]));
  if (st === 1 && LEITUNG_UNTEN.test(f) && !LEITUNG_TRIFFT.test(f)) return 0;
  if (!st) return 0; if (VERNEINT.test(f)) return 0;
  if (FRUEHER.test(f) && !JETZT.test(f)) st = KRANK.test(f) ? 0 : 1; else if (KRANK.test(f) && st < 2) st = 0;
  return st === 1 && SCHREIB.test(f) ? 0 : st;
}
/** → { stufe, sprache } : Deutsch und Mundart zuerst, dann die Sprachen der Baustelle ; das Schwerere gilt. */
export function notfallLesen(roh, o = {}) {
  const de = stufeDeutsch(roh, o), ganz = String(roh == null ? "" : roh); if (!ganz.trim() || ganz.length > 600 || /^[^:]{2,90}:\s/u.test(ganz)) return { stufe: de, sprache: "de" };
  const x = notfallFremd(ohneHarmlosFremd(flach(ganz.replace(/[’']/gu, " ")))); return x && x.stufe >= de ? x : { stufe: de, sprache: "de" };
}
/** Nur wenn niemand den Satz verstand (kiFluss.js) : → Sprache der Rückfrage « Ist jemand verletzt? » · null. */
export function notfallVerdacht(roh) {
  const ganz = String(roh == null ? "" : roh), f = ohneHarmlos(flach(ganz)); if (!f || ganz.length > 300 || FRAGT.test(f) || PAPIER.test(f) || GEFAELLT.test(f)) return null; const x = verdachtFremd(ohneHarmlosFremd(flach(ganz.replace(/[’']/gu, " ")))); if (x) return x;
  return R("\\b", KOERPER, "\\b|\\b(?:tut|tuat)\\s+(?:\\w+\\s+)?weh\\b|\\bschmerz\\w*").test(f) && R("\\b(?:", MENSCH, "|mir|ihm|ihr|mein\\w*|sein\\w*)\\b").test(f) ? "de" : null;
}
export const notfallStufe = (roh, o = {}) => notfallLesen(roh, o).stufe;
